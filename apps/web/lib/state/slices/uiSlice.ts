// lib/state/slices/uiSlice.ts
// UI state slice

import { StateCreator } from 'zustand';

export type Theme = 'light' | 'dark' | 'system';

export interface UISlice {
  // State
  theme: Theme;
  sidebarOpen: boolean;
  isOffline: boolean;
  activeModal: string | null;
  toast: {
    message: string;
    type: 'success' | 'error' | 'info';
    visible: boolean;
  } | null;
  
  // Actions
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setOffline: (offline: boolean) => void;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
}

export const createUISlice: StateCreator<UISlice> = (set) => ({
  // Initial state
  theme: 'system',
  sidebarOpen: true,
  isOffline: false,
  activeModal: null,
  toast: null,
  
  // Actions
  setTheme: (theme) => set({ theme }),
  
  toggleSidebar: () => set((state) => ({ 
    sidebarOpen: !state.sidebarOpen 
  })),
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  
  setOffline: (offline) => set({ isOffline: offline }),
  
  openModal: (modalId) => set({ activeModal: modalId }),
  
  closeModal: () => set({ activeModal: null }),
  
  showToast: (message, type) => set({
    toast: { message, type, visible: true },
  }),
  
  hideToast: () => set({ toast: null }),
});
