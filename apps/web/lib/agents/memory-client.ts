/**
 * Functions that use @teacher-platform/agent-memory (via dynamic import or direct import)
 * and idb for client-side caching.
 */

import { openDB } from 'idb';

const DB_NAME = 'teacher-platform-agents';
const DB_VERSION = 1;

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('sessions')) {
        db.createObjectStore('sessions', { keyPath: 'agentId' });
      }
      if (!db.objectStoreNames.contains('memory')) {
        db.createObjectStore('memory', { keyPath: 'key' });
      }
    },
  });
}

export async function initializeMemory() {
  try {
    // @ts-ignore
    const agentMemory = await import('@teacher-platform/agent-memory').catch(() => null);
    if (agentMemory && agentMemory.initializeMemory) {
      await agentMemory.initializeMemory();
    }
  } catch {
    // Fallback: IndexedDB is enough for local caching
  }
  await getDB();
}

export async function syncMemory() {
  try {
    // @ts-ignore
    const agentMemory = await import('@teacher-platform/agent-memory').catch(() => null);
    if (agentMemory && agentMemory.syncMemory) {
      await agentMemory.syncMemory();
    }
  } catch {
    // Silent fallback
  }
}

export async function recoverSession(agentId: string) {
  try {
    const db = await getDB();
    const local = await db.get('sessions', agentId);
    if (local) {
      return local;
    }
  } catch {
    // Ignore IDB errors
  }

  try {
    // @ts-ignore
    const agentMemory = await import('@teacher-platform/agent-memory').catch(() => null);
    if (agentMemory && agentMemory.recoverSession) {
      return await agentMemory.recoverSession(agentId);
    }
  } catch {
    // Silent fallback
  }

  return null;
}

export async function saveSession(agentId: string, data: unknown) {
  try {
    const db = await getDB();
    await db.put('sessions', { agentId, ...(typeof data === 'object' && data !== null ? data : {}), updatedAt: Date.now() });
  } catch {
    // Silent fallback
  }
}
