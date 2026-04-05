# Routing System

**Type-safe routing for Teacher's Chair with Next.js App Router**

---

## 📋 Overview

The routing system provides:
- Type-safe route definitions with parameters
- Centralized route configuration
- Navigation hooks with programmatic routing
- Breadcrumb generation
- Voice navigation support
- Deep linking capabilities
- Route preloading

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        ROUTING ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Route Definitions (routes.ts)                                           │
│  ├── Type-safe route paths                                               │
│  ├── Route metadata (labels, icons, permissions)                         │
│  ├── Parent-child relationships                                          │
│  └── Keywords for voice navigation                                       │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Navigation Hooks (hooks.ts)                                             │
│  ├── useNavigation()      Programmatic navigation                        │
│  ├── useRouteMetadata()   Current route info                             │
│  ├── useBreadcrumbs()     Breadcrumb generation                          │
│  ├── useVoiceNavigation() Voice command handling                         │
│  └── useDeepLinking()     Deep link generation/parsing                   │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Components (components.tsx)                                             │
│  ├── TypedLink            Type-safe Link component                       │
│  ├── Breadcrumbs          Breadcrumb navigation                          │
│  ├── NavItem              Navigation item with active state              │
│  ├── RouteGuard           Auth/role-based route protection               │
│  └── BackButton           Smart back navigation                          │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Basic Navigation

```typescript
import { useNavigation, ROUTES } from '@/lib/routing';

function MyComponent() {
  const { navigate, goBack } = useNavigation();

  const handleClick = () => {
    // Navigate to a route
    navigate('/avatar');
    
    // Navigate with parameters
    navigate('/notes/[category]/[id]', { 
      category: 'lesson-plans', 
      id: '123' 
    });
    
    // Go back
    goBack();
  };
}
```

### Type-Safe Links

```tsx
import { TypedLink } from '@/lib/routing';

// Simple link
<TypedLink route="/dashboard">Dashboard</TypedLink>

// Link with parameters
<TypedLink 
  route="/notes/[category]/[id]" 
  params={{ category: 'math', id: '456' }}
>
  View Note
</TypedLink>

// Active state styling
<TypedLink 
  route="/schedule"
  className="text-gray-600"
  activeClassName="text-blue-600 font-bold"
>
  Schedule
</TypedLink>
```

### Breadcrumbs

```tsx
import { Breadcrumbs } from '@/lib/routing';

function Page() {
  return (
    <div>
      <Breadcrumbs />
      {/* ... */}
    </div>
  );
}
```

---

## 📁 Route Definitions

### Route Configuration

```typescript
// lib/routing/routes.ts
export const ROUTES = {
  dashboard: {
    path: '/dashboard',
    label: 'Dashboard',
    icon: 'HomeIcon',
    description: 'Overview and quick actions',
    requiresAuth: true,
    isVisible: true,
    keywords: ['dashboard', 'home', 'overview'],
  },
  notes: {
    path: '/notes',
    label: 'Notes',
    icon: 'DocumentTextIcon',
    requiresAuth: true,
    isVisible: true,
  },
  notesDetail: {
    path: '/notes/[category]/[id]',
    label: 'Note',
    parent: '/notes',
    requiresAuth: true,
    isVisible: false,
  },
};
```

### Route Parameters

```typescript
import { RouteParams, buildRoute, parseRouteParams } from '@/lib/routing';

// Build URL with parameters
const url = buildRoute('/notes/[category]/[id]', { 
  category: 'math', 
  id: '123' 
});
// Result: '/notes/math/123'

// Parse parameters from URL
const params = parseRouteParams('/notes/[category]/[id]', '/notes/math/123');
// Result: { category: 'math', id: '123' }
```

---

## 🪝 Hooks

### useNavigation

```typescript
import { useNavigation } from '@/lib/routing';

function Component() {
  const { 
    navigate,      // Navigate to a route
    goBack,        // Go back in history
    goTo,          // Go to arbitrary URL
    refresh,       // Refresh current route
    prefetch,      // Prefetch a route
    pathname,      // Current pathname
    searchParams,  // Current query params
  } = useNavigation();

  // Navigate with options
  navigate('/avatar', undefined, { 
    replace: true,  // Replace current history entry
    scroll: false,  // Don't scroll to top
  });
}
```

### useBreadcrumbs

```typescript
import { useBreadcrumbs } from '@/lib/routing';

function Component() {
  const breadcrumbs = useBreadcrumbs();
  // [
  //   { label: 'Notes', href: '/notes', isActive: false },
  //   { label: 'Math', href: '/notes/math', isActive: false },
  //   { label: 'Algebra', href: '/notes/math/algebra', isActive: true }
  // ]
}
```

### useVoiceNavigation

```typescript
import { useVoiceNavigation } from '@/lib/routing';

function VoiceComponent() {
  const { findRouteByVoice, navigateByVoice } = useVoiceNavigation();

  const handleVoiceCommand = (transcript: string) => {
    // Find matching route
    const match = findRouteByVoice(transcript);
    if (match) {
      console.log(`Matched route: ${match.route.path}`);
      console.log(`Confidence: ${match.confidence}`);
    }

    // Navigate directly
    const success = navigateByVoice('go to dashboard');
    if (success) {
      console.log('Navigated!');
    }
  };
}
```

### useDeepLinking

```typescript
import { useDeepLinking } from '@/lib/routing';

function ShareComponent() {
  const { generateDeepLink, parseDeepLink, handleDeepLink } = useDeepLinking();

  // Generate shareable link
  const shareUrl = generateDeepLink({
    route: '/notes/[category]/[id]',
    params: { category: 'math', id: '123' },
    query: { ref: 'share' },
  });
  // Result: 'https://app.com/notes/math/123?ref=share'

  // Parse incoming link
  const parsed = parseDeepLink('https://app.com/notes/math/123');
  // Result: { route: '/notes/math/123', query: {} }
}
```

### useQueryParams

```typescript
import { useQueryParams } from '@/lib/routing';

function FilterComponent() {
  const { getParam, setParam, setParams, getAllParams } = useQueryParams();

  // Read param
  const filter = getParam('filter');

  // Set param (updates URL without navigation)
  setParam('filter', 'active');

  // Set multiple params
  setParams({ filter: 'active', sort: 'date' });

  // Clear param
  setParam('filter', null);
}
```

---

## 🧩 Components

### Breadcrumbs

```tsx
import { Breadcrumbs } from '@/lib/routing';

// Basic usage
<Breadcrumbs />

// With customization
<Breadcrumbs 
  separator=">"
  showHome={true}
  homeLabel="Dashboard"
  maxItems={4}
  className="text-sm"
/>
```

### RouteGuard

```tsx
import { RouteGuard } from '@/lib/routing';
import { UserRole } from '@/lib';

// Basic auth guard
<RouteGuard requireAuth>
  <ProtectedContent />
</RouteGuard>

// Role-based guard
<RouteGuard requiredRoles={[UserRole.TEACHER, UserRole.ADMIN]}>
  <AdminContent />
</RouteGuard>

// With fallback
<RouteGuard 
  requireAuth
  fallback={<LoginPrompt />}
>
  <ProtectedContent />
</RouteGuard>
```

### BackButton

```tsx
import { BackButton } from '@/lib/routing';

// Smart back (uses history if available, fallback otherwise)
<BackButton />

// With custom fallback
<BackButton fallback="/dashboard" label="Return to Dashboard" />
```

### Redirect

```tsx
import { Redirect } from '@/lib/routing';

// Client-side redirect
function MyComponent() {
  const shouldRedirect = true;
  
  if (shouldRedirect) {
    return <Redirect to="/dashboard" replace />;
  }
  
  return <div>Content</div>;
}
```

---

## 🎙️ Voice Navigation

### Setup

Routes can define keywords for voice matching:

```typescript
export const ROUTES = {
  live: {
    path: '/live',
    label: 'Live',
    keywords: ['live', 'stream', 'go live', 'start class', 'broadcast'],
    // ...
  },
};
```

### Usage

```typescript
import { useVoiceNavigation, VOICE_KEYWORDS } from '@/lib/routing';

function VoiceAssistant() {
  const { navigateByVoice } = useVoiceNavigation();

  const handleTranscript = (text: string) => {
    // Try to navigate based on voice input
    const success = navigateByVoice(text);
    
    if (!success) {
      console.log('Could not understand command');
    }
  };
}
```

### Supported Voice Commands

| Command | Route |
|---------|-------|
| "go to dashboard" | /dashboard |
| "open schedule" | /schedule |
| "show my notes" | /notes |
| "start live class" | /live |
| "open AI avatar" | /avatar |

---

## 🔗 Deep Linking

### Generating Links

```typescript
import { useDeepLinking } from '@/lib/routing';

const { generateDeepLink } = useDeepLinking();

// Simple link
const link = generateDeepLink({ route: '/avatar' });

// With params
const noteLink = generateDeepLink({
  route: '/notes/[category]/[id]',
  params: { category: 'science', id: '456' },
});

// With query params
const filteredLink = generateDeepLink({
  route: '/content',
  query: { search: 'algebra', sort: 'newest' },
});
```

### Handling Incoming Links

```typescript
// In your app initialization
const { handleDeepLink } = useDeepLinking();

useEffect(() => {
  // Check for deep link on mount
  const url = window.location.href;
  handleDeepLink(url);
}, []);
```

---

## 🛡️ Middleware Integration

### Auth Middleware

```typescript
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isProtectedRoute, isAuthRoute, createAuthRedirect } from '@/lib/routing';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check if route requires auth
  if (isProtectedRoute(pathname)) {
    const token = request.cookies.get('auth-token');
    
    if (!token) {
      return createAuthRedirect(request);
    }
  }
  
  // Redirect authenticated users away from auth pages
  if (isAuthRoute(pathname)) {
    const token = request.cookies.get('auth-token');
    
    if (token) {
      return createDashboardRedirect(request);
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

---

## 📊 Route Preloading

### Preload on Hover

```tsx
import { useNavigation } from '@/lib/routing';

function NavLink({ route, children }) {
  const { prefetch } = useNavigation();

  return (
    <Link 
      href={route}
      onMouseEnter={() => prefetch(route)}
    >
      {children}
    </Link>
  );
}
```

### Preload Likely Routes

```typescript
import { useRoutePreloading, useCurrentRoute } from '@/lib/routing';

function App() {
  const { preloadLikelyRoutes } = useRoutePreloading();
  const { pathname } = useCurrentRoute();

  useEffect(() => {
    // Preload routes user is likely to visit next
    preloadLikelyRoutes(pathname);
  }, [pathname, preloadLikelyRoutes]);
}
```

---

## 📝 Best Practices

1. **Always use typed routes** - Use `TypedLink` and `navigate()` instead of raw strings
2. **Define keywords** - Add keywords for voice navigation support
3. **Use breadcrumbs** - Add `<Breadcrumbs />` to all nested pages
4. **Preload on hover** - Improves perceived performance
5. **Guard protected routes** - Use `RouteGuard` or middleware
6. **Handle deep links** - Parse and handle incoming deep links

---

## 🔗 Integration with Next.js

The routing system wraps Next.js App Router:

```typescript
// Re-exports from next/navigation
export { usePathname, useRouter, useSearchParams } from 'next/navigation';
export { default as Link } from 'next/link';
```

This means you can use standard Next.js patterns alongside the enhanced routing system.

---

## 📚 Related

- [Next.js Routing](https://nextjs.org/docs/app/building-your-application/routing)
- [Module Boundaries](./MODULE_BOUNDARIES.md)
- [Architecture Overview](./ARCHITECTURE.md)
