// lib/state/slices/authSlice.ts
// Authentication state slice

import { StateCreator } from 'zustand';
import { Identity } from '@dfinity/agent';

export interface AuthSlice {
  // State
  isAuthenticated: boolean;
  identity: Identity | null;
  principal: string | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setAuth: (auth: { identity: Identity; principal: string }) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

export const createAuthSlice: StateCreator<AuthSlice> = (set) => ({
  // Initial state
  isAuthenticated: false,
  identity: null,
  principal: null,
  isLoading: false,
  error: null,
  
  // Actions
  setAuth: (auth) => set({
    isAuthenticated: true,
    identity: auth.identity,
    principal: auth.principal,
    error: null,
  }),
  
  clearAuth: () => set({
    isAuthenticated: false,
    identity: null,
    principal: null,
    error: null,
  }),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),
  
  login: async () => {
    set({ isLoading: true, error: null });
    try {
      // Actual login logic handled by ICP auth hook
      // This is for state management only
    } catch (error) {
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Login failed' 
      });
    }
  },
  
  logout: async () => {
    set({ isLoading: true });
    try {
      // Actual logout logic handled by ICP auth hook
      set({
        isAuthenticated: false,
        identity: null,
        principal: null,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
    }
  },
});
