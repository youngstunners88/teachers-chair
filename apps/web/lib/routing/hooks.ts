/**
 * Routing Hooks
 * 
 * React hooks for navigation, route metadata, and breadcrumbs.
 * Wraps Next.js navigation with app-specific functionality.
 */

'use client';

import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ROUTES,
  type RouteKey,
  type RouteParams,
  type RouteConfig,
  buildRoute,
  isRouteActive,
  getBreadcrumbPath,
  getRouteByPath,
  getRoutesByKeywords,
} from './routes';

// =============================================================================
// CORE NAVIGATION HOOK
// =============================================================================

export interface NavigationResult {
  success: boolean;
  error?: string;
}

export function useNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /**
   * Navigate to a route with type-safe parameters
   */
  const navigate = useCallback(<T extends keyof RouteParams>(
    route: T,
    params?: RouteParams[T],
    options?: { 
      replace?: boolean;
      scroll?: boolean;
      shallow?: boolean;
    }
  ): void => {
    const url = buildRoute(route, params);
    
    if (options?.replace) {
      router.replace(url, { scroll: options?.scroll });
    } else {
      router.push(url, { scroll: options?.scroll });
    }
  }, [router]);

  /**
   * Navigate back
   */
  const goBack = useCallback((): void => {
    router.back();
  }, [router]);

  /**
   * Navigate to a specific URL
   */
  const goTo = useCallback((url: string, options?: { replace?: boolean }): void => {
    if (options?.replace) {
      router.replace(url);
    } else {
      router.push(url);
    }
  }, [router]);

  /**
   * Refresh current route
   */
  const refresh = useCallback((): void => {
    router.refresh();
  }, [router]);

  /**
   * Prefetch a route for faster navigation
   */
  const prefetch = useCallback(<T extends keyof RouteParams>(
    route: T,
    params?: RouteParams[T]
  ): void => {
    const url = buildRoute(route, params);
    router.prefetch(url);
  }, [router]);

  return {
    navigate,
    goBack,
    goTo,
    refresh,
    prefetch,
    pathname,
    searchParams,
  };
}

// =============================================================================
// ROUTE METADATA HOOK
// =============================================================================

export interface RouteMetadata {
  config: RouteConfig | null;
  isActive: boolean;
  params: Record<string, string> | null;
  breadcrumbs: RouteConfig[];
}

export function useRouteMetadata(routePath?: string): RouteMetadata {
  const pathname = usePathname();
  const targetPath = routePath || pathname;

  return useMemo(() => {
    const config = getRouteByPath(targetPath);
    const isActive = config ? isRouteActive(config.path, pathname) : false;
    const breadcrumbs = getBreadcrumbPath(targetPath);

    // Extract params if this is a dynamic route
    let params: Record<string, string> | null = null;
    if (config?.path.includes('[')) {
      const pattern = config.path.replace(/\[(\w+)\]/g, '([^/]+)');
      const regex = new RegExp(`^${pattern}$`);
      const match = targetPath.match(regex);
      
      if (match) {
        const paramNames = config.path.match(/\[(\w+)\]/g)?.map(p => p.slice(1, -1)) || [];
        params = {};
        paramNames.forEach((name, index) => {
          params![name] = decodeURIComponent(match[index + 1]);
        });
      }
    }

    return {
      config,
      isActive,
      params,
      breadcrumbs,
    };
  }, [targetPath, pathname]);
}

// =============================================================================
// CURRENT ROUTE HOOK
// =============================================================================

export function useCurrentRoute() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return useMemo(() => {
    const config = getRouteByPath(pathname);
    const breadcrumbs = getBreadcrumbPath(pathname);

    // Extract query params
    const query: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      query[key] = value;
    });

    return {
      pathname,
      config,
      breadcrumbs,
      query,
      isPublic: !config?.requiresAuth,
    };
  }, [pathname, searchParams]);
}

// =============================================================================
// BREADCRUMB HOOK
// =============================================================================

export interface BreadcrumbItem {
  label: string;
  href: string;
  isActive: boolean;
}

export function useBreadcrumbs(): BreadcrumbItem[] {
  const pathname = usePathname();

  return useMemo(() => {
    const routeConfigs = getBreadcrumbPath(pathname);
    
    return routeConfigs.map((config, index) => ({
      label: config.label,
      href: config.path,
      isActive: index === routeConfigs.length - 1,
    }));
  }, [pathname]);
}

// =============================================================================
// ACTIVE ROUTE HOOK
// =============================================================================

export function useActiveRoute(routePath: string): boolean {
  const pathname = usePathname();
  
  return useMemo(() => {
    return isRouteActive(routePath, pathname);
  }, [routePath, pathname]);
}

// =============================================================================
// VOICE NAVIGATION HOOK
// =============================================================================

export interface VoiceNavigationMatch {
  route: RouteConfig;
  confidence: number;
}

export function useVoiceNavigation() {
  const { navigate } = useNavigation();

  /**
   * Find best matching route for voice input
   */
  const findRouteByVoice = useCallback((transcript: string): VoiceNavigationMatch | null => {
    const normalizedTranscript = transcript.toLowerCase().trim();
    const words = normalizedTranscript.split(/\s+/);
    
    // Get all routes with keywords
    const matchingRoutes = getRoutesByKeywords(words);
    
    if (matchingRoutes.length === 0) return null;
    
    // Calculate confidence score for each match
    const scoredMatches = matchingRoutes.map((route) => {
      let score = 0;
      const keywords = route.keywords || [];
      
      // Check for exact matches
      for (const keyword of keywords) {
        if (normalizedTranscript.includes(keyword)) {
          score += keyword.length / normalizedTranscript.length;
        }
      }
      
      // Check for word matches
      for (const word of words) {
        if (keywords.some(k => k.includes(word) || word.includes(k))) {
          score += 0.5;
        }
      }
      
      return { route, confidence: Math.min(score, 1) };
    });
    
    // Sort by confidence and return best match
    scoredMatches.sort((a, b) => b.confidence - a.confidence);
    
    const bestMatch = scoredMatches[0];
    if (bestMatch.confidence < 0.3) return null; // Minimum threshold
    
    return bestMatch;
  }, []);

  /**
   * Navigate using voice command
   */
  const navigateByVoice = useCallback((transcript: string): boolean => {
    const match = findRouteByVoice(transcript);
    
    if (match) {
      navigate(match.route.path as keyof RouteParams);
      return true;
    }
    
    return false;
  }, [findRouteByVoice, navigate]);

  return {
    findRouteByVoice,
    navigateByVoice,
  };
}

// =============================================================================
// ROUTE PRELOADING HOOK
// =============================================================================

export function useRoutePreloading() {
  const { prefetch } = useNavigation();

  /**
   * Prefetch multiple routes for faster navigation
   */
  const preloadRoutes = useCallback((routes: RouteKey[]): void => {
    // Use requestIdleCallback for non-critical preloading
    const schedule = (typeof window !== 'undefined' && 
      (window as unknown as { requestIdleCallback?: typeof requestAnimationFrame }).requestIdleCallback) ||
      ((cb: () => void) => setTimeout(cb, 100));

    schedule(() => {
      routes.forEach((routeKey) => {
        const route = ROUTES[routeKey];
        if (route && !route.path.includes('[')) {
          prefetch(route.path as keyof RouteParams);
        }
      });
    });
  }, [prefetch]);

  /**
   * Preload likely next routes based on current route
   */
  const preloadLikelyRoutes = useCallback((currentRoute: string): void => {
    const likelyRoutes: Record<string, RouteKey[]> = {
      '/dashboard': ['schedule', 'notes', 'classes'],
      '/schedule': ['classes', 'live'],
      '/classes': ['schedule', 'live'],
      '/live': ['schedule', 'classes'],
      '/content': ['notes', 'avatar'],
      '/avatar': ['avatarChat', 'avatarAnalytics'],
      '/agents': ['agentsHermes', 'agentsSpacebot'],
    };

    const routesToPreload = likelyRoutes[currentRoute];
    if (routesToPreload) {
      preloadRoutes(routesToPreload);
    }
  }, [preloadRoutes]);

  return {
    preloadRoutes,
    preloadLikelyRoutes,
  };
}

// =============================================================================
// DEEP LINKING HOOK
// =============================================================================

export interface DeepLinkParams {
  route: string;
  params?: Record<string, string>;
  query?: Record<string, string>;
}

export function useDeepLinking() {
  const { navigate, goTo } = useNavigation();

  /**
   * Generate a deep link URL
   */
  const generateDeepLink = useCallback((params: DeepLinkParams): string => {
    const { route, params: routeParams, query } = params;
    
    let url = route;
    
    // Replace route params
    if (routeParams) {
      for (const [key, value] of Object.entries(routeParams)) {
        url = url.replace(`[${key}]`, encodeURIComponent(value));
      }
    }
    
    // Add query params
    if (query && Object.keys(query).length > 0) {
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(query)) {
        searchParams.set(key, value);
      }
      url += `?${searchParams.toString()}`;
    }
    
    // Generate full deep link
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    return `${baseUrl}${url}`;
  }, []);

  /**
   * Parse a deep link URL
   */
  const parseDeepLink = useCallback((url: string): DeepLinkParams | null => {
    try {
      const parsed = new URL(url);
      const pathname = parsed.pathname;
      
      // Parse query params
      const query: Record<string, string> = {};
      parsed.searchParams.forEach((value, key) => {
        query[key] = value;
      });
      
      return {
        route: pathname,
        query: Object.keys(query).length > 0 ? query : undefined,
      };
    } catch {
      return null;
    }
  }, []);

  /**
   * Handle deep link navigation
   */
  const handleDeepLink = useCallback((url: string): boolean => {
    const deepLink = parseDeepLink(url);
    
    if (deepLink) {
      goTo(deepLink.route);
      return true;
    }
    
    return false;
  }, [parseDeepLink, goTo]);

  return {
    generateDeepLink,
    parseDeepLink,
    handleDeepLink,
  };
}

// =============================================================================
// QUERY PARAMS HOOK
// =============================================================================

export function useQueryParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  /**
   * Get a query param value
   */
  const getParam = useCallback((key: string): string | null => {
    return searchParams.get(key);
  }, [searchParams]);

  /**
   * Set a query param (updates URL without navigation)
   */
  const setParam = useCallback((key: string, value: string | null): void => {
    const params = new URLSearchParams(searchParams);
    
    if (value === null) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchParams, router, pathname]);

  /**
   * Set multiple query params
   */
  const setParams = useCallback((updates: Record<string, string | null>): void => {
    const params = new URLSearchParams(searchParams);
    
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchParams, router, pathname]);

  /**
   * Get all query params as object
   */
  const getAllParams = useCallback((): Record<string, string> => {
    const params: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      params[key] = value;
    });
    return params;
  }, [searchParams]);

  return {
    getParam,
    setParam,
    setParams,
    getAllParams,
  };
}
