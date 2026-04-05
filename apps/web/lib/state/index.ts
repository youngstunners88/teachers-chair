/**
 * State Management Module
 * 
 * Centralized exports for all state management utilities.
 * 
 * @example
 * import { useStore, useAuth, useAgent } from '@/lib/state';
 * import { useMachine, uploadMachine } from '@/lib/state/machines';
 * import { createSyncableSlice } from '@/lib/state/sync';
 */

// =============================================================================
// MAIN STORE
// =============================================================================
export {
  useStore,
  useAuth,
  useAgent,
  useNotes,
  useUI,
} from './store';

// =============================================================================
// SLICES
// =============================================================================
export type { AuthSlice } from './slices/authSlice';
export type { AgentSlice, Message, Session } from './slices/agentSlice';
export type { NotesSlice } from './slices/notesSlice';
export type { UISlice, Theme } from './slices/uiSlice';

// =============================================================================
// SELECTORS
// =============================================================================
export {
  // Auth selectors
  useAuthState,
  useIsAuthenticated,
  usePrincipal,
  
  // Agent selectors
  useActiveSession,
  useSessionMessages,
  useSessionMessageCount,
  useAgentStats,
  useLastMessage,
  
  // Notes selectors
  useNotesList,
  useNotesByCategory,
  useActiveNote,
  useNoteSearch,
  useNoteStats,
  
  // UI selectors
  useTheme,
  useSidebarState,
  useOfflineStatus,
  useModal,
  useToast,
  
  // Computed selectors
  useCombinedStats,
  useShallowAgentStats,
  
  // Types
  type Note,
} from './selectors';

// =============================================================================
// SYNCHRONIZATION
// =============================================================================
export {
  // Sync utilities
  createSyncableSlice,
  VectorClock,
  resolveConflict,
  OfflineQueue,
  performOptimisticUpdate,
  
  // Hooks
  useSyncStatus,
  useAutoSync,
  useOfflineQueue,
  
  // Types
  type SyncStatus,
  type SyncState,
  type SyncableSlice,
  type ChangeRecord,
  type ConflictResolution,
  type ConflictStrategy,
} from './sync';

// =============================================================================
// STATE MACHINES
// =============================================================================
export {
  // Core
  createMachine,
  useMachine,
  
  // Common machines
  uploadMachine,
  createFormMachine,
  createFetchMachine,
  
  // Types
  type StateNode,
  type TransitionConfig,
  type StateConfig,
  type MachineConfig,
  type UploadContext,
  type UploadEvent,
  type FormContext,
  type FormEvent,
  type FetchContext,
  type FetchEvent,
} from './machines';

// =============================================================================
// HYDRATION
// =============================================================================

import { useEffect, useState } from 'react';
import { useStore } from './store';

/**
 * Hook to check if store has been hydrated from persistence
 */
export function useHydration(): boolean {
  const [hydrated, setHydrated] = useState(false);
  
  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    
    // Check if already hydrated
    if (useStore.persist.hasHydrated()) {
      setHydrated(true);
    }
    
    return unsub;
  }, []);
  
  return hydrated;
}

/**
 * Hook to wait for hydration before rendering
 */
export function useHydratedValue<T>(value: T, fallback: T): T {
  const hydrated = useHydration();
  return hydrated ? value : fallback;
}

// =============================================================================
// MIDDLEWARE UTILITIES
// =============================================================================

import type { StateCreator } from 'zustand';

/**
 * Logging middleware for debugging
 */
export function loggerMiddleware<T extends object>(
  config: StateCreator<T>
): StateCreator<T> {
  return (set, get, api) =>
    config(
      (args) => {
        console.log('Before:', get());
        set(args);
        console.log('After:', get());
      },
      get,
      api
    );
}

/**
 * Analytics middleware for tracking state changes
 */
export function analyticsMiddleware<T extends object>(
  config: StateCreator<T>,
  trackFn: (action: string, state: T) => void
): StateCreator<T> {
  return (set, get, api) =>
    config(
      (args) => {
        const prevState = get();
        set(args);
        const nextState = get();
        
        // Track changes
        if (typeof args === 'function') {
          trackFn('state_update', nextState);
        }
      },
      get,
      api
    );
}

// =============================================================================
// STORE UTILITIES
// =============================================================================

/**
 * Reset store to initial state (for logout)
 */
export function resetStore(): void {
  useStore.setState({
    isAuthenticated: false,
    identity: null,
    principal: null,
    activeAgent: null,
    sessions: {},
    messages: [],
    // Keep UI preferences
    // theme: 'system',
    // sidebarOpen: true,
  });
}

/**
 * Get current store snapshot
 */
export function getStoreSnapshot<T>(): T {
  return useStore.getState() as T;
}

/**
 * Subscribe to store changes
 */
export function subscribeToStore<T>(
  selector: (state: T) => unknown,
  callback: (value: unknown, prevValue: unknown) => void
): () => void {
  return useStore.subscribe(selector as (state: unknown) => unknown, callback);
}

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type { StoreState } from './store';
