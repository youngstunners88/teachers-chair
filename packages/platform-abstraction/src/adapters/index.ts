/**
 * Platform Adapters
 * 
 * Ready-to-use adapters for various platforms.
 * Use BasePlatformAdapter as a base for custom adapters.
 */

// Base adapter
export { 
  BasePlatformAdapter,
  type BaseAdapterOptions,
} from './base-adapter.js';

// Live streaming adapters
export { 
  ClassInAdapter,
  type ClassInConfig,
} from './classin.adapter.js';

// Mock adapters (for testing)
export {
  MockPlatformAdapter,
  MockLiveAdapter,
  MockContentAdapter,
  MockSocialAdapter,
  type MockAdapterOptions,
} from './mock.adapter.js';
