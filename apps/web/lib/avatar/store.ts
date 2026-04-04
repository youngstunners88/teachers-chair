/**
 * Avatar Store
 * Manages teacher avatar configuration and state
 * 
 * Features:
 * - Avatar configuration persistence
 * - ReadyPlayerMe integration
 * - Avatar metadata management
 * - ICP storage sync
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface AvatarConfig {
  /** Unique identifier */
  id: string;
  /** Avatar display name */
  name: string;
  /** GLB model URL */
  url: string;
  /** Avatar style */
  style: 'realistic' | 'cartoon' | 'anime';
  /** Primary theme color */
  primaryColor: string;
  /** Voice preference ID */
  voicePreference: string;
  /** Whether avatar is active */
  isActive: boolean;
  /** Creation timestamp */
  createdAt: string;
  /** Last updated timestamp */
  updatedAt: string;
  /** ICP canister ID where avatar is stored */
  canisterId?: string;
  /** Photo used to generate avatar (if applicable) */
  sourcePhoto?: string;
}

interface AvatarState {
  // Current avatar configuration
  currentAvatar: AvatarConfig | null;
  // Avatar history/versions
  avatarHistory: AvatarConfig[];
  // Loading states
  isLoading: boolean;
  isSaving: boolean;
  // Error state
  error: string | null;
}

interface AvatarActions {
  // Set current avatar
  setCurrentAvatar: (avatar: AvatarConfig | null) => void;
  // Create new avatar
  createAvatar: (config: Omit<AvatarConfig, 'id' | 'createdAt' | 'updatedAt'>) => AvatarConfig;
  // Update avatar
  updateAvatar: (id: string, updates: Partial<AvatarConfig>) => void;
  // Delete avatar
  deleteAvatar: (id: string) => void;
  // Save to ICP
  saveToICP: () => Promise<void>;
  // Load from ICP
  loadFromICP: () => Promise<void>;
  // Set loading state
  setLoading: (loading: boolean) => void;
  // Set error
  setError: (error: string | null) => void;
  // Clear error
  clearError: () => void;
}

// Default avatar configuration
export const DEFAULT_AVATAR: AvatarConfig = {
  id: 'default',
  name: 'AI Teacher',
  url: 'https://models.readyplayer.me/64bfa23f1db75f13dc500f20.glb',
  style: 'realistic',
  primaryColor: '#3B82F6',
  voicePreference: 'default-male',
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// Generate unique ID
const generateId = () => `avatar_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Create avatar store
export const useAvatarStore = create<AvatarState & AvatarActions>()(
  persist(
    (set, get) => ({
      // Initial state
      currentAvatar: null,
      avatarHistory: [],
      isLoading: false,
      isSaving: false,
      error: null,

      // Actions
      setCurrentAvatar: (avatar) => {
        set({ currentAvatar: avatar });
      },

      createAvatar: (config) => {
        const newAvatar: AvatarConfig = {
          ...config,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          currentAvatar: newAvatar,
          avatarHistory: [newAvatar, ...state.avatarHistory].slice(0, 10), // Keep last 10
        }));

        return newAvatar;
      },

      updateAvatar: (id, updates) => {
        set((state) => {
          const updatedAvatar = state.currentAvatar?.id === id
            ? { ...state.currentAvatar, ...updates, updatedAt: new Date().toISOString() }
            : state.currentAvatar;

          const updatedHistory = state.avatarHistory.map((avatar) =>
            avatar.id === id
              ? { ...avatar, ...updates, updatedAt: new Date().toISOString() }
              : avatar
          );

          return {
            currentAvatar: updatedAvatar,
            avatarHistory: updatedHistory,
          };
        });
      },

      deleteAvatar: (id) => {
        set((state) => ({
          currentAvatar: state.currentAvatar?.id === id ? null : state.currentAvatar,
          avatarHistory: state.avatarHistory.filter((avatar) => avatar.id !== id),
        }));
      },

      saveToICP: async () => {
        const { currentAvatar } = get();
        if (!currentAvatar) {
          set({ error: 'No avatar to save' });
          return;
        }

        set({ isSaving: true, error: null });

        try {
          // In production, this would call the ICP canister
          // const actor = await getAvatarCanister();
          // await actor.saveAvatar(currentAvatar);
          
          // Simulate API call
          await new Promise((resolve) => setTimeout(resolve, 1000));
          
          set((state) => ({
            currentAvatar: state.currentAvatar
              ? { ...state.currentAvatar, updatedAt: new Date().toISOString() }
              : null,
          }));
        } catch (error) {
          set({ error: 'Failed to save avatar to ICP' });
          console.error('Save to ICP error:', error);
        } finally {
          set({ isSaving: false });
        }
      },

      loadFromICP: async () => {
        set({ isLoading: true, error: null });

        try {
          // In production, this would call the ICP canister
          // const actor = await getAvatarCanister();
          // const avatar = await actor.getAvatar();
          
          // Simulate API call
          await new Promise((resolve) => setTimeout(resolve, 1000));
          
          // For demo, set default if no avatar exists
          const { currentAvatar } = get();
          if (!currentAvatar) {
            set({ currentAvatar: DEFAULT_AVATAR });
          }
        } catch (error) {
          set({ error: 'Failed to load avatar from ICP' });
          console.error('Load from ICP error:', error);
        } finally {
          set({ isLoading: false });
        }
      },

      setLoading: (loading) => set({ isLoading: loading }),

      setError: (error) => set({ error }),

      clearError: () => set({ error: null }),
    }),
    {
      name: 'teachers-chair-avatar',
      partialize: (state) => ({
        currentAvatar: state.currentAvatar,
        avatarHistory: state.avatarHistory,
      }),
    }
  )
);

// Hook for avatar operations
export function useAvatar() {
  const store = useAvatarStore();

  return {
    // State
    avatar: store.currentAvatar,
    history: store.avatarHistory,
    isLoading: store.isLoading,
    isSaving: store.isSaving,
    error: store.error,

    // Actions
    setAvatar: store.setCurrentAvatar,
    createAvatar: store.createAvatar,
    updateAvatar: store.updateAvatar,
    deleteAvatar: store.deleteAvatar,
    saveToICP: store.saveToICP,
    loadFromICP: store.loadFromICP,
    clearError: store.clearError,

    // Helpers
    hasAvatar: !!store.currentAvatar,
    avatarUrl: store.currentAvatar?.url || DEFAULT_AVATAR.url,
    avatarName: store.currentAvatar?.name || DEFAULT_AVATAR.name,
  };
}

// ReadyPlayerMe avatar creation helper
export function createReadyPlayerMeUrl(params: {
  gender?: 'male' | 'female';
  style?: 'realistic' | 'cartoon';
}): string {
  const { gender = 'male', style = 'realistic' } = params;
  
  // Predefined avatar IDs for different styles
  const avatars = {
    male: {
      realistic: '64bfa23f1db75f13dc500f20',
      cartoon: '64bfa3131db75f13dc5017c5',
    },
    female: {
      realistic: '64bfa2a91db75f13dc501168',
      cartoon: '64bfa35b1db75f13dc501a2c',
    },
  };

  const avatarId = avatars[gender][style];
  return `https://models.readyplayer.me/${avatarId}.glb`;
}

// Voice options
export const VOICE_OPTIONS = [
  { id: 'default-male', name: 'Default Male', gender: 'male', locale: 'en-US' },
  { id: 'default-female', name: 'Default Female', gender: 'female', locale: 'en-US' },
  { id: 'warm-male', name: 'Warm Male', gender: 'male', locale: 'en-US' },
  { id: 'warm-female', name: 'Warm Female', gender: 'female', locale: 'en-US' },
  { id: 'energetic', name: 'Energetic', gender: 'neutral', locale: 'en-US' },
  { id: 'calm', name: 'Calm & Soothing', gender: 'neutral', locale: 'en-US' },
] as const;

// Language to voice mapping
export const LANGUAGE_VOICE_MAP: Record<string, string[]> = {
  en: ['default-male', 'default-female', 'warm-male', 'warm-female'],
  zh: ['default-female', 'calm'],
  vi: ['default-female', 'warm-female'],
  ru: ['default-male', 'default-female'],
  ko: ['default-female', 'calm'],
  th: ['default-female', 'warm-female'],
};

export default useAvatarStore;
