// public/sw.js
// Service Worker for Offline-First Architecture

const CACHE_NAME = 'teacher-command-center-v7';
const STATIC_ASSETS = [
  '/',
  '/dashboard',
  '/offline',
  '/manifest.json',
];

const DYNAMIC_CACHE = 'dynamic-v1';
const API_CACHE = 'api-v1';

// Install: Cache static assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Caching static assets');
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate: Clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && !name.startsWith('dynamic'))
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch: Cache strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests - handle with background sync
  if (request.method !== 'GET') {
    event.respondWith(handleMutation(request));
    return;
  }

  // API calls - Network first with cache fallback
  if (isAPIRequest(url)) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Static assets - Cache first
  if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Default: Network with cache fallback
  event.respondWith(networkWithCacheFallback(request));
});

// Background Sync
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  if (event.tag === 'sync-pending-actions') {
    event.waitUntil(processPendingActions());
  }
  if (event.tag === 'sync-messages') {
    event.waitUntil(syncWhatsAppMessages());
  }
});

// Push Notifications
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {};
  const options = {
    body: data.body || 'New notification',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    tag: data.tag || 'default',
    requireInteraction: data.requireInteraction ?? false,
    data: data.data || {},
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Teacher Command Center', options)
  );
});

// Notification click
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.openWindow(event.notification.data?.url || '/dashboard')
  );
});

// ==================== CACHE STRATEGIES ====================

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  if (cached) {
    return cached;
  }

  try {
    const networkResponse = await fetch(request);
    cache.put(request, networkResponse.clone());
    return networkResponse;
  } catch (error) {
    return new Response('Offline', {
      status: 503,
      headers: { 'Content-Type': 'text/plain' }
    });
  }
}

async function networkFirst(request) {
  const cache = await caches.open(API_CACHE);

  try {
    const networkResponse = await fetch(request);
    cache.put(request, networkResponse.clone());
    return networkResponse;
  } catch (error) {
    const cached = await cache.match(request);

    if (cached) {
      const headers = new Headers(cached.headers);
      headers.set('X-From-Cache', 'true');

      return new Response(cached.body, {
        status: 200,
        statusText: 'OK (from cache)',
        headers,
      });
    }

    return new Response(
      JSON.stringify({ error: 'Offline', cached: false }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

async function networkWithCacheFallback(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const cache = await caches.open(DYNAMIC_CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
}

// ==================== MUTATION HANDLING ====================

async function handleMutation(request) {
  try {
    const response = await fetch(request);
    return response;
  } catch (error) {
    // Queue for background sync
    const action = {
      id: generateId(),
      timestamp: Date.now(),
      method: request.method,
      url: request.url,
      body: await request.clone().text(),
      retries: 0,
    };

    await queueAction(action);

    // Register for background sync
    const registration = self.registration;
    if ('sync' in registration) {
      await registration.sync.register('sync-pending-actions');
    }

    return new Response(
      JSON.stringify({ queued: true, id: action.id, message: 'Action queued for sync' }),
      { status: 202, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

async function queueAction(action) {
  const db = await openDB('teacher-command-center', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('action-queue')) {
        db.createObjectStore('action-queue', { keyPath: 'id' });
      }
    },
  });
  await db.add('action-queue', action);
}

async function processPendingActions() {
  const db = await openDB('teacher-command-center', 1);
  const actions = await db.getAll('action-queue');

  for (const action of actions) {
    try {
      const response = await fetch(action.url, {
        method: action.method,
        headers: { 'Content-Type': 'application/json' },
        body: action.body,
      });

      if (response.ok) {
        await db.delete('action-queue', action.id);
      } else {
        action.retries++;
        if (action.retries < 3) {
          await db.put('action-queue', action);
        }
      }
    } catch (error) {
      action.retries++;
      await db.put('action-queue', action);
    }
  }

  const clients = await self.clients.matchAll();
  clients.forEach((client) => {
    client.postMessage({ type: 'SYNC_COMPLETE', processed: actions.length });
  });
}

async function syncWhatsAppMessages() {
  const db = await openDB('teacher-command-center', 1);
  const pending = await db.getAllFromIndex('whatsapp-messages', 'by-status', 'pending');

  for (const message of pending) {
    try {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(message),
      });

      if (response.ok) {
        await db.put('whatsapp-messages', { ...message, status: 'sent', sentAt: Date.now() });
      }
    } catch (error) {
      console.error('[SW] Failed to sync WhatsApp message:', error);
    }
  }
}

// ==================== UTILITIES ====================

function isStaticAsset(url) {
  return STATIC_ASSETS.includes(url.pathname) ||
    url.pathname.startsWith('/_next/') ||
    url.pathname.startsWith('/static/');
}

function isAPIRequest(url) {
  return url.pathname.startsWith('/api/');
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// IDB helper
function openDB(name, version, callbacks) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, version);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    if (callbacks?.upgrade) {
      request.onupgradeneeded = (event) => {
        callbacks.upgrade(request.result, event.oldVersion, event.newVersion, request.transaction);
      };
    }
  });
}
