/**
 * Platform Abstraction Layer
 * 
 * Unified interface for integrating with external platforms
 * (Live streaming, Content, Social, LMS)
 * 
 * @example
 * ```typescript
 * import { PlatformFactory, ClassInAdapter } from '@teacher-platform/platform-abstraction';
 * 
 * // Register platforms
 * const factory = PlatformFactory.getInstance();
 * factory.register(new ClassInAdapter(
 *   {
 *     id: 'classin',
 *     name: 'ClassIn',
 *     category: 'live',
 *     description: 'Professional online classroom',
 *     enabled: true,
 *   },
 *   {
 *     apiKey: 'your-api-key',
 *     apiSecret: 'your-api-secret',
 *   }
 * ));
 * 
 * // Use platforms
 * const classin = factory.getLivePlatform('classin');
 * const session = await classin.scheduleSession({
 *   title: 'Math Class',
 *   scheduledAt: new Date('2024-01-01T10:00:00'),
 *   duration: 60,
 * });
 * ```
 */

// Types
export type {
  // Base
  IPlatform,
  PlatformConfig,
  PlatformCategory,
  PlatformStatus,
  AuthResult,
  BaseCapabilities,
  
  // Live
  ILivePlatform,
  LiveCapabilities,
  SessionDetails,
  LiveSession,
  Participant,
  ChatMessage,
  AttendanceRecord,
  
  // Content
  IContentPlatform,
  ContentCapabilities,
  ContentItem,
  ContentType,
  ContentFilters,
  ImportResult,
  
  // Social
  ISocialPlatform,
  SocialCapabilities,
  SocialPost,
  PostResult,
  SocialAnalytics,
  
  // LMS
  ILmsPlatform,
  LmsCapabilities,
  LmsClass,
  LmsStudent,
  LmsAssignment,
  
  // Union
  Platform,
  PlatformAdapter,
} from './types/index.js';

// Factory
export {
  PlatformFactory,
  platformFactory,
  usePlatformFactory,
  PlatformFactoryError,
  type PlatformEvent,
  type PlatformEventListener,
} from './factory.js';

// Re-export adapters from sub-module
export * from './adapters/index.js';
