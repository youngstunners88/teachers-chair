/**
 * Route Definitions
 * 
 * Centralized route configuration for Teacher's Chair.
 * Provides type-safe route definitions with metadata for navigation,
 * breadcrumbs, and access control.
 */

import { UserRole } from '../auth/roles';

// =============================================================================
// ROUTE PARAMETER TYPES
// =============================================================================

export type RouteParams = {
  '/': undefined;
  '/login': undefined;
  '/register': undefined;
  '/onboarding': undefined;
  '/dashboard': undefined;
  '/schedule': undefined;
  '/schedule/[id]': { id: string };
  '/notes': undefined;
  '/notes/[category]': { category: string };
  '/notes/[category]/[id]': { category: string; id: string };
  '/classes': undefined;
  '/classes/[id]': { id: string };
  '/live': undefined;
  '/live/[platform]': { platform: string };
  '/content': undefined;
  '/content/[plugin]': { plugin: string };
  '/avatar': undefined;
  '/avatar/chat': undefined;
  '/avatar/analytics': undefined;
  '/agents': undefined;
  '/agents/hermes': undefined;
  '/agents/spacebot': undefined;
  '/analytics': undefined;
  '/community': undefined;
  '/community/whatsapp': undefined;
  '/dao': undefined;
  '/settings': undefined;
  '/settings/[section]': { section: string };
  '/offline': undefined;
};

// =============================================================================
// ROUTE CONFIGURATION
// =============================================================================

export interface RouteConfig {
  path: string;
  label: string;
  icon?: string;
  description?: string;
  parent?: string;
  roles?: UserRole[];
  requiresAuth: boolean;
  isVisible: boolean;
  badge?: string | (() => string | undefined);
  keywords?: string[]; // For voice navigation
}

// =============================================================================
// ROUTE DEFINITIONS
// =============================================================================

export const ROUTES = {
  // Marketing/Public
  home: {
    path: '/',
    label: 'Home',
    requiresAuth: false,
    isVisible: true,
  },
  
  // Auth
  login: {
    path: '/login',
    label: 'Login',
    requiresAuth: false,
    isVisible: false,
    keywords: ['login', 'sign in', 'authenticate'],
  },
  register: {
    path: '/register',
    label: 'Register',
    requiresAuth: false,
    isVisible: false,
    keywords: ['register', 'sign up', 'create account'],
  },
  onboarding: {
    path: '/onboarding',
    label: 'Onboarding',
    requiresAuth: true,
    isVisible: false,
  },
  
  // Main Dashboard
  dashboard: {
    path: '/dashboard',
    label: 'Dashboard',
    icon: 'HomeIcon',
    description: 'Overview and quick actions',
    requiresAuth: true,
    isVisible: true,
    keywords: ['dashboard', 'home', 'main', 'overview'],
  },
  
  // Schedule
  schedule: {
    path: '/schedule',
    label: 'Schedule',
    icon: 'CalendarIcon',
    description: 'Manage your classes and calendar',
    requiresAuth: true,
    isVisible: true,
    keywords: ['schedule', 'calendar', 'classes', 'timetable', 'appointments'],
  },
  scheduleDetail: {
    path: '/schedule/[id]',
    label: 'Class Details',
    parent: '/schedule',
    requiresAuth: true,
    isVisible: false,
  },
  
  // Notes
  notes: {
    path: '/notes',
    label: 'Notes',
    icon: 'DocumentTextIcon',
    description: 'Your teaching notes and materials',
    requiresAuth: true,
    isVisible: true,
    keywords: ['notes', 'documents', 'files', 'materials'],
  },
  notesCategory: {
    path: '/notes/[category]',
    label: 'Category',
    parent: '/notes',
    requiresAuth: true,
    isVisible: false,
  },
  notesDetail: {
    path: '/notes/[category]/[id]',
    label: 'Note',
    parent: '/notes/[category]',
    requiresAuth: true,
    isVisible: false,
  },
  
  // Classes/Students
  classes: {
    path: '/classes',
    label: 'Students',
    icon: 'UserGroupIcon',
    description: 'Manage your students and classes',
    requiresAuth: true,
    isVisible: true,
    keywords: ['students', 'classes', 'learners', 'pupils', 'classroom'],
  },
  classDetail: {
    path: '/classes/[id]',
    label: 'Class',
    parent: '/classes',
    requiresAuth: true,
    isVisible: false,
  },
  
  // Live Streaming
  live: {
    path: '/live',
    label: 'Live',
    icon: 'VideoCameraIcon',
    description: 'Start or join live classes',
    requiresAuth: true,
    isVisible: true,
    badge: 'New',
    keywords: ['live', 'stream', 'video', 'class', 'teaching', 'broadcast'],
  },
  livePlatform: {
    path: '/live/[platform]',
    label: 'Live Session',
    parent: '/live',
    requiresAuth: true,
    isVisible: false,
  },
  
  // Content Studio
  content: {
    path: '/content',
    label: 'Content',
    icon: 'FolderIcon',
    description: 'Educational content and resources',
    requiresAuth: true,
    isVisible: true,
    keywords: ['content', 'resources', 'materials', 'worksheets', 'documents'],
  },
  contentPlugin: {
    path: '/content/[plugin]',
    label: 'Plugin',
    parent: '/content',
    requiresAuth: true,
    isVisible: false,
  },
  
  // AI Avatar
  avatar: {
    path: '/avatar',
    label: 'AI Avatar',
    icon: 'SparklesIcon',
    description: 'Create and manage your AI avatar',
    requiresAuth: true,
    isVisible: true,
    badge: 'Beta',
    keywords: ['avatar', 'ai', 'virtual teacher', 'digital twin', 'character'],
  },
  avatarChat: {
    path: '/avatar/chat',
    label: 'Avatar Chat',
    parent: '/avatar',
    requiresAuth: true,
    isVisible: true,
  },
  avatarAnalytics: {
    path: '/avatar/analytics',
    label: 'Avatar Analytics',
    parent: '/avatar',
    requiresAuth: true,
    isVisible: true,
  },
  
  // AI Agents
  agents: {
    path: '/agents',
    label: 'AI Agents',
    icon: 'CpuChipIcon',
    description: 'AI teaching assistants',
    requiresAuth: true,
    isVisible: true,
    keywords: ['agents', 'ai', 'bots', 'assistant', 'hermes', 'spacebot'],
  },
  agentsHermes: {
    path: '/agents/hermes',
    label: 'Hermes',
    parent: '/agents',
    requiresAuth: true,
    isVisible: true,
    description: 'AI assistant for research and questions',
  },
  agentsSpacebot: {
    path: '/agents/spacebot',
    label: 'SpaceBot',
    parent: '/agents',
    requiresAuth: true,
    isVisible: true,
    description: 'AI assistant for content creation',
  },
  
  // Analytics
  analytics: {
    path: '/analytics',
    label: 'Analytics',
    icon: 'ChartBarIcon',
    description: 'View your teaching analytics',
    requiresAuth: true,
    isVisible: true,
    keywords: ['analytics', 'stats', 'reports', 'performance', 'metrics'],
  },
  
  // Community
  community: {
    path: '/community',
    label: 'Community',
    icon: 'UsersIcon',
    description: 'Connect with parents and other teachers',
    requiresAuth: true,
    isVisible: true,
    keywords: ['community', 'parents', 'whatsapp', 'groups', 'communication'],
  },
  communityWhatsapp: {
    path: '/community/whatsapp',
    label: 'WhatsApp',
    parent: '/community',
    requiresAuth: true,
    isVisible: true,
  },
  
  // DAO/Governance
  dao: {
    path: '/dao',
    label: 'Governance',
    icon: 'ScaleIcon',
    description: 'Participate in platform governance',
    requiresAuth: true,
    isVisible: true,
    roles: [UserRole.TEACHER, UserRole.ADMIN],
    keywords: ['dao', 'governance', 'voting', 'proposals', 'community'],
  },
  
  // Settings
  settings: {
    path: '/settings',
    label: 'Settings',
    icon: 'Cog6ToothIcon',
    description: 'Manage your account and preferences',
    requiresAuth: true,
    isVisible: true,
    keywords: ['settings', 'preferences', 'profile', 'account', 'config'],
  },
  settingsSection: {
    path: '/settings/[section]',
    label: 'Settings',
    parent: '/settings',
    requiresAuth: true,
    isVisible: false,
  },
  
  // Offline
  offline: {
    path: '/offline',
    label: 'Offline',
    description: 'Offline mode indicator',
    requiresAuth: true,
    isVisible: false,
  },
} as const satisfies Record<string, RouteConfig>;

// =============================================================================
// ROUTE GROUPS
// =============================================================================

export const ROUTE_GROUPS = {
  marketing: ['/'],
  auth: ['/login', '/register', '/onboarding'],
  dashboard: [
    '/dashboard',
    '/schedule',
    '/schedule/[id]',
    '/notes',
    '/notes/[category]',
    '/notes/[category]/[id]',
    '/classes',
    '/classes/[id]',
  ],
  live: ['/live', '/live/[platform]'],
  content: ['/content', '/content/[plugin]'],
  avatar: ['/avatar', '/avatar/chat', '/avatar/analytics'],
  agents: ['/agents', '/agents/hermes', '/agents/spacebot'],
  community: ['/community', '/community/whatsapp'],
  settings: ['/settings', '/settings/[section]'],
} as const;

// =============================================================================
// NAVIGATION STRUCTURE
// =============================================================================

export interface NavSection {
  title: string;
  items: (keyof typeof ROUTES)[];
}

export const NAVIGATION_STRUCTURE: NavSection[] = [
  {
    title: 'Main',
    items: ['dashboard', 'schedule', 'classes', 'notes'],
  },
  {
    title: 'Teaching',
    items: ['live', 'content', 'avatar'],
  },
  {
    title: 'AI Assistants',
    items: ['agents', 'agentsHermes', 'agentsSpacebot'],
  },
  {
    title: 'Insights',
    items: ['analytics', 'community'],
  },
  {
    title: 'System',
    items: ['dao', 'settings'],
  },
];

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Get route config by path
 */
export function getRouteByPath(path: string): RouteConfig | undefined {
  return Object.values(ROUTES).find(
    (route) => route.path === path || matchDynamicRoute(route.path, path)
  );
}

/**
 * Check if a path matches a dynamic route pattern
 */
function matchDynamicRoute(pattern: string, path: string): boolean {
  const regexPattern = pattern
    .replace(/\[\w+\]/g, '([^/]+)')
    .replace(/\//g, '\\/');
  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(path);
}

/**
 * Build a route URL with parameters
 */
export function buildRoute<T extends keyof RouteParams>(
  path: T,
  params?: RouteParams[T]
): string {
  if (!params) return path;
  
  let url = path;
  for (const [key, value] of Object.entries(params)) {
    url = url.replace(`[${key}]`, encodeURIComponent(String(value)));
  }
  return url;
}

/**
 * Extract parameters from a route URL
 */
export function parseRouteParams<T extends keyof RouteParams>(
  path: T,
  url: string
): RouteParams[T] | null {
  const pattern = path.replace(/\[\w+\]/g, '([^/]+)');
  const regex = new RegExp(`^${pattern}$`);
  const match = url.match(regex);
  
  if (!match) return null;
  
  const paramNames = path.match(/\[(\w+)\]/g)?.map(p => p.slice(1, -1)) || [];
  const params: Record<string, string> = {};
  
  paramNames.forEach((name, index) => {
    params[name] = decodeURIComponent(match[index + 1]);
  });
  
  return params as RouteParams[T];
}

/**
 * Check if a route is active based on current pathname
 */
export function isRouteActive(routePath: string, pathname: string): boolean {
  // Exact match
  if (routePath === pathname) return true;
  
  // Check if pathname starts with route path (for parent routes)
  if (pathname.startsWith(`${routePath}/`)) return true;
  
  // Handle dynamic routes
  if (routePath.includes('[')) {
    return matchDynamicRoute(routePath, pathname);
  }
  
  return false;
}

/**
 * Get visible routes for navigation
 */
export function getVisibleRoutes(): RouteConfig[] {
  return Object.values(ROUTES).filter((route) => route.isVisible);
}

/**
 * Get routes by keywords (for voice navigation)
 */
export function getRoutesByKeywords(keywords: string[]): RouteConfig[] {
  const normalizedKeywords = keywords.map((k) => k.toLowerCase());
  
  return Object.values(ROUTES).filter((route) => {
    if (!route.keywords) return false;
    return normalizedKeywords.some((keyword) =>
      route.keywords!.some((routeKeyword) =>
        routeKeyword.includes(keyword) || keyword.includes(routeKeyword)
      )
    );
  });
}

/**
 * Get breadcrumb path for a route
 */
export function getBreadcrumbPath(path: string): RouteConfig[] {
  const breadcrumbs: RouteConfig[] = [];
  let currentPath = path;
  
  // Find matching route config
  const route = getRouteByPath(currentPath);
  if (!route) return breadcrumbs;
  
  // Add current route
  breadcrumbs.unshift(route);
  
  // Walk up parent chain
  let parentPath = route.parent;
  while (parentPath) {
    const parent = getRouteByPath(parentPath);
    if (parent) {
      breadcrumbs.unshift(parent);
      parentPath = parent.parent;
    } else {
      break;
    }
  }
  
  return breadcrumbs;
}

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = (typeof ROUTES)[RouteKey]['path'];
