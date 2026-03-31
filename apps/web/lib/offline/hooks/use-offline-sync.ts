// lib/offline/hooks/use-offline-sync.ts
// React hook for offline synchronization

'use client';

import { useState, useEffect, useCallback } from 'react';
import { offlineDB, QueuedAction } from '../offline-db';

export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  pendingActions: number;
  lastSyncAt: number | null;
  hasConflicts: boolean;
}

export function useOfflineSync() {
  const [status, setStatus] = useState<SyncStatus>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSyncing: false,
    pendingActions: 0,
    lastSyncAt: null,
    hasConflicts: false,
  });

  const [dbInitialized, setDbInitialized] = useState(false);

  // Initialize IndexedDB
  useEffect(() => {
    offlineDB.initialize().then(() => {
      setDbInitialized(true);
      console.log('[useOfflineSync] Database initialized');
    });
  }, []);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => {
      console.log('[useOfflineSync] Browser is online');
      setStatus(prev => ({ ...prev, isOnline: true }));
      // Trigger sync when coming back online
      sync();
    };

    const handleOffline = () => {
      console.log('[useOfflineSync] Browser is offline');
      setStatus(prev => ({ ...prev, isOnline: false }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for messages from service worker
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SYNC_COMPLETE') {
        console.log('[useOfflineSync] Sync complete:', event.data.processed, 'actions');
        setStatus(prev => ({ ...prev, isSyncing: false, lastSyncAt: Date.now() }));
        updatePendingCount();
      }
    };

    navigator.serviceWorker?.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      navigator.serviceWorker?.removeEventListener('message', handleMessage);
    };
  }, []);

  // Update pending count periodically
  useEffect(() => {
    if (!dbInitialized) return;

    updatePendingCount();
    const interval = setInterval(updatePendingCount, 5000);

    return () => clearInterval(interval);
  }, [dbInitialized]);

  const updatePendingCount = useCallback(async () => {
    if (!dbInitialized) return;
    try {
      const pending = await offlineDB.getPendingActions();
      setStatus(prev => ({ ...prev, pendingActions: pending.length }));
    } catch (error) {
      console.error('[useOfflineSync] Failed to get pending count:', error);
    }
  }, [dbInitialized]);

  // Sync function
  const sync = useCallback(async () => {
    if (!navigator.onLine || status.isSyncing || !dbInitialized) return;

    console.log('[useOfflineSync] Starting sync...');
    setStatus(prev => ({ ...prev, isSyncing: true }));

    try {
      // Register background sync
      const registration = await navigator.serviceWorker?.ready;
      if (registration && 'sync' in registration) {
        await registration.sync.register('sync-pending-actions');
        console.log('[useOfflineSync] Background sync registered');
      }

      // Also try immediate sync for better UX
      const pending = await offlineDB.getPendingActions();
      console.log('[useOfflineSync] Processing', pending.length, 'pending actions');

      let processed = 0;
      let failed = 0;

      for (const action of pending.slice(0, 10)) { // Process max 10 at a time
        try {
          await offlineDB.updateActionStatus(action.id, 'processing');

          const response = await fetch(action.url, {
            method: action.type === 'create' ? 'POST' : action.type === 'update' ? 'PUT' : 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(action.payload),
          });

          if (response.ok) {
            await offlineDB.removeAction(action.id);
            processed++;
          } else {
            const errorText = await response.text();
            await offlineDB.updateActionStatus(action.id, 'failed', errorText);
            failed++;
          }
        } catch (error) {
          console.error('[useOfflineSync] Sync failed for action:', action.id, error);
          await offlineDB.updateActionStatus(action.id, 'pending');
          failed++;
        }
      }

      console.log('[useOfflineSync] Sync complete - processed:', processed, 'failed:', failed);

      setStatus(prev => ({
        ...prev,
        isSyncing: false,
        lastSyncAt: Date.now(),
        pendingActions: Math.max(0, prev.pendingActions - processed),
      }));
    } catch (error) {
      console.error('[useOfflineSync] Sync error:', error);
      setStatus(prev => ({ ...prev, isSyncing: false }));
    }
  }, [status.isSyncing, dbInitialized]);

  // Queue action for offline
  const queueAction = useCallback(async (action: Omit<QueuedAction, 'id' | 'timestamp' | 'retries' | 'status'>) => {
    if (!dbInitialized) {
      console.error('[useOfflineSync] Database not initialized');
      return;
    }

    const newAction: QueuedAction = {
      ...action,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      vectorClock: {},
      retries: 0,
      status: 'pending',
    };

    await offlineDB.queueAction(newAction);
    console.log('[useOfflineSync] Action queued:', newAction.id);

    // Update pending count
    updatePendingCount();

    // Try to sync immediately if online
    if (navigator.onLine) {
      sync();
    }
  }, [dbInitialized, sync, updatePendingCount]);

  // Save content offline
  const saveContentOffline = useCallback(async (content: any) => {
    if (!dbInitialized) return;

    await offlineDB.saveContent({
      ...content,
      syncStatus: 'pending',
      createdAt: content.createdAt || Date.now(),
      updatedAt: Date.now(),
    });

    console.log('[useOfflineSync] Content saved offline:', content.id);
  }, [dbInitialized]);

  // Get offline content
  const getOfflineContent = useCallback(async (id: string) => {
    if (!dbInitialized) return null;
    return offlineDB.getContent(id);
  }, [dbInitialized]);

  // Get all offline content
  const getAllOfflineContent = useCallback(async (options?: Parameters<typeof offlineDB.getAllContent>[0]) => {
    if (!dbInitialized) return [];
    return offlineDB.getAllContent(options);
  }, [dbInitialized]);

  // Get sync stats
  const getStats = useCallback(async () => {
    if (!dbInitialized) return null;
    return offlineDB.getStats();
  }, [dbInitialized]);

  return {
    ...status,
    dbInitialized,
    sync,
    queueAction,
    saveContentOffline,
    getOfflineContent,
    getAllOfflineContent,
    getStats,
  };
}

export default useOfflineSync;
