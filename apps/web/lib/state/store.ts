// lib/state/store.ts
// Central Zustand store with slices

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { AuthSlice, createAuthSlice } from './slices/authSlice';
import { AgentSlice, createAgentSlice } from './slices/agentSlice';
import { NotesSlice, createNotesSlice } from './slices/notesSlice';
import { UISlice, createUISlice } from './slices/uiSlice';

// Combine all slices
type StoreState = AuthSlice & AgentSlice & NotesSlice & UISlice;

export const useStore = create<StoreState>()(
  devtools(
    immer(
      persist(
        (set, get, api) => ({
          ...createAuthSlice(set, get, api),
          ...createAgentSlice(set, get, api),
          ...createNotesSlice(set, get, api),
          ...createUISlice(set, get, api),
        }),
        {
          name: 'teacherhub-storage',
          partialize: (state) => ({
            // Only persist non-sensitive data
            notes: state.notes,
            ui: {
              theme: state.theme,
              sidebarOpen: state.sidebarOpen,
            },
          }),
        }
      )
    ),
    { name: 'Teacher's ChairStore' }
  )
);

// Selector hooks for better performance
export const useAuth = () => useStore((state) => ({
  isAuthenticated: state.isAuthenticated,
  principal: state.principal,
  login: state.login,
  logout: state.logout,
}));

export const useAgent = () => useStore((state) => ({
  activeAgent: state.activeAgent,
  sessions: state.sessions,
  messages: state.messages,
  setActiveAgent: state.setActiveAgent,
  addMessage: state.addMessage,
}));

export const useNotes = () => useStore((state) => ({
  notes: state.notes,
  activeNote: state.activeNote,
  addNote: state.addNote,
  updateNote: state.updateNote,
  deleteNote: state.deleteNote,
  setActiveNote: state.setActiveNote,
}));

export const useUI = () => useStore((state) => ({
  theme: state.theme,
  sidebarOpen: state.sidebarOpen,
  isOffline: state.isOffline,
  setTheme: state.setTheme,
  toggleSidebar: state.toggleSidebar,
  setOffline: state.setOffline,
}));
