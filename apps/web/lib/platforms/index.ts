/**
 * Platform Integration Setup
 * 
 * This module initializes and configures all platform adapters.
 * Import this in your app to enable platform integrations.
 */

import { 
  PlatformFactory,
  ClassInAdapter,
  MockLiveAdapter,
  MockContentAdapter,
  MockSocialAdapter,
} from '@teacher-platform/platform-abstraction';

// Get singleton factory instance
export const platformFactory = PlatformFactory.getInstance();

/**
 * Initialize all platform adapters
 * Call this once at app startup
 */
export function initializePlatforms(): void {
  const factory = PlatformFactory.getInstance();

  // ───────────────────────────────────────────────────────────────────────────────
  // Live Streaming Platforms
  // ───────────────────────────────────────────────────────────────────────────────

  // ClassIn (if credentials are available)
  if (process.env.NEXT_PUBLIC_CLASSIN_ENABLED === 'true') {
    factory.register(new ClassInAdapter(
      {
        id: 'classin',
        name: 'ClassIn',
        category: 'live',
        description: 'Professional online classroom platform',
        icon: '/icons/classin.svg',
        brandColor: '#1890ff',
        enabled: true,
      },
      {
        apiKey: process.env.CLASSIN_API_KEY || '',
        apiSecret: process.env.CLASSIN_API_SECRET || '',
        region: 'global',
      }
    ));
  }

  // Mock Live Platform (for development/testing)
  if (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_MOCK_PLATFORMS === 'true') {
    factory.register(new MockLiveAdapter(
      {
        id: 'mock-live',
        name: 'Mock Live (Dev)',
        category: 'live',
        description: 'Mock platform for development',
        icon: '/icons/mock.svg',
        brandColor: '#722ed1',
        enabled: true,
      },
      {
        delay: 500,
        simulateErrors: false,
      }
    ));
  }

  // ───────────────────────────────────────────────────────────────────────────────
  // Content Platforms (Mock for now)
  // ───────────────────────────────────────────────────────────────────────────────

  factory.register(new MockContentAdapter(
    {
      id: 'mock-canva',
      name: 'Canva (Mock)',
      category: 'content',
      description: 'Design tool integration',
      icon: '/icons/canva.svg',
      brandColor: '#00c4cc',
      enabled: process.env.NODE_ENV === 'development',
    }
  ));

  factory.register(new MockContentAdapter(
    {
      id: 'mock-twinkl',
      name: 'Twinkl (Mock)',
      category: 'content',
      description: 'Educational resources',
      icon: '/icons/twinkl.svg',
      brandColor: '#f48120',
      enabled: process.env.NODE_ENV === 'development',
    }
  ));

  // ───────────────────────────────────────────────────────────────────────────────
  // Social Platforms (Mock for now)
  // ───────────────────────────────────────────────────────────────────────────────

  factory.register(new MockSocialAdapter(
    {
      id: 'mock-whatsapp',
      name: 'WhatsApp (Mock)',
      category: 'social',
      description: 'Parent communication',
      icon: '/icons/whatsapp.svg',
      brandColor: '#25d366',
      enabled: process.env.NODE_ENV === 'development',
    }
  ));

  console.log('[Platforms] Initialized:', factory.getAvailableIds());
}

/**
 * Get platform statistics
 */
export function getPlatformStats() {
  return platformFactory.getStats();
}

/**
 * Check if a platform is available
 */
export function isPlatformAvailable(platformId: string): boolean {
  return platformFactory.has(platformId) && 
         platformFactory.get(platformId).config.enabled;
}

/**
 * Get all available live platforms
 */
export function getLivePlatforms() {
  return platformFactory.getLivePlatforms();
}

/**
 * Get all available content platforms
 */
export function getContentPlatforms() {
  return platformFactory.getContentPlatforms();
}

/**
 * Get all available social platforms
 */
export function getSocialPlatforms() {
  return platformFactory.getSocialPlatforms();
}

// Re-export types
export type {
  ILivePlatform,
  IContentPlatform,
  ISocialPlatform,
  PlatformConfig,
  LiveSession,
  ContentItem,
  SessionDetails,
} from '@teacher-platform/platform-abstraction';
