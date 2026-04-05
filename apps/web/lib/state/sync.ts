/**
 * State Synchronization
 * 
 * Utilities for synchronizing local state with ICP canisters.
 * Provides conflict resolution, optimistic updates, and offline support.
 */

import { fileSystem } from '../filesystem';
import type { FileMetadata } from '../filesystem';

// =============================================================================
// TYPES
// =============================================================================

export type SyncStatus = 'idle' | 'pending' | 'syncing' | 'synced' | 'error';

export interface SyncState {
  syncStatus: SyncStatus;
  lastSyncedAt: number | null;
  syncError: string | null;
  pendingChanges: number;
}

export interface SyncableSlice {
  sync: SyncState;
  syncToICP: () => Promise<void>;
  syncFromICP: () => Promise<void>;
  queueChange: (change: ChangeRecord) => void;
  clearPending: () => void;
}

export interface ChangeRecord {
  id: string;
  timestamp: number;
  type: 'create' | 'update' | 'delete';
  entity: string;
  data: unknown;
  vectorClock: Record<string, number>;
}

export interface ConflictResolution<T> {
  local: T;
  remote: T;
  resolved: T;
  strategy: 'local' | 'remote' | 'merge' | 'timestamp';
}

// =============================================================================
// SYNC UTILITIES
// =============================================================================

/**
 * Create a syncable slice extension
 */
export function createSyncableSlice<T extends object>(
  sliceName: string,
  getData: (state: T) => unknown,
  setData: (state: T, data: unknown) => void
) {
  return {
    sync: {
      syncStatus: 'idle' as SyncStatus,
      lastSyncedAt: null as number | null,
      syncError: null as string | null,
      pendingChanges: 0,
    },
    
    pendingQueue: [] as ChangeRecord[],
    
    queueChange: (change: ChangeRecord) => {
      return (state: T & { sync: SyncState; pendingQueue: ChangeRecord[] }) => {
        state.pendingQueue.push(change);
        state.sync.pendingChanges = state.pendingQueue.length;
        state.sync.syncStatus = 'pending';
      };
    },
    
    clearPending: () => {
      return (state: T & { sync: SyncState; pendingQueue: ChangeRecord[] }) => {
        state.pendingQueue = [];
        state.sync.pendingChanges = 0;
      };
    },
    
    syncToICP: async () => {
      return async (state: T & { sync: SyncState; pendingQueue: ChangeRecord[] }) => {
        state.sync.syncStatus = 'syncing';
        state.sync.syncError = null;
        
        try {
          const data = getData(state);
          const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
          
          await fileSystem.uploadBlob(blob, `${sliceName}-sync.json`, {
            category: 'export',
            backend: 'icp',
          });
          
          state.sync.syncStatus = 'synced';
          state.sync.lastSyncedAt = Date.now();
          state.pendingQueue = [];
          state.sync.pendingChanges = 0;
        } catch (error) {
          state.sync.syncStatus = 'error';
          state.sync.syncError = error instanceof Error ? error.message : 'Sync failed';
        }
      };
    },
    
    syncFromICP: async () => {
      return async (state: T & { sync: SyncState }) => {
        state.sync.syncStatus = 'syncing';
        
        try {
          // Find the sync file
          const files = await fileSystem.list({ category: 'export' });
          const syncFile = files.find((f) => f.name === `${sliceName}-sync.json`);
          
          if (syncFile) {
            const blob = await fileSystem.download(syncFile.id);
            const text = await blob.text();
            const data = JSON.parse(text);
            
            setData(state, data);
            state.sync.lastSyncedAt = Date.now();
          }
          
          state.sync.syncStatus = 'synced';
        } catch (error) {
          state.sync.syncStatus = 'error';
          state.sync.syncError = error instanceof Error ? error.message : 'Sync failed';
        }
      };
    },
  };
}

// =============================================================================
// VECTOR CLOCK UTILITIES
// =============================================================================

export class VectorClock {
  private clock: Record<string, number> = {};
  private nodeId: string;
  
  constructor(nodeId: string, initial?: Record<string, number>) {
    this.nodeId = nodeId;
    this.clock = initial ? { ...initial } : {};
  }
  
  increment(): this {
    this.clock[this.nodeId] = (this.clock[this.nodeId] || 0) + 1;
    return this;
  }
  
  merge(other: Record<string, number>): this {
    for (const [node, time] of Object.entries(other)) {
      this.clock[node] = Math.max(this.clock[node] || 0, time);
    }
    return this;
  }
  
  compare(other: Record<string, number>): 'before' | 'after' | 'concurrent' {
    let hasBefore = false;
    let hasAfter = false;
    
    const allNodes = new Set([...Object.keys(this.clock), ...Object.keys(other)]);
    
    for (const node of allNodes) {
      const thisTime = this.clock[node] || 0;
      const otherTime = other[node] || 0;
      
      if (thisTime < otherTime) hasBefore = true;
      if (thisTime > otherTime) hasAfter = true;
    }
    
    if (hasBefore && hasAfter) return 'concurrent';
    if (hasBefore) return 'before';
    if (hasAfter) return 'after';
    return 'concurrent'; // Equal
  }
  
  toObject(): Record<string, number> {
    return { ...this.clock };
  }
}

// =============================================================================
// CONFLICT RESOLUTION
// =============================================================================

export type ConflictStrategy = 'local' | 'remote' | 'timestamp' | 'merge';

export function resolveConflict<T extends { updatedAt: number }>(
  local: T,
  remote: T,
  strategy: ConflictStrategy = 'timestamp',
  mergeFn?: (local: T, remote: T) => T
): ConflictResolution<T> {
  switch (strategy) {
    case 'local':
      return { local, remote, resolved: local, strategy };
      
    case 'remote':
      return { local, remote, resolved: remote, strategy };
      
    case 'timestamp':
      const resolved = local.updatedAt >= remote.updatedAt ? local : remote;
      return { local, remote, resolved, strategy };
      
    case 'merge':
      if (!mergeFn) {
        throw new Error('mergeFn required for merge strategy');
      }
      return { local, remote, resolved: mergeFn(local, remote), strategy };
      
    default:
      return { local, remote, resolved: remote, strategy: 'remote' };
  }
}

// =============================================================================
// OPTIMISTIC UPDATES
// =============================================================================

export interface OptimisticUpdateOptions<T> {
  updateFn: () => Promise<void>;
  rollbackFn: () => void;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
  maxRetries?: number;
}

export async function performOptimisticUpdate<T>(
  optimisticState: T,
  applyOptimistic: (state: T) => void,
  options: OptimisticUpdateOptions<T>
): Promise<void> {
  const { updateFn, rollbackFn, onSuccess, onError, maxRetries = 3 } = options;
  
  // Apply optimistic update
  applyOptimistic(optimisticState);
  
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      await updateFn();
      onSuccess?.();
      return;
    } catch (error) {
      retries++;
      
      if (retries >= maxRetries) {
        // Rollback on final failure
        rollbackFn();
        onError?.(error as Error);
        throw error;
      }
      
      // Wait before retry
      await new Promise((resolve) => setTimeout(resolve, 1000 * retries));
    }
  }
}

// =============================================================================
// OFFLINE QUEUE
// =============================================================================

export class OfflineQueue {
  private queue: ChangeRecord[] = [];
  private isProcessing = false;
  
  enqueue(change: Omit<ChangeRecord, 'id' | 'timestamp'>): ChangeRecord {
    const record: ChangeRecord = {
      ...change,
      id: `change_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
    };
    
    this.queue.push(record);
    return record;
  }
  
  dequeue(): ChangeRecord | undefined {
    return this.queue.shift();
  }
  
  peek(): ChangeRecord | undefined {
    return this.queue[0];
  }
  
  getAll(): ChangeRecord[] {
    return [...this.queue];
  }
  
  clear(): void {
    this.queue = [];
  }
  
  get length(): number {
    return this.queue.length;
  }
  
  async process(processor: (change: ChangeRecord) => Promise<void>): Promise<void> {
    if (this.isProcessing) return;
    this.isProcessing = true;
    
    while (this.queue.length > 0) {
      const change = this.peek();
      if (!change) break;
      
      try {
        await processor(change);
        this.dequeue();
      } catch (error) {
        console.error('Failed to process change:', change, error);
        break;
      }
    }
    
    this.isProcessing = false;
  }
}

// =============================================================================
// HOOKS
// =============================================================================

import { useCallback, useEffect, useState } from 'react';

/**
 * Hook for sync status
 */
export function useSyncStatus() {
  const [status, setStatus] = useState<SyncStatus>('idle');
  const [lastSync, setLastSync] = useState<number | null>(null);
  
  return {
    status,
    lastSync,
    isSyncing: status === 'syncing',
    hasPending: status === 'pending',
    setStatus,
    setLastSync,
  };
}

/**
 * Hook for auto-sync
 */
export function useAutoSync(
  syncFn: () => Promise<void>,
  interval: number = 30000,
  enabled: boolean = true
) {
  useEffect(() => {
    if (!enabled) return;
    
    const id = setInterval(syncFn, interval);
    return () => clearInterval(id);
  }, [syncFn, interval, enabled]);
}

/**
 * Hook for offline queue
 */
export function useOfflineQueue() {
  const [queue] = useState(() => new OfflineQueue());
  const [size, setSize] = useState(0);
  
  const enqueue = useCallback((change: Omit<ChangeRecord, 'id' | 'timestamp'>) => {
    queue.enqueue(change);
    setSize(queue.length);
  }, [queue]);
  
  const clear = useCallback(() => {
    queue.clear();
    setSize(0);
  }, [queue]);
  
  return {
    queue,
    size,
    enqueue,
    clear,
  };
}
