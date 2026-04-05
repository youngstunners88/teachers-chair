/**
 * Lazy Loading Configuration
 * 
 * Dynamic imports for heavy features and components.
 * Use these instead of static imports to reduce initial bundle size.
 * 
 * @example
 * import { LazyAvatarCustomizer } from '@/lib/lazy-features';
 * 
 * function MyPage() {
 *   return <LazyAvatarCustomizer userId={userId} />;
 * }
 */

import dynamic from 'next/dynamic';
import type { ComponentProps, ComponentType } from 'react';

// =============================================================================
// LOADING COMPONENTS
// =============================================================================

const FeatureSkeleton = ({ height = 400 }: { height?: number }) => (
  <div
    className="animate-pulse bg-gray-200 rounded-lg"
    style={{ height }}
    role="status"
    aria-label="Loading feature..."
  >
    <span className="sr-only">Loading...</span>
  </div>
);

const FullPageLoader = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
  </div>
);

// =============================================================================
// LAZY FEATURE COMPONENTS
// =============================================================================

/**
 * Avatar Customizer - Heavy 3D component
 * Bundle size: ~150KB (Three.js, React Three Fiber)
 */
export const LazyAvatarCustomizer = dynamic(
  () => import('@/components/features/avatar/customization/AdvancedCustomizer'),
  {
    loading: () => <FeatureSkeleton height={600} />,
    ssr: false, // Client-side only (requires WebGL)
  }
);

/**
 * Talking Head Video Component - AI video generation
 * Bundle size: ~100KB (Media processing)
 */
export const LazyTalkingHead = dynamic(
  () => import('@/components/features/avatar/talking-head/TalkingHead'),
  {
    loading: () => <FeatureSkeleton height={500} />,
    ssr: false,
  }
);

/**
 * MuseTalk Video Generator - AI lip-sync
 * Bundle size: ~80KB
 */
export const LazyMuseTalkVideo = dynamic(
  () => import('@/components/features/avatar/video/MuseTalkVideo'),
  {
    loading: () => <FeatureSkeleton height={450} />,
    ssr: false,
  }
);

/**
 * Avatar Chat - AI avatar conversation
 * Bundle size: ~60KB
 */
export const LazyAvatarChat = dynamic(
  () => import('@/components/features/avatar/chat/AvatarChat'),
  {
    loading: () => <FeatureSkeleton height={500} />,
    ssr: false,
  }
);

/**
 * Analytics Dashboard - Charts and visualizations
 * Bundle size: ~120KB (Chart libraries)
 */
export const LazyAnalyticsDashboard = dynamic(
  () => import('@/components/features/analytics/AvatarAnalyticsDashboard'),
  {
    loading: () => <FeatureSkeleton height={700} />,
    ssr: true,
  }
);

/**
 * Hermes Chat - AI Agent
 * Bundle size: ~90KB (Markdown, syntax highlighting)
 */
export const LazyHermesChat = dynamic(
  () => import('@/components/agents/HermesChat'),
  {
    loading: () => <FeatureSkeleton height={600} />,
    ssr: false,
  }
);

/**
 * SpaceBot Builder - Project builder
 * Bundle size: ~70KB
 */
export const LazySpaceBotBuilder = dynamic(
  () => import('@/components/agents/SpaceBotBuilder'),
  {
    loading: () => <FeatureSkeleton height={550} />,
    ssr: false,
  }
);

/**
 * Note Editor - Rich text editor
 * Bundle size: ~100KB (Editor library)
 */
export const LazyNoteEditor = dynamic(
  () => import('@/components/notes/NoteEditor'),
  {
    loading: () => <FeatureSkeleton height={500} />,
    ssr: false,
  }
);

// =============================================================================
// LAZY HOOKS
// =============================================================================

/**
 * Lazy load avatar store (for code splitting)
 * Use when avatar feature is not always needed
 */
export async function loadAvatarStore() {
  const { useAvatarStore } = await import('@/lib/features/avatar/store');
  return useAvatarStore;
}

/**
 * Lazy load analytics store
 */
export async function loadAnalyticsStore() {
  const { useAnalyticsStore } = await import('@/lib/features/analytics/store');
  return useAnalyticsStore;
}

// =============================================================================
// LAZY API CLIENTS
// =============================================================================

/**
 * Lazy load Avaturn API client
 * Only loads when avatar generation is needed
 */
export async function loadAvaturnAPI() {
  const { avaturnAPI } = await import('@/lib/features/avatar/api/avaturn');
  return avaturnAPI;
}

/**
 * Lazy load MuseTalk API client
 */
export async function loadMuseTalkAPI() {
  const { musetalkAPI } = await import('@/lib/features/avatar/api/musetalk');
  return musetalkAPI;
}

// =============================================================================
// LAZY ICP CLIENTS
// =============================================================================

/**
 * Lazy load Hermes agent client
 */
export async function loadHermesClient() {
  const { hermesClient } = await import('@/lib/agents/hermes-client');
  return hermesClient;
}

/**
 * Lazy load SpaceBot client
 */
export async function loadSpacebotClient() {
  const { spacebotClient } = await import('@/lib/agents/spacebot-client');
  return spacebotClient;
}

// =============================================================================
// PREFETCH STRATEGIES
// =============================================================================

/**
 * Prefetch avatar components when idle
 * Call this after initial page load
 */
export function prefetchAvatarFeatures(): void {
  if (typeof window === 'undefined') return;

  // Use requestIdleCallback for non-critical prefetching
  const schedule = (window as unknown as { requestIdleCallback?: typeof requestAnimationFrame }).requestIdleCallback ||
    ((cb: () => void) => setTimeout(cb, 2000));

  schedule(() => {
    // Prefetch but don't execute
    import('@/components/features/avatar/customization/AdvancedCustomizer');
    import('@/lib/features/avatar/store');
  });
}

/**
 * Prefetch analytics components
 */
export function prefetchAnalyticsFeatures(): void {
  if (typeof window === 'undefined') return;

  const schedule = (window as unknown as { requestIdleCallback?: typeof requestAnimationFrame }).requestIdleCallback ||
    ((cb: () => void) => setTimeout(cb, 3000));

  schedule(() => {
    import('@/components/features/analytics/AvatarAnalyticsDashboard');
  });
}

// =============================================================================
// BUNDLE SIZE TRACKING
// =============================================================================

interface BundleSize {
  feature: string;
  size: string;
  lazy: boolean;
}

export const BUNDLE_SIZES: BundleSize[] = [
  { feature: 'Avatar Customizer', size: '~150KB', lazy: true },
  { feature: 'Talking Head', size: '~100KB', lazy: true },
  { feature: 'MuseTalk Video', size: '~80KB', lazy: true },
  { feature: 'Avatar Chat', size: '~60KB', lazy: true },
  { feature: 'Analytics Dashboard', size: '~120KB', lazy: true },
  { feature: 'Hermes Chat', size: '~90KB', lazy: true },
  { feature: 'SpaceBot Builder', size: '~70KB', lazy: true },
  { feature: 'Note Editor', size: '~100KB', lazy: true },
];

/**
 * Get bundle size report
 */
export function getBundleReport(): { total: string; lazyTotal: string; eagerTotal: string } {
  // This would integrate with bundle analyzer
  // For now, return estimates based on BUNDLE_SIZES
  return {
    total: '~770KB (lazy) + core',
    lazyTotal: '~770KB',
    eagerTotal: '~Core only (~200KB)',
  };
}
