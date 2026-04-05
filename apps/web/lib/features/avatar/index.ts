/**
 * Avatar Feature Module
 * 
 * Complete avatar feature including:
 * - Avatar creation and customization
 * - Talking-head video generation
 * - 3D avatar integration (ReadyPlayerMe, Avaturn)
 * - Store management and state
 * 
 * @example
 * import { useAvatarStore, useAvatar, avaturnAPI } from '@/lib/features/avatar';
 */

// =============================================================================
// STATE MANAGEMENT
// =============================================================================
export {
  useAvatarStore,
  useAvatar,
  useAvatarGeneration,
  type AvatarState,
  type AvatarConfig,
  type AvatarGenerationState,
  type Avatar,
  type AvatarCustomization,
  DEFAULT_AVATAR,
  VOICE_OPTIONS,
  LANGUAGE_VOICE_MAP,
  getVoiceOption,
  getLanguageVoices,
} from './store';

// =============================================================================
// API CLIENTS
// =============================================================================
export {
  avaturnAPI,
  type AvaturnConfig,
  type AvaturnResponse,
} from './api/avaturn';

export {
  musetalkAPI,
  type MuseTalkConfig,
  type MuseTalkResponse,
} from './api/musetalk';

export {
  readyplayermeAPI,
  type ReadyPlayerMeConfig,
  type ReadyPlayerMeResponse,
} from './api/readyplayerme';

// Re-export all API clients
export * as AvatarAPI from './api';
