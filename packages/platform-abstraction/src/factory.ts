/**
 * Platform Factory
 * 
 * Central registry for all platform adapters.
 * Provides unified access to platform instances.
 */

import type {
  IPlatform,
  ILivePlatform,
  IContentPlatform,
  ISocialPlatform,
  ILmsPlatform,
  PlatformCategory,
  PlatformConfig,
} from './types/index.js';

/**
 * Factory error
 */
export class PlatformFactoryError extends Error {
  constructor(
    message: string,
    public code: 'PLATFORM_NOT_FOUND' | 'PLATFORM_ALREADY_REGISTERED' | 
                 'INVALID_PLATFORM_TYPE' | 'PLATFORM_DISABLED'
  ) {
    super(message);
    this.name = 'PlatformFactoryError';
  }
}

/**
 * Platform event types
 */
export type PlatformEvent = 
  | { type: 'connected'; platformId: string }
  | { type: 'disconnected'; platformId: string }
  | { type: 'error'; platformId: string; error: Error }
  | { type: 'auth_required'; platformId: string };

/**
 * Platform event listener
 */
export type PlatformEventListener = (event: PlatformEvent) => void;

/**
 * Platform Factory
 * 
 * Singleton factory for managing platform adapters
 */
export class PlatformFactory {
  private static instance: PlatformFactory;
  private adapters = new Map<string, IPlatform>();
  private eventListeners: PlatformEventListener[] = [];
  private configs = new Map<string, PlatformConfig>();

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): PlatformFactory {
    if (!PlatformFactory.instance) {
      PlatformFactory.instance = new PlatformFactory();
    }
    return PlatformFactory.instance;
  }

  /**
   * Reset factory (useful for testing)
   */
  static reset(): void {
    PlatformFactory.instance = new PlatformFactory();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Registration
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * Register a platform adapter
   */
  register(adapter: IPlatform): void {
    const { id } = adapter.config;
    
    if (this.adapters.has(id)) {
      throw new PlatformFactoryError(
        `Platform '${id}' is already registered`,
        'PLATFORM_ALREADY_REGISTERED'
      );
    }

    this.adapters.set(id, adapter);
    this.configs.set(id, adapter.config);
  }

  /**
   * Unregister a platform adapter
   */
  unregister(platformId: string): void {
    this.adapters.delete(platformId);
    this.configs.delete(platformId);
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Retrieval
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * Get a platform adapter by ID
   */
  get(platformId: string): IPlatform {
    const adapter = this.adapters.get(platformId);
    
    if (!adapter) {
      throw new PlatformFactoryError(
        `Platform '${platformId}' not found. Available: ${this.getAvailableIds().join(', ')}`,
        'PLATFORM_NOT_FOUND'
      );
    }

    if (!adapter.config.enabled) {
      throw new PlatformFactoryError(
        `Platform '${platformId}' is disabled`,
        'PLATFORM_DISABLED'
      );
    }

    return adapter;
  }

  /**
   * Get a live platform adapter
   */
  getLivePlatform(platformId: string): ILivePlatform {
    const platform = this.get(platformId);
    
    if (!this.isLivePlatform(platform)) {
      throw new PlatformFactoryError(
        `Platform '${platformId}' is not a live streaming platform`,
        'INVALID_PLATFORM_TYPE'
      );
    }

    return platform;
  }

  /**
   * Get a content platform adapter
   */
  getContentPlatform(platformId: string): IContentPlatform {
    const platform = this.get(platformId);
    
    if (!this.isContentPlatform(platform)) {
      throw new PlatformFactoryError(
        `Platform '${platformId}' is not a content platform`,
        'INVALID_PLATFORM_TYPE'
      );
    }

    return platform;
  }

  /**
   * Get a social platform adapter
   */
  getSocialPlatform(platformId: string): ISocialPlatform {
    const platform = this.get(platformId);
    
    if (!this.isSocialPlatform(platform)) {
      throw new PlatformFactoryError(
        `Platform '${platformId}' is not a social platform`,
        'INVALID_PLATFORM_TYPE'
      );
    }

    return platform;
  }

  /**
   * Get an LMS platform adapter
   */
  getLmsPlatform(platformId: string): ILmsPlatform {
    const platform = this.get(platformId);
    
    if (!this.isLmsPlatform(platform)) {
      throw new PlatformFactoryError(
        `Platform '${platformId}' is not an LMS platform`,
        'INVALID_PLATFORM_TYPE'
      );
    }

    return platform;
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Queries
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * Check if platform exists
   */
  has(platformId: string): boolean {
    return this.adapters.has(platformId);
  }

  /**
   * Get all registered platform IDs
   */
  getAvailableIds(): string[] {
    return Array.from(this.adapters.keys());
  }

  /**
   * Get all platform configurations
   */
  getAllConfigs(): PlatformConfig[] {
    return Array.from(this.configs.values());
  }

  /**
   * Get platforms by category
   */
  getByCategory(category: PlatformCategory): IPlatform[] {
    return Array.from(this.adapters.values())
      .filter(p => p.config.category === category && p.config.enabled);
  }

  /**
   * Get all live platforms
   */
  getLivePlatforms(): ILivePlatform[] {
    return this.getByCategory('live') as ILivePlatform[];
  }

  /**
   * Get all content platforms
   */
  getContentPlatforms(): IContentPlatform[] {
    return this.getByCategory('content') as IContentPlatform[];
  }

  /**
   * Get all social platforms
   */
  getSocialPlatforms(): ISocialPlatform[] {
    return this.getByCategory('social') as ISocialPlatform[];
  }

  /**
   * Get all LMS platforms
   */
  getLmsPlatforms(): ILmsPlatform[] {
    return this.getByCategory('lms') as ILmsPlatform[];
  }

  /**
   * Get connected platforms
   */
  getConnected(): IPlatform[] {
    return Array.from(this.adapters.values())
      .filter(p => p.isAuthenticated() && p.config.enabled);
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Type Guards
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * Check if platform is a live platform
   */
  private isLivePlatform(platform: IPlatform): platform is ILivePlatform {
    return platform.config.category === 'live' && 
           'scheduleSession' in platform &&
           'capabilities' in platform &&
           'liveStreaming' in (platform as any).capabilities;
  }

  /**
   * Check if platform is a content platform
   */
  private isContentPlatform(platform: IPlatform): platform is IContentPlatform {
    return platform.config.category === 'content' &&
           'search' in platform &&
           'importContent' in platform;
  }

  /**
   * Check if platform is a social platform
   */
  private isSocialPlatform(platform: IPlatform): platform is ISocialPlatform {
    return platform.config.category === 'social' &&
           'post' in platform &&
           'schedulePost' in platform;
  }

  /**
   * Check if platform is an LMS platform
   */
  private isLmsPlatform(platform: IPlatform): platform is ILmsPlatform {
    return platform.config.category === 'lms' &&
           'listClasses' in platform;
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Events
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * Subscribe to platform events
   */
  subscribe(listener: PlatformEventListener): () => void {
    this.eventListeners.push(listener);
    
    return () => {
      const index = this.eventListeners.indexOf(listener);
      if (index > -1) {
        this.eventListeners.splice(index, 1);
      }
    };
  }

  /**
   * Emit event
   */
  emit(event: PlatformEvent): void {
    this.eventListeners.forEach(listener => {
      try {
        listener(event);
      } catch (error) {
        console.error('Platform event listener error:', error);
      }
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Utility
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * Clear all registered platforms
   */
  clear(): void {
    this.adapters.clear();
    this.configs.clear();
    this.eventListeners = [];
  }

  /**
   * Get factory statistics
   */
  getStats(): {
    total: number;
    byCategory: Record<PlatformCategory, number>;
    connected: number;
    enabled: number;
  } {
    const platforms = Array.from(this.adapters.values());
    
    return {
      total: platforms.length,
      byCategory: {
        live: platforms.filter(p => p.config.category === 'live').length,
        content: platforms.filter(p => p.config.category === 'content').length,
        social: platforms.filter(p => p.config.category === 'social').length,
        lms: platforms.filter(p => p.config.category === 'lms').length,
        communication: platforms.filter(p => p.config.category === 'communication').length,
      },
      connected: platforms.filter(p => p.isAuthenticated()).length,
      enabled: platforms.filter(p => p.config.enabled).length,
    };
  }
}

/**
 * Convenience singleton instance
 */
export const platformFactory = PlatformFactory.getInstance();

/**
 * Hook for React components
 */
export function usePlatformFactory(): PlatformFactory {
  return PlatformFactory.getInstance();
}
