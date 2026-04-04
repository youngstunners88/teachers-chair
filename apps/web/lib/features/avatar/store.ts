/**
 * Avatar Feature Store
 * Consolidated state management for avatar functionality
 * 
 * Features:
 * - Avatar configuration (RPM, custom)
 * - Avatar generation state
 * - Current avatar selection
 * - Avatar history
 * - ICP sync status
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

// ==================== Types ====================

export interface AvatarConfig {
  id: string;
  name: string;
  url: string;
  style: 'realistic' | 'cartoon' | 'anime';
  primaryColor: string;
  voicePreference: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  canisterId?: string;
  sourcePhoto?: string;
  // Extended RPM configuration
  rpmConfig?: {
    baseId: string;
    gender: 'male' | 'female';
    skinTone?: string;
    hairStyle?: string;
    hairColor?: string;
    eyeColor?: string;
    outfit?: string;
    accessories?: string[];
  };
}

export interface AvatarGenerationState {
  status: 'idle' | 'uploading' | 'generating' | 'completed' | 'error';
  progress: number;
  error: string | null;
  jobId?: string;
  resultUrl?: string;
}

interface AvatarState {
  // Current selections
  currentAvatar: AvatarConfig | null;
  avatarHistory: AvatarConfig[];
  
  // UI state
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  
  // Generation state
  generation: AvatarGenerationState;
  
  // Actions
  actions: {
    setCurrentAvatar: (avatar: AvatarConfig | null) => void;
    createAvatar: (config: Omit<AvatarConfig, 'id' | 'createdAt' | 'updatedAt'>) => AvatarConfig;
    updateAvatar: (id: string, updates: Partial<AvatarConfig>) => void;
    deleteAvatar: (id: string) => void;
    setGenerationState: (state: Partial<AvatarGenerationState>) => void;
    resetGeneration: () => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    clearError: () => void;
    saveToICP: () => Promise<void>;
    loadFromICP: () => Promise<void>;
  };
}

// ==================== Constants ====================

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
  rpmConfig: {
    baseId: '64bfa23f1db75f13dc500f20',
    gender: 'male',
  },
};

export const VOICE_OPTIONS = [
  { id: 'default-male', name: 'Default Male', gender: 'male', locale: 'en-US' },
  { id: 'default-female', name: 'Default Female', gender: 'female', locale: 'en-US' },
  { id: 'warm-male', name: 'Warm Male', gender: 'male', locale: 'en-US' },
  { id: 'warm-female', name: 'Warm Female', gender: 'female', locale: 'en-US' },
  { id: 'energetic', name: 'Energetic', gender: 'neutral', locale: 'en-US' },
  { id: 'calm', name: 'Calm & Soothing', gender: 'neutral', locale: 'en-US' },
] as const;

export const LANGUAGE_VOICE_MAP: Record<string, string[]> = {
  en: ['default-male', 'default-female', 'warm-male', 'warm-female'],
  zh: ['default-female', 'calm'],
  vi: ['default-female', 'warm-female'],
  ru: ['default-male', 'default-female'],
  ko: ['default-female', 'calm'],
  th: ['default-female', 'warm-female'],
};

// ==================== Store ====================

const generateId = () => `avatar_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export const useAvatarStore = create<AvatarState>()(
  immer(
    persist(
      (set, get) => ({
        // Initial state
        currentAvatar: null,
        avatarHistory: [],
        isLoading: false,
        isSaving: false,
        error: null,
        generation: {
          status: 'idle',
          progress: 0,
          error: null,
        },

        // Actions
        actions: {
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

            set((state) => {
              state.currentAvatar = newAvatar;
              state.avatarHistory = [newAvatar, ...state.avatarHistory].slice(0, 10);
            });

            return newAvatar;
          },

          updateAvatar: (id, updates) => {
            set((state) => {
              const updated = { ...updates, updatedAt: new Date().toISOString() };
              
              if (state.currentAvatar?.id === id) {
                state.currentAvatar = { ...state.currentAvatar, ...updated };
              }
              
              const index = state.avatarHistory.findIndex(a => a.id === id);
              if (index >= 0) {
                state.avatarHistory[index] = { ...state.avatarHistory[index], ...updated };
              }
            });
          },

          deleteAvatar: (id) => {
            set((state) => {
              if (state.currentAvatar?.id === id) {
                state.currentAvatar = null;
              }
              state.avatarHistory = state.avatarHistory.filter(a => a.id !== id);
            });
          },

          setGenerationState: (genState) => {
            set((state) => {
              state.generation = { ...state.generation, ...genState };
            });
          },

          resetGeneration: () => {
            set((state) => {
              state.generation = {
                status: 'idle',
                progress: 0,
                error: null,
              };
            });
          },

          setLoading: (loading) => set({ isLoading: loading }),
          setError: (error) => set({ error }),
          clearError: () => set({ error: null }),

          saveToICP: async () => {
            const { currentAvatar } = get();
            if (!currentAvatar) {
              set({ error: 'No avatar to save' });
              return;
            }

            set({ isSaving: true, error: null });

            try {
              // TODO: Implement ICP canister call
              await new Promise(resolve => setTimeout(resolve, 1000));
              
              set((state) => {
                if (state.currentAvatar) {
                  state.currentAvatar.updatedAt = new Date().toISOString();
                }
              });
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
              // TODO: Implement ICP canister call
              await new Promise(resolve => setTimeout(resolve, 1000));
              
              const { currentAvatar } = get();
              if (!currentAvatar) {
                set({ currentAvatar: DEFAULT_AVATAR });
              }
            } catch (error) {
              set({ error: 'Failed to load avatar from ICP' });
            } finally {
              set({ isLoading: false });
            }
          },
        },
      }),
      {
        name: 'teachers-chair-avatar',
        partialize: (state) => ({
          currentAvatar: state.currentAvatar,
          avatarHistory: state.avatarHistory,
        }),
      }
    )
  )
);

// ==================== Hooks ====================

export function useAvatar() {
  const store = useAvatarStore();
  const { actions, ...state } = store;

  return {
    // State
    ...state,
    // Actions (flattened for convenience)
    ...actions,
    // Computed
    hasAvatar: !!state.currentAvatar,
    avatarUrl: state.currentAvatar?.url || DEFAULT_AVATAR.url,
    avatarName: state.currentAvatar?.name || DEFAULT_AVATAR.name,
    isGenerating: state.generation.status === 'generating',
  };
}

export function useAvatarGeneration() {
  const { generation, actions } = useAvatarStore();
  return {
    generation,
    setGenerationState: actions.setGenerationState,
    resetGeneration: actions.resetGeneration,
  };
}

// ==================== Utilities ====================

export function getVoiceOption(voiceId: string) {
  return VOICE_OPTIONS.find(v => v.id === voiceId) || VOICE_OPTIONS[0];
}

export function getLanguageVoices(language: string): typeof VOICE_OPTIONS {
  const voiceIds = LANGUAGE_VOICE_MAP[language] || LANGUAGE_VOICE_MAP.en;
  return VOICE_OPTIONS.filter(v => voiceIds.includes(v.id));
}

export default useAvatarStore;
