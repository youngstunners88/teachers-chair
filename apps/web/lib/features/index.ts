/**
 * Feature Modules
 * 
 * Organized by domain feature for maintainability and code splitting.
 * Each feature is self-contained and can be lazy-loaded.
 * 
 * @example
 * // Import entire feature
 * import { useAvatarStore, AvatarAPI } from '@/lib/features';
 * 
 * // Import specific feature only
 * import { useAvatarStore } from '@/lib/features/avatar/store';
 */

// =============================================================================
// AVATAR FEATURE
// =============================================================================
// AI avatar creation, customization, and talking-head video generation
export {
  // Store
  useAvatarStore,
  type AvatarState,
  type Avatar,
  type AvatarCustomization,
  // API Clients
  avaturnAPI,
  type AvaturnConfig,
  musetalkAPI,
  type MuseTalkConfig,
  readyplayermeAPI,
  type ReadyPlayerMeConfig,
} from './avatar';

// =============================================================================
// ANALYTICS FEATURE
// =============================================================================
// Analytics dashboard and reporting
export {
  useAnalyticsStore,
  type AnalyticsState,
  type AnalyticsMetric,
  type AnalyticsDashboard,
} from './analytics';

// =============================================================================
// LESSON MANAGEMENT FEATURE
// =============================================================================
// Lesson planning, scheduling, and management
// Re-exports from domain/application layers for convenience
export {
  Lesson,
  LessonId,
  TimeSlot,
  CreateLessonUseCase,
  ScheduleLessonUseCase,
  LessonService,
} from '../domain'; // Re-export from domain for feature cohesion

// =============================================================================
// PLUGIN SYSTEM (Future)
// =============================================================================
// Extensible plugin architecture for third-party integrations
// export * from './plugins' when implemented

// =============================================================================
// MARKETPLACE FEATURE (Future)
// =============================================================================
// Content marketplace for buying/selling educational content
// export * from './marketplace' when implemented

// =============================================================================
// COMMUNITY FEATURE (Future)
// =============================================================================
// Parent communication and community features
// export * from './community' when implemented

// =============================================================================
// FUNDING FEATURE (Future)
// =============================================================================
// ckUSDC funding and token management
// export * from './funding' when implemented
