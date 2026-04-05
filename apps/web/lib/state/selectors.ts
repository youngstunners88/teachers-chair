/**
 * State Selectors
 * 
 * Memoized selectors for efficient state access.
 * Use these instead of inline selectors for better performance.
 */

import { useStore } from './store';
import type { Message, Session } from './slices/agentSlice';

// =============================================================================
// AUTH SELECTORS
// =============================================================================

export const useAuthState = () =>
  useStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    principal: state.principal,
    isLoading: state.isLoading,
    error: state.error,
  }));

export const useIsAuthenticated = () =>
  useStore((state) => state.isAuthenticated);

export const usePrincipal = () =>
  useStore((state) => state.principal);

// =============================================================================
// AGENT SELECTORS
// =============================================================================

export const useActiveSession = (): Session | null =>
  useStore((state) => {
    if (!state.activeAgent) return null;
    return state.sessions[state.activeAgent] ?? null;
  });

export const useSessionMessages = (sessionId: string): Message[] =>
  useStore((state) => state.sessions[sessionId]?.messages ?? []);

export const useSessionMessageCount = (sessionId: string): number =>
  useStore((state) => state.sessions[sessionId]?.messages.length ?? 0);

export const useAgentStats = () =>
  useStore((state) => ({
    totalSessions: Object.keys(state.sessions).length,
    totalMessages: state.messages.length,
    activeSessionId: state.activeAgent,
    isProcessing: state.isProcessing,
  }));

export const useLastMessage = (sessionId: string): Message | null =>
  useStore((state) => {
    const messages = state.sessions[sessionId]?.messages;
    return messages?.[messages.length - 1] ?? null;
  });

// =============================================================================
// NOTES SELECTORS
// =============================================================================

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export const useNotesList = () =>
  useStore((state) => state.notes);

export const useNotesByCategory = (category: string) =>
  useStore((state) =>
    state.notes.filter((note) => note.category === category)
  );

export const useActiveNote = () =>
  useStore((state) =>
    state.notes.find((note) => note.id === state.activeNoteId)
  );

export const useNoteSearch = (query: string) =>
  useStore((state) =>
    state.notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query.toLowerCase()) ||
        note.content.toLowerCase().includes(query.toLowerCase())
    )
  );

export const useNoteStats = () =>
  useStore((state) => {
    const notes = state.notes;
    const categories = new Set(notes.map((n) => n.category));
    
    return {
      totalNotes: notes.length,
      totalCategories: categories.size,
      lastUpdated: notes.length > 0
        ? Math.max(...notes.map((n) => n.updatedAt))
        : null,
    };
  });

// =============================================================================
// UI SELECTORS
// =============================================================================

export const useTheme = () =>
  useStore((state) => state.theme);

export const useSidebarState = () =>
  useStore((state) => ({
    isOpen: state.sidebarOpen,
    toggle: state.toggleSidebar,
    setOpen: state.setSidebarOpen,
  }));

export const useOfflineStatus = () =>
  useStore((state) => state.isOffline);

export const useModal = (modalId: string) =>
  useStore((state) => ({
    isOpen: state.activeModal === modalId,
    open: () => state.openModal(modalId),
    close: state.closeModal,
  }));

export const useToast = () =>
  useStore((state) => state.toast);

// =============================================================================
// COMPUTED SELECTORS
// =============================================================================

export const useCombinedStats = () =>
  useStore((state) => ({
    // Notes stats
    totalNotes: state.notes.length,
    
    // Agent stats
    totalSessions: Object.keys(state.sessions).length,
    totalMessages: state.messages.length,
    
    // Auth status
    isAuthenticated: state.isAuthenticated,
  }));

// =============================================================================
// SHALLOW COMPARISON HELPERS
// =============================================================================

import { shallow } from 'zustand/shallow';

/**
 * Use shallow comparison for objects/arrays that change reference
 * but not content
 */
export const useShallowAgentStats = () =>
  useStore(
    (state) => ({
      sessionIds: Object.keys(state.sessions),
      messageCount: state.messages.length,
    }),
    shallow
  );

// =============================================================================
// ASYNC SELECTORS (with loading states)
// =============================================================================

interface AsyncData<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

export const useAsyncNote = (noteId: string | null): AsyncData<Note> =>
  useStore((state) => {
    if (!noteId) {
      return { data: null, isLoading: false, error: null };
    }
    
    const note = state.notes.find((n) => n.id === noteId);
    
    return {
      data: note ?? null,
      isLoading: false,
      error: note ? null : 'Note not found',
    };
  });
