/**
 * Routing Components
 * 
 * React components for navigation, breadcrumbs, and route-based rendering.
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { 
  useBreadcrumbs, 
  useActiveRoute, 
  useNavigation,
  type BreadcrumbItem 
} from './hooks';
import { ROUTES, type RouteKey, buildRoute, type RouteParams } from './routes';
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline';

// =============================================================================
// TYPED LINK COMPONENT
// =============================================================================

interface TypedLinkProps<T extends keyof RouteParams> {
  route: T;
  params?: RouteParams[T];
  children: React.ReactNode;
  className?: string;
  activeClassName?: string;
  prefetch?: boolean;
}

export function TypedLink<T extends keyof RouteParams>({
  route,
  params,
  children,
  className,
  activeClassName,
  prefetch = true,
}: TypedLinkProps<T>) {
  const href = buildRoute(route, params);
  const isActive = useActiveRoute(href);

  return (
    <Link
      href={href}
      prefetch={prefetch}
      className={cn(className, isActive && activeClassName)}
    >
      {children}
    </Link>
  );
}

// =============================================================================
// BREADCRUMB COMPONENT
// =============================================================================

interface BreadcrumbsProps {
  className?: string;
  separator?: React.ReactNode;
  showHome?: boolean;
  homeLabel?: string;
  maxItems?: number;
}

export function Breadcrumbs({
  className,
  separator = <ChevronRightIcon className="w-4 h-4 text-slate-400" />,
  showHome = true,
  homeLabel = 'Home',
  maxItems = 4,
}: BreadcrumbsProps) {
  const breadcrumbs = useBreadcrumbs();
  const pathname = usePathname();

  // Don't show breadcrumbs on home/dashboard
  if (pathname === '/dashboard' || pathname === '/') {
    return null;
  }

  // Handle truncation
  let displayItems = breadcrumbs;
  let truncated = false;
  
  if (breadcrumbs.length > maxItems) {
    displayItems = [
      breadcrumbs[0],
      { label: '...', href: '', isActive: false },
      ...breadcrumbs.slice(-(maxItems - 2)),
    ];
    truncated = true;
  }

  return (
    <nav 
      aria-label="Breadcrumb"
      className={cn('flex items-center text-sm', className)}
    >
      <ol className="flex items-center space-x-2">
        {showHome && (
          <li className="flex items-center">
            <Link
              href="/dashboard"
              className="flex items-center text-slate-500 hover:text-slate-700 transition-colors"
            >
              <HomeIcon className="w-4 h-4" />
              <span className="sr-only">{homeLabel}</span>
            </Link>
            <span className="ml-2">{separator}</span>
          </li>
        )}
        
        {displayItems.map((item, index) => {
          const isLast = index === displayItems.length - 1;
          
          return (
            <li key={`${item.href}-${index}`} className="flex items-center">
              {item.href && !item.isActive ? (
                <Link
                  href={item.href}
                  className={cn(
                    'text-slate-500 hover:text-slate-700 transition-colors',
                    truncated && index === 1 && 'pointer-events-none text-slate-400'
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span 
                  className={cn(
                    'font-medium',
                    item.isActive ? 'text-slate-900' : 'text-slate-400'
                  )}
                  aria-current={item.isActive ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
              
              {!isLast && (
                <span className="ml-2">{separator}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// =============================================================================
// NAVIGATION ITEM COMPONENT
// =============================================================================

interface NavItemProps {
  routeKey: RouteKey;
  showIcon?: boolean;
  showBadge?: boolean;
  collapsed?: boolean;
  onClick?: () => void;
}

// Icon mapping (simplified - in real app, import from heroicons)
const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  HomeIcon,
};

export function NavItem({
  routeKey,
  showIcon = true,
  showBadge = true,
  collapsed = false,
  onClick,
}: NavItemProps) {
  const route = ROUTES[routeKey];
  const isActive = useActiveRoute(route.path);
  const { prefetch } = useNavigation();

  if (!route.isVisible) return null;

  const Icon = route.icon ? ICONS[route.icon] : null;
  const badge = typeof route.badge === 'function' ? route.badge() : route.badge;

  return (
    <Link
      href={route.path}
      onMouseEnter={() => prefetch(route.path as keyof RouteParams)}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative',
        isActive
          ? 'bg-primary-500/10 text-primary-600'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
      )}
    >
      {showIcon && Icon && (
        <Icon className={cn(
          'w-5 h-5 flex-shrink-0',
          isActive && 'text-primary-600'
        )} />
      )}
      
      {!collapsed && (
        <span className="font-medium text-sm truncate">
          {route.label}
        </span>
      )}

      {!collapsed && showBadge && badge && (
        <span className="ml-auto px-2 py-0.5 bg-primary-500 text-white text-xs font-medium rounded-full">
          {badge}
        </span>
      )}

      {/* Active indicator */}
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary-500 rounded-r-full" />
      )}

      {/* Tooltip for collapsed state */}
      {collapsed && (
        <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
          {route.label}
          {badge && (
            <span className="ml-2 px-1.5 py-0.5 bg-primary-500 text-white text-[10px] rounded">
              {badge}
            </span>
          )}
        </div>
      )}
    </Link>
  );
}

// =============================================================================
// ROUTE-BASED RENDERER
// =============================================================================

interface RouteRendererProps {
  routes: Partial<Record<RouteKey, React.ComponentType>>;
  fallback?: React.ComponentType;
}

export function RouteRenderer({ routes, fallback: Fallback }: RouteRendererProps) {
  const pathname = usePathname();
  
  // Find matching route
  const matchingRoute = Object.entries(routes).find(([key]) => {
    const route = ROUTES[key as RouteKey];
    return route?.path === pathname || pathname.startsWith(`${route?.path}/`);
  });

  if (matchingRoute) {
    const Component = matchingRoute[1];
    return <Component />;
  }

  if (Fallback) {
    return <Fallback />;
  }

  return null;
}

// =============================================================================
// REDIRECT COMPONENT
// =============================================================================

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface RedirectProps {
  to: string;
  replace?: boolean;
}

export function Redirect({ to, replace = false }: RedirectProps) {
  const router = useRouter();

  useEffect(() => {
    if (replace) {
      router.replace(to);
    } else {
      router.push(to);
    }
  }, [router, to, replace]);

  return (
    <div className="flex items-center justify-center min-h-[200px]">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
    </div>
  );
}

// =============================================================================
// ROUTE GUARD COMPONENT
// =============================================================================

import { ReactNode } from 'react';
import { useCurrentRoute } from './hooks';
import { UserRole, hasPermission } from '../auth/roles';

interface RouteGuardProps {
  children: ReactNode;
  requiredRoles?: UserRole[];
  fallback?: ReactNode;
  requireAuth?: boolean;
}

export function RouteGuard({
  children,
  requiredRoles,
  fallback,
  requireAuth = true,
}: RouteGuardProps) {
  const { config } = useCurrentRoute();

  // Check if route requires auth
  if (requireAuth && config?.requiresAuth) {
    // TODO: Check auth state
    const isAuthenticated = true; // Replace with actual auth check
    
    if (!isAuthenticated) {
      return <>{fallback || <Redirect to="/login" />}</>;
    }
  }

  // Check roles
  if (requiredRoles && requiredRoles.length > 0) {
    // TODO: Check user roles
    const userRole = UserRole.TEACHER; // Replace with actual user role
    
    const hasAccess = requiredRoles.some(role => 
      hasPermission(userRole, 'view', 'route')
    );
    
    if (!hasAccess) {
      return <>{fallback || <Redirect to="/dashboard" />}</>;
    }
  }

  return <>{children}</>;
}

// =============================================================================
// NAVIGATION SECTION COMPONENT
// =============================================================================

import { NAVIGATION_STRUCTURE } from './routes';

interface NavigationSectionProps {
  section: string;
  collapsed?: boolean;
  onItemClick?: () => void;
}

export function NavigationSection({
  section,
  collapsed = false,
  onItemClick,
}: NavigationSectionProps) {
  const navSection = NAVIGATION_STRUCTURE.find(s => s.title === section);
  
  if (!navSection) return null;

  return (
    <div className="space-y-1">
      {!collapsed && (
        <h3 className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          {navSection.title}
        </h3>
      )}
      
      {navSection.items.map((routeKey) => (
        <NavItem
          key={routeKey}
          routeKey={routeKey}
          collapsed={collapsed}
          onClick={onItemClick}
        />
      ))}
    </div>
  );
}

// =============================================================================
// BACK BUTTON COMPONENT
// =============================================================================

import { ArrowLeftIcon } from '@heroicons/react/24/outline';

interface BackButtonProps {
  fallback?: string;
  className?: string;
  label?: string;
}

export function BackButton({
  fallback = '/dashboard',
  className,
  label = 'Back',
}: BackButtonProps) {
  const { goBack, goTo } = useNavigation();

  const handleClick = () => {
    // Try to go back, if can't (no history), go to fallback
    if (typeof window !== 'undefined' && window.history.length > 1) {
      goBack();
    } else {
      goTo(fallback);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        'flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors',
        className
      )}
    >
      <ArrowLeftIcon className="w-4 h-4" />
      {label}
    </button>
  );
}
