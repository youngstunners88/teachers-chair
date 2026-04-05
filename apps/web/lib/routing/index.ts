/**
 * Routing Module
 * 
 * Type-safe routing system for Teacher's Chair with:
 * - Route definitions and metadata
 * - Navigation hooks
 * - Breadcrumb generation
 * - Voice navigation support
 * - Deep linking
 * 
 * @example
 * import { ROUTES, useNavigation, TypedLink } from '@/lib/routing';
 * 
 * // Navigate programmatically
 * const { navigate } = useNavigation();
 * navigate('/avatar', { id: '123' });
 * 
 * // Type-safe link
 * <TypedLink route="/avatar" params={{ id: '123' }}>Avatar</TypedLink>
 */

// =============================================================================
// ROUTE DEFINITIONS
// =============================================================================
export {
  // Main exports
  ROUTES,
  ROUTE_GROUPS,
  NAVIGATION_STRUCTURE,
  
  // Type-safe helpers
  buildRoute,
  parseRouteParams,
  isRouteActive,
  getRouteByPath,
  getBreadcrumbPath,
  getVisibleRoutes,
  getRoutesByKeywords,
  
  // Types
  type RouteParams,
  type RouteConfig,
  type RouteKey,
  type RoutePath,
} from './routes';

// =============================================================================
// HOOKS
// =============================================================================
export {
  useNavigation,
  useRouteMetadata,
  useCurrentRoute,
  useBreadcrumbs,
  useActiveRoute,
  useVoiceNavigation,
  useRoutePreloading,
  useDeepLinking,
  useQueryParams,
} from './hooks';

// =============================================================================
// COMPONENTS
// =============================================================================
export {
  TypedLink,
  Breadcrumbs,
  NavItem,
  RouteRenderer,
  Redirect,
  RouteGuard,
  NavigationSection,
  BackButton,
} from './components';

// =============================================================================
// CONSTANTS
// =============================================================================

/**
 * Route path constants for type-safe usage
 */
export const ROUTE_PATHS = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ONBOARDING: '/onboarding',
  DASHBOARD: '/dashboard',
  SCHEDULE: '/schedule',
  NOTES: '/notes',
  CLASSES: '/classes',
  LIVE: '/live',
  CONTENT: '/content',
  AVATAR: '/avatar',
  AVATAR_CHAT: '/avatar/chat',
  AVATAR_ANALYTICS: '/avatar/analytics',
  AGENTS: '/agents',
  AGENTS_HERMES: '/agents/hermes',
  AGENTS_SPACEBOT: '/agents/spacebot',
  ANALYTICS: '/analytics',
  COMMUNITY: '/community',
  COMMUNITY_WHATSAPP: '/community/whatsapp',
  DAO: '/dao',
  SETTINGS: '/settings',
  OFFLINE: '/offline',
} as const;

/**
 * Common query parameter keys
 */
export const QUERY_PARAMS = {
  TAB: 'tab',
  FILTER: 'filter',
  SORT: 'sort',
  SEARCH: 'search',
  PAGE: 'page',
  LIMIT: 'limit',
  REF: 'ref',
  REDIRECT: 'redirect',
} as const;

/**
 * Voice navigation keywords
 */
export const VOICE_KEYWORDS = {
  dashboard: ['dashboard', 'home', 'main page', 'overview'],
  schedule: ['schedule', 'calendar', 'classes', 'timetable'],
  notes: ['notes', 'documents', 'my notes'],
  live: ['live', 'go live', 'start class', 'stream'],
  content: ['content', 'resources', 'materials'],
  avatar: ['avatar', 'ai avatar', 'virtual teacher'],
  agents: ['agents', 'ai', 'bots', 'hermes', 'spacebot'],
  analytics: ['analytics', 'stats', 'reports', 'performance'],
  settings: ['settings', 'preferences', 'profile'],
} as const;

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Check if a URL is an internal route
 */
export function isInternalRoute(url: string): boolean {
  return url.startsWith('/') && !url.startsWith('//');
}

/**
 * Check if a URL is external
 */
export function isExternalUrl(url: string): boolean {
  return url.startsWith('http://') || 
         url.startsWith('https://') || 
         url.startsWith('//');
}

/**
 * Get the base path without query parameters
 */
export function getBasePath(url: string): string {
  return url.split('?')[0];
}

/**
 * Parse URL search params into an object
 */
export function parseSearchParams(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const result: Record<string, string> = {};
  
  params.forEach((value, key) => {
    result[key] = value;
  });
  
  return result;
}

/**
 * Build URL with query parameters
 */
export function buildUrl(
  basePath: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  if (!params || Object.keys(params).length === 0) {
    return basePath;
  }
  
  const searchParams = new URLSearchParams();
  
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      searchParams.set(key, String(value));
    }
  }
  
  const queryString = searchParams.toString();
  return queryString ? `${basePath}?${queryString}` : basePath;
}

/**
 * Normalize a path for comparison
 */
export function normalizePath(path: string): string {
  // Remove trailing slash except for root
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

// =============================================================================
// MIDDLEWARE HELPERS
// =============================================================================

import { NextRequest, NextResponse } from 'next/server';

/**
 * Check if request is for a protected route
 */
export function isProtectedRoute(pathname: string): boolean {
  const protectedPrefixes = [
    '/dashboard',
    '/schedule',
    '/notes',
    '/classes',
    '/live',
    '/content',
    '/avatar',
    '/agents',
    '/analytics',
    '/community',
    '/dao',
    '/settings',
  ];
  
  return protectedPrefixes.some(prefix => 
    pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Check if request is for an auth route
 */
export function isAuthRoute(pathname: string): boolean {
  const authRoutes = ['/login', '/register', '/onboarding'];
  return authRoutes.includes(pathname);
}

/**
 * Create middleware response for auth redirect
 */
export function createAuthRedirect(
  request: NextRequest,
  redirectTo: string = '/login'
): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = redirectTo;
  url.searchParams.set('redirect', request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

/**
 * Create middleware response for dashboard redirect
 */
export function createDashboardRedirect(request: NextRequest): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = '/dashboard';
  return NextResponse.redirect(url);
}

// =============================================================================
// COMMERCE ROUTES
// =============================================================================
export {
  COMMERCE_CLIENT_ROUTES,
  COMMERCE_TEACHER_ROUTES,
  COMMERCE_NAVIGATION,
  buildMenuUrl,
  buildOrderUrl,
  buildTrackingUrl,
  parseOrderUrl,
  canAccessOrder,
  isTeacherOwner,
} from './commerce-routes';

// =============================================================================
// RE-EXPORT NEXT/NAVIGATION
// =============================================================================

export { usePathname, useRouter, useSearchParams } from 'next/navigation';
export { default as Link } from 'next/link';
