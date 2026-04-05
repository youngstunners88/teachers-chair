# Module Boundaries & Dependency Rules

This document defines the module architecture and dependency rules for Teacher's Chair v7.0.0, enforcing Clean Architecture principles and feature-based modularity.

## 📐 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        MODULE ARCHITECTURE                               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  PRESENTATION LAYER                                                      │
│  ├── components/           # Reusable UI components                      │
│  ├── app/                  # Next.js pages & layouts                     │
│  └── hooks/                # UI-specific hooks                           │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  APPLICATION LAYER (lib/application/)                                    │
│  ├── use-cases/            # Individual use cases                        │
│  ├── services/             # Application services                        │
│  └── ports/                # Interfaces for external services            │
│  ALLOWED DEPS: domain                                                    │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  DOMAIN LAYER (lib/domain/)                                              │
│  ├── entities/             # Business entities (aggregates)              │
│  ├── value-objects/        # Immutable value objects                     │
│  ├── repositories/         # Repository interfaces (ports)               │
│  └── events/               # Domain events                               │
│  ALLOWED DEPS: none (pure business logic)                                │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  INFRASTRUCTURE LAYER (lib/infrastructure/)                              │
│  ├── repositories/         # Repository implementations (adapters)       │
│  ├── adapters/             # External service adapters                   │
│  └── clients/              # API clients                                 │
│  ALLOWED DEPS: domain, application, external libs                        │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  FEATURE MODULES (lib/features/)                                         │
│  ├── avatar/               # Avatar feature                              │
│  ├── analytics/            # Analytics feature                           │
│  ├── schedule/             # Schedule feature                            │
│  └── notes/                # Notes feature                               │
│  ALLOWED DEPS: domain, application, infrastructure                       │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  SHARED MODULES                                                          │
│  ├── lib/types/            # Shared TypeScript types                     │
│  ├── lib/utils/            # Utility functions                           │
│  ├── lib/auth/             # Authentication                              │
│  ├── lib/icp/              # ICP integration                             │
│  ├── lib/offline/          # Offline capabilities                        │
│  ├── lib/voice/            # Voice commands                              │
│  └── lib/whatsapp/         # WhatsApp integration                        │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

## 🔒 Dependency Rules

### Clean Architecture Rules

| Layer | Can Import From | Cannot Import From |
|-------|-----------------|-------------------|
| `domain` | None (pure) | `application`, `infrastructure`, `features` |
| `application` | `domain` | `infrastructure` |
| `infrastructure` | `domain`, `application` | None (outermost) |
| `features` | `domain`, `application`, `infrastructure` | None |
| `components` | `lib/*`, `features` | Direct ICP calls |

### Import Patterns

✅ **Good - Following Dependency Rules:**

```typescript
// Domain layer - pure business logic
// lib/domain/entities/lesson.ts
export class Lesson {
  // Only uses native JS/TS, no external deps
}

// Application layer - orchestration
// lib/application/use-cases/create-lesson.use-case.ts
import { Lesson } from '@/lib/domain'; // ✅ Domain only

// Infrastructure layer - external concerns
// lib/infrastructure/repositories/lesson-repository.impl.ts
import { Lesson, type LessonRepository } from '@/lib/domain'; // ✅ Domain
import type { LessonService } from '@/lib/application'; // ✅ Application

// Feature layer - domain-specific
// lib/features/avatar/store.ts
import { Lesson } from '@/lib/domain'; // ✅ Domain
import { LessonService } from '@/lib/application'; // ✅ Application
import { IcpLessonRepository } from '@/lib/infrastructure'; // ✅ Infrastructure
```

❌ **Bad - Violating Dependency Rules:**

```typescript
// Domain importing infrastructure (WRONG!)
// lib/domain/entities/lesson.ts
import { icpAgentClient } from '@/lib/icp/agent-client'; // ❌ Domain can't import ICP

// Application importing infrastructure (WRONG!)
// lib/application/use-cases/create-lesson.use-case.ts
import { IcpLessonRepository } from '@/lib/infrastructure'; // ❌ App can't import Infra

// Component importing ICP directly (WRONG!)
// components/LessonCard.tsx
import { icpAgentClient } from '@/lib/icp/agent-client'; // ❌ Use repositories
```

## 📦 Feature Module Guidelines

### Feature Structure

Each feature in `lib/features/` should follow this structure:

```
lib/features/[feature-name]/
├── index.ts                 # Public API (barrel export)
├── store.ts                 # Zustand store (if needed)
├── api/                     # API clients
│   ├── index.ts
│   └── client.ts
├── components/              # Feature-specific components
│   └── FeatureWidget.tsx
└── hooks/                   # Feature-specific hooks
    └── useFeature.ts
```

### Feature Isolation

- Features should be **self-contained**
- Features can import from `domain`, `application`, `infrastructure`
- Features should NOT import from other features (use shared domain)
- Use dependency injection to share functionality

### Example: Avatar Feature

```typescript
// lib/features/avatar/index.ts
export { useAvatarStore, type AvatarState } from './store';
export { avaturnAPI, type AvaturnConfig } from './api/avaturn';

// Usage in components
import { useAvatarStore, avaturnAPI } from '@/lib/features/avatar';
```

## 🔄 Module Federation & Lazy Loading

### Dynamic Imports

Use dynamic imports for heavy features:

```typescript
// Lazy load heavy features
const AvatarCustomizer = dynamic(
  () => import('@/components/features/avatar/AdvancedCustomizer'),
  {
    loading: () => <Skeleton height={400} />,
    ssr: false, // Disable SSR for client-only features
  }
);

// Lazy load stores
const useAvatarStore = create<AvatarState>()(
  // ...
);
```

### Barrel Exports

Use barrel exports for clean imports:

```typescript
// lib/index.ts - Main barrel export
export { Lesson, LessonId } from './domain';
export { CreateLessonUseCase } from './application';
export { IcpLessonRepository } from './infrastructure';

// Usage
import { Lesson, CreateLessonUseCase } from '@/lib';
```

## 🧪 Enforcement

### ESLint Rules

The following ESLint rules enforce module boundaries:

```javascript
// .eslintrc.js
{
  files: ['apps/web/lib/domain/**/*.ts'],
  rules: {
    'import/no-restricted-paths': [
      'error',
      {
        zones: [
          {
            target: './apps/web/lib/domain',
            from: './apps/web/lib/infrastructure',
            message: 'Domain layer cannot depend on Infrastructure',
          },
        ],
      },
    ],
  },
}
```

### Automated Checks

Run module health check:

```bash
# Check for dependency violations
pnpm module:check

# Fix auto-fixable issues
pnpm module:fix
```

## 📊 Module Metrics

### Health Indicators

- **Cohesion**: Files within a module should change together
- **Coupling**: Modules should have minimal dependencies
- **Complexity**: Cyclomatic complexity per module
- **Test Coverage**: Minimum 80% per module

### Monitoring

View module health dashboard:

```bash
pnpm module:dashboard
```

## 🚀 Migration Guide

### From v6 to v7

1. **Move business logic** from `hooks/` to `lib/domain/`
2. **Extract use cases** from components to `lib/application/`
3. **Move ICP calls** from components to `lib/infrastructure/`
4. **Update imports** to use barrel exports
5. **Run health check** to verify compliance

### Incremental Adoption

You can adopt Clean Architecture incrementally:

1. Start with new features using the new structure
2. Refactor existing features during maintenance
3. Keep legacy code in `lib/legacy/` with warning comments

## 📚 References

- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Feature-Based Organization](https://feature-sliced.design/)
- [Barrel Exports Pattern](https://basarat.gitbook.io/typescript/main-1/barrel)
