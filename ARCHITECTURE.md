# Teacher's Chair - Architecture

## 📁 Complete File/Folder Structure

```
teacher-command-center/
│
├── 📦 Configuration Files
│   ├── dfx.json                    # ICP canister configuration
│   ├── package.json                # Root package.json
│   ├── pnpm-workspace.yaml         # Workspace config
│   ├── turbo.json                  # Build orchestration
│   ├── tsconfig.json               # TypeScript config
│   ├── tailwind.config.ts          # Tailwind CSS config
│   └── .env.example                # Environment template
│
├── 🎨 Design System
│   └── design-system/
│       ├── tokens/
│       │   ├── colors.ts
│       │   ├── typography.ts
│       │   ├── spacing.ts
│       │   └── breakpoints.ts
│       ├── components/
│       │   ├── Button.stories.tsx
│       │   ├── Card.stories.tsx
│       │   └── Input.stories.tsx
│       └── theme/
│           ├── dark.ts
│           └── light.ts
│
├── 📱 Applications
│   └── web/                        # Next.js 15 web app
│       │
│       ├── 🎯 App Router (Next.js 15)
│       │   ├── (auth)/             # Auth route group
│       │   │   ├── layout.tsx
│       │   │   ├── login/page.tsx
│       │   │   └── callback/page.tsx
│       │   │
│       │   ├── (dashboard)/        # Dashboard route group
│       │   │   ├── layout.tsx      # Dashboard shell
│       │   │   ├── page.tsx        # Dashboard home
│       │   │   ├──
│       │   │   ├── agents/
│       │   │   │   ├── page.tsx
│       │   │   │   ├── hermes/page.tsx
│       │   │   │   └── spacebot/page.tsx
│       │   │   │
│       │   │   ├── notes/
│       │   │   │   ├── page.tsx
│       │   │   │   └── [id]/page.tsx
│       │   │   │
│       │   │   ├── schedule/
│       │   │   │   └── page.tsx
│       │   │   │
│       │   │   ├── classes/
│       │   │   │   └── page.tsx
│       │   │   │
│       │   │   ├── content/
│       │   │   │   └── page.tsx
│       │   │   │
│       │   │   ├── live/
│       │   │   │   └── page.tsx
│       │   │   │
│       │   │   ├── dao/
│       │   │   │   └── page.tsx
│       │   │   │
│       │   │   └── settings/
│       │   │       └── page.tsx
│       │   │
│       │   ├── (marketing)/        # Marketing route group
│       │   │   ├── layout.tsx
│       │   │   ├── page.tsx        # Landing page
│       │   │   ├── about/page.tsx
│       │   │   └── pricing/page.tsx
│       │   │
│       │   ├── api/                # API routes
│       │   │   ├── agents/
│       │   │   │   ├── hermes/route.ts
│       │   │   │   └── spacebot/route.ts
│       │   │   ├── notes/route.ts
│       │   │   └── voice/route.ts
│       │   │
│       │   ├── layout.tsx          # Root layout
│       │   ├── loading.tsx         # Global loading
│       │   └── error.tsx           # Global error
│       │
│       ├── 🧩 Components (Atomic Design)
│       │   ├── atoms/              # Basic building blocks
│       │   │   ├── Button/
│       │   │   ├── Input/
│       │   │   ├── Avatar/
│       │   │   ├── Badge/
│       │   │   ├── Icon/
│       │   │   ├── Spinner/
│       │   │   └── Skeleton/
│       │   │
│       │   ├── molecules/          # Combinations of atoms
│       │   │   ├── SearchBar/
│       │   │   ├── NavItem/
│       │   │   ├── UserCard/
│       │   │   ├── MessageBubble/
│       │   │   └── ToolCard/
│       │   │
│       │   ├── organisms/          # Complex components
│       │   │   ├── Sidebar/
│       │   │   ├── Header/
│       │   │   ├── Chat/
│       │   │   ├── NoteEditor/
│       │   │   ├── Calendar/
│       │   │   ├── AgentPanel/
│       │   │   └── VoiceCommand/
│       │   │
│       │   ├── templates/          # Page layouts
│       │   │   ├── DashboardLayout/
│       │   │   ├── AuthLayout/
│       │   │   └── MarketingLayout/
│       │   │
│       │   └── pages/              # Page-specific components
│       │       ├── Dashboard/
│       │       ├── Agents/
│       │       ├── Notes/
│       │       └── Settings/
│       │
│       ├── 🪝 Custom Hooks
│       │   ├── useAuth.ts
│       │   ├── useAgent.ts
│       │   ├── useNotes.ts
│       │   ├── useVoice.ts
│       │   ├── useSchedule.ts
│       │   ├── useOffline.ts
│       │   └── useStorage.ts
│       │
│       ├── 📚 Libraries
│       │   ├── icp/                # ICP integration
│       │   │   ├── auth/
│       │   │   │   ├── index.ts
│       │   │   │   ├── internet-identity.ts
│       │   │   │   ├── nfid.ts
│       │   │   │   └── unified.ts
│       │   │   ├── agent-client.ts
│       │   │   ├── voice-client.ts
│       │   │   └── canister-types.ts
│       │   │
│       │   ├── state/              # State management
│       │   │   ├── store.ts        # Zustand store
│       │   │   ├── slices/
│       │   │   │   ├── authSlice.ts
│       │   │   │   ├── agentSlice.ts
│       │   │   │   ├── notesSlice.ts
│       │   │   │   └── uiSlice.ts
│       │   │   └── middleware/
│       │   │       ├── persistence.ts
│       │   │       └── offlineSync.ts
│       │   │
│       │   ├── utils/              # Utilities
│       │   │   ├── format.ts
│       │   │   ├── validate.ts
│       │   │   ├── crypto.ts
│       │   │   └── constants.ts
│       │   │
│       │   ├── types/              # TypeScript types
│       │   │   ├── index.ts
│       │   │   ├── auth.ts
│       │   │   ├── agent.ts
│       │   │   ├── notes.ts
│       │   │   └── api.ts
│       │   │
│       │   └── services/           # External services
│       │       ├── caffeine-ai.ts
│       │       ├── storage.ts
│       │       └── sync.ts
│       │
│       ├── 🎨 Styles
│       │   ├── globals.css
│       │   ├── components/
│       │   └── utilities/
│       │
│       └── 🔧 Configuration
│           ├── next.config.js
│           ├── tsconfig.json
│           └── tailwind.config.ts
│
├── 📦 Shared Packages
│   └── packages/
│       ├── agent-memory/           # Persistent memory SDK
│       │   ├── src/
│       │   │   ├── index.ts
│       │   │   ├── db.ts
│       │   │   ├── crdt.ts
│       │   │   ├── store.ts
│       │   │   ├── sync.ts
│       │   │   ├── recovery.ts
│       │   │   └── config.ts
│       │   └── package.json
│       │
│       ├── agent-tools/            # Autonomous tools SDK
│       │   ├── src/
│       │   │   ├── index.ts
│       │   │   ├── base-tool.ts
│       │   │   ├── markitdown.ts
│       │   │   ├── paddleocr.ts
│       │   │   └── types.ts
│       │   └── package.json
│       │
│       ├── agent-voice/            # Voice SDK
│       │   ├── src/
│       │   │   ├── index.ts
│       │   │   ├── recognition.ts
│       │   │   ├── synthesis.ts
│       │   │   └── intents.ts
│       │   └── package.json
│       │
│       └── shared/                 # Shared types & utils
│           ├── src/
│           │   ├── types/
│           │   └── utils/
│           └── package.json
│
├── ⛓️ ICP Canisters
│   └── canisters/
│       ├── agent_orchestrator/     # Main agent canister
│       │   └── main.mo
│       │
│       ├── memory_store/           # Memory storage
│       │   └── main.mo
│       │
│       ├── caffeine_ai/            # AI interface
│       │   └── interface.mo
│       │
│       ├── governance/             # DAO governance
│       │   └── main.mo
│       │
│       ├── teacher_token/          # Token & staking
│       │   └── main.mo
│       │
│       ├── governance_receipts/    # Voting receipts
│       │   └── main.mo
│       │
│       └── funding_pool/           # Funding pool
│           └── main.mo
│
├── 🗄️ Database
│   └── supabase/
│       ├── migrations/
│       │   ├── 001_initial.sql
│       │   ├── 002_profiles.sql
│       │   ├── 003_classes.sql
│       │   ├── 004_content.sql
│       │   ├── 005_schedule.sql
│       │   └── 006_agent_memory.sql
│       ├── seed.sql
│       └── config.toml
│
├── 🧪 Testing
│   └── tests/
│       ├── unit/
│       ├── integration/
│       ├── e2e/
│       └── stress/
│
├── 🔧 Tools & Scripts
│   ├── scripts/
│   │   ├── deploy-local.sh
│   │   ├── deploy-ic.sh
│   │   ├── setup.sh
│   │   └── test.sh
│   │
│   └── tools/                      # External tools
│       ├── openmontage/
│       └── multilingual-tts/
│
└── 📚 Documentation
    ├── README.md
    ├── ARCHITECTURE.md             # This file
    ├── DEPLOYMENT.md
    ├── CONTRIBUTING.md
    └── CHANGELOG.md
```

## 🏗️ Separation of Concerns

### 1. **Presentation Layer** (`components/`)
- UI components only
- No business logic
- Props-driven
- Storybook stories

### 2. **Application Layer** (`app/`)
- Next.js routing
- Page composition
- API routes
- Server-side logic

### 3. **Business Logic Layer** (`lib/`)
- State management
- ICP integration
- External services
- Custom hooks

### 4. **Data Layer** (`canisters/`, `supabase/`)
- Canister definitions
- Database schema
- Migration scripts

### 5. **Infrastructure Layer** (`scripts/`, config files)
- Deployment scripts
- CI/CD configs
- Environment setup

## 🔄 State Management Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    STATE FLOW                                │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  UI Components ────► Custom Hooks ────► Zustand Store       │
│       ▲                                      │              │
│       │                                      ▼              │
│       └───────────── Re-render ◄─────── Actions            │
│                                               │              │
│                    ┌──────────────────────────┤              │
│                    ▼                          ▼              │
│            ┌─────────────┐          ┌──────────────┐        │
│            │ IndexedDB   │          │ ICP Canister │        │
│            │ (Local)     │          │ (Cloud)      │        │
│            └─────────────┘          └──────────────┘        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 🔐 Security Layers

1. **Authentication**: Internet Identity / NFID
2. **Authorization**: Row-level security (RLS) in Supabase
3. **Data Encryption**: End-to-end for sensitive data
4. **Canister Security**: Cycles management, access control
5. **API Security**: Rate limiting, input validation

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    DEPLOYMENT TARGETS                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  LOCAL                        PRODUCTION (IC)               │
│  ─────                        ───────────────               │
│                                                              │
│  dfx start                    dfx deploy --network ic       │
│  ├── Frontend: localhost      ├── Frontend: .ic0.app        │
│  ├── Agent: local replica     ├── Agent: ICP mainnet        │
│  └── Memory: local replica    └── Memory: ICP mainnet       │
│                                                              │
│  Supabase Local               Supabase Cloud                │
│  ├── Postgres: localhost      ├── Postgres: Managed         │
│  └── Auth: local              └── Auth: Managed             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Performance Strategy

1. **Code Splitting**: Route-based splitting
2. **Image Optimization**: Next.js Image component
3. **Font Optimization**: next/font
4. **Caching**: SWR for data fetching
5. **CDN**: ICP asset canister edge caching
6. **Lazy Loading**: Dynamic imports for heavy components
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Performance Strategy

1. **Code Splitting**: Route-based splitting
2. **Image Optimization**: Next.js Image component
3. **Font Optimization**: next/font
4. **Caching**: SWR for data fetching
5. **CDN**: ICP asset canister edge caching
6. **Lazy Loading**: Dynamic imports for heavy components

## 🧩 Modularity Mechanisms

### Module Architecture

Teacher's Chair implements a **feature-based modular architecture** with strict dependency rules:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        MODULE HIERARCHY                                  │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  PRESENTATION                                                            │
│  └── components/           # UI components only                          │
│       ├── ui/              # Atomic components                           │
│       ├── composite/       # Composite components                        │
│       └── features/        # Feature-specific components                 │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  BUSINESS LOGIC (lib/)                                                   │
│  ├── domain/               # Core business logic (no deps)               │
│  │   ├── entities/         # Aggregate roots                             │
│  │   ├── value-objects/    # Immutable values                            │
│  │   ├── repositories/     # Interfaces (ports)                          │
│  │   └── events/           # Domain events                               │
│  │                                                                        │
│  ├── application/          # Use cases (depends on domain)               │
│  │   ├── use-cases/        # Individual use cases                        │
│  │   ├── services/         # Application services                        │
│  │   └── ports/            # Service interfaces                          │
│  │                                                                        │
│  ├── infrastructure/       # External impl (depends on domain+app)       │
│  │   └── repositories/     # Repository implementations                  │
│  │                                                                        │
│  └── features/             # Feature modules                             │
│       ├── avatar/          # Avatar creation                             │
│       ├── analytics/       # Analytics dashboard                         │
│       ├── schedule/        # Calendar/schedule                           │
│       └── notes/           # Note-taking                                 │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Barrel Exports

All modules expose a clean public API via barrel exports (`index.ts`):

```typescript
// lib/index.ts - Main barrel export
export { Lesson, LessonId } from './domain';
export { CreateLessonUseCase } from './application';
export { IcpLessonRepository } from './infrastructure';

// Usage in components
import { Lesson, CreateLessonUseCase } from '@/lib';

// Feature-specific imports
import { useAvatarStore } from '@/lib/features/avatar';
```

### Dependency Rules

Enforced via ESLint (`import/no-restricted-paths`):

| Layer | Can Import From | Cannot Import From |
|-------|-----------------|-------------------|
| `domain` | None (pure) | `application`, `infrastructure` |
| `application` | `domain` | `infrastructure` |
| `infrastructure` | `domain`, `application` | None |
| `features` | `domain`, `application`, `infrastructure` | Other features |

### Lazy Loading

Heavy features are lazy-loaded to reduce initial bundle:

```typescript
// lib/lazy-features.ts
export const LazyAvatarCustomizer = dynamic(
  () => import('@/components/features/avatar/AdvancedCustomizer'),
  { loading: () => <Skeleton height={600} />, ssr: false }
);

// Usage
import { LazyAvatarCustomizer } from '@/lib/lazy-features';
```

**Lazy-loaded features:**
- Avatar Customizer (~150KB)
- Talking Head Video (~100KB)
- Analytics Dashboard (~120KB)
- Hermes Chat (~90KB)

### Module Health Check

Verify module boundaries and dependencies:

```bash
# Check module health
pnpm module:check

# With detailed output
pnpm module:check:verbose

# Output JSON for CI
pnpm module:check:json

# Auto-fix where possible
pnpm module:check:fix
```

**Checks performed:**
- ✅ Barrel exports present
- ✅ Clean Architecture layer dependencies
- ✅ No direct ICP usage in components
- ✅ Feature isolation maintained
- ✅ No circular dependencies
- ✅ TypeScript compilation

### Feature Module Template

New features follow this structure:

```
lib/features/[feature-name]/
├── index.ts                 # Public API (barrel export)
├── store.ts                 # Zustand store
├── api/                     # API clients
│   ├── index.ts
│   └── client.ts
├── hooks/                   # Feature hooks
│   └── useFeature.ts
└── types.ts                 # Feature types
```

See `MODULE_BOUNDARIES.md` for detailed documentation.


## 💾 File System Layer

### Overview

Unified file storage abstraction supporting multiple backends:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        FILE SYSTEM ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  FileSystem (Manager)                                                    │
│  ├── Orchestrates multiple providers                                     │
│  ├── Handles caching & syncing                                           │
│  ├── Progress tracking via events                                        │
│  └── LRU cache management                                                │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Storage Providers                                                       │
│  ├── IndexedDBProvider      Local/offline storage (500MB)                │
│  ├── ICPStorageProvider     Decentralized canister storage               │
│  ├── SupabaseProvider       [planned] Cloud/S3 storage                   │
│  └── IPFSProvider           [planned] IPFS decentralized                 │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Features                                                                │
│  ├── Chunked uploads (2-5MB chunks)                                      │
│  ├── Automatic local caching                                             │
│  ├── Background sync to remote                                           │
│  ├── Content addressing (CID)                                            │
│  └── Progress events for UI                                              │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### File Categories

| Category | Purpose | Default Backend |
|----------|---------|-----------------|
| `avatar` | Avatar images & 3D models | ICP |
| `content` | Educational content | ICP |
| `lesson` | Lesson materials | ICP |
| `video` | Video files | ICP |
| `audio` | Audio files | ICP |
| `document` | PDFs, docs | ICP |
| `image` | General images | IndexedDB |
| `recording` | Session recordings | ICP |
| `export` | Exported data | IndexedDB |
| `temp` | Temporary files | IndexedDB |

### Usage

```typescript
import { fileSystem, FILE_CATEGORIES } from '@/lib';

// Upload with progress
const metadata = await fileSystem.upload(file, {
  category: FILE_CATEGORIES.AVATAR,
  backend: 'icp',
  onProgress: (p) => console.log(`${p}%`),
});

// Download (uses cache if available)
const blob = await fileSystem.download(fileId);

// Subscribe to events
fileSystem.subscribe((event) => {
  if (event.type === 'file:upload:complete') {
    console.log('Upload done:', event.metadata);
  }
});
```

### Storage Backend Selection

```
Decision Flow:
┌─────────────────┐
│ File < 100MB?   │──No──► External storage
└────────┬────────┘
         │ Yes
         ▼
┌─────────────────┐
│ Needs to be     │──No──► IndexedDB (local)
│ permanent?      │
└────────┬────────┘
         │ Yes
         ▼
┌─────────────────┐
│ User has ICP    │──No──► Supabase (cloud)
│ identity?       │
└────────┬────────┘
         │ Yes
         ▼
   ICP Canister
   (decentralized)
```

### Configuration

```typescript
const fileSystem = new FileSystem({
  defaultBackend: 'indexeddb',
  backends: {
    icp: {
      canisterId: 'aaaaa-aa',
      host: 'https://ic0.app',
      maxChunkSize: 2 * 1024 * 1024, // 2MB
    },
  },
  sync: {
    enabled: true,
    autoSync: true,
    syncInterval: 30000, // 30s
  },
  cache: {
    enabled: true,
    maxCacheSize: 100 * 1024 * 1024, // 100MB
    maxCacheAge: 24 * 60 * 60 * 1000, // 24h
  },
});
```

See `docs/FILESYSTEM.md` for complete documentation.


## 🧭 Routing System

### Overview

Type-safe routing layer built on Next.js App Router with enhanced navigation capabilities:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        ROUTING ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Route Definitions                                                       │
│  ├── Type-safe paths with parameters                                     │
│  ├── Route metadata (labels, icons, auth)                                │
│  ├── Voice navigation keywords                                           │
│  └── Parent-child relationships                                          │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Navigation Hooks                                                        │
│  ├── useNavigation()      Programmatic navigation                        │
│  ├── useBreadcrumbs()     Breadcrumb generation                          │
│  ├── useVoiceNavigation() Voice command handling                         │
│  ├── useDeepLinking()     Deep link generation                           │
│  └── useQueryParams()     URL query management                           │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Components                                                              │
│  ├── TypedLink            Type-safe Link wrapper                         │
│  ├── Breadcrumbs          Auto-generated breadcrumbs                     │
│  ├── RouteGuard           Auth/role protection                           │
│  └── BackButton           Smart back navigation                          │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Route Structure

```
app/
├── (marketing)/           # Public pages
│   ├── page.tsx
│   ├── pricing/
│   └── about/
│
├── (auth)/                # Authentication
│   ├── login/
│   ├── register/
│   └── onboarding/
│
├── (dashboard)/           # Protected app shell
│   ├── layout.tsx         # AuthGuard + DashboardLayout
│   ├── dashboard/
│   ├── schedule/
│   ├── notes/
│   │   └── [category]/
│   │       └── [id]/
│   ├── live/
│   ├── content/
│   ├── avatar/
│   ├── agents/
│   ├── analytics/
│   ├── community/
│   ├── dao/
│   └── settings/
│
└── api/                   # API routes
```

### Usage Examples

```typescript
// Type-safe navigation
import { useNavigation } from '@/lib/routing';
const { navigate } = useNavigation();
navigate('/notes/[category]/[id]', { category: 'math', id: '123' });

// Breadcrumbs
import { Breadcrumbs } from '@/lib/routing';
<Breadcrumbs />

// Voice navigation
import { useVoiceNavigation } from '@/lib/routing';
const { navigateByVoice } = useVoiceNavigation();
navigateByVoice('go to dashboard'); // Navigates to /dashboard
```

### Route Configuration

```typescript
// lib/routing/routes.ts
export const ROUTES = {
  dashboard: {
    path: '/dashboard',
    label: 'Dashboard',
    icon: 'HomeIcon',
    requiresAuth: true,
    isVisible: true,
    keywords: ['dashboard', 'home', 'overview'],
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

See `docs/ROUTING.md` for complete documentation.


## 🗄️ State Management

### Overview

Zustand-based state architecture with modular slices and advanced features:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        STATE MANAGEMENT ARCHITECTURE                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Global Store (Zustand)                                                  │
│  ├── Auth Slice         Authentication & identity                        │
│  ├── Agent Slice        AI agent sessions & messages                     │
│  ├── Notes Slice        Note-taking state                                │
│  └── UI Slice           Theme, modals, sidebar                           │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Feature Stores                                                          │
│  ├── Avatar Store       Avatar config & generation                       │
│  ├── Analytics Store    Dashboard analytics                              │
│  └── Schedule Store     Calendar & events                                │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Advanced Features                                                       │
│  ├── Selectors          Memoized state access                            │
│  ├── Sync               ICP cloud synchronization                        │
│  ├── Machines           State machines for complex flows                 │
│  └── Optimistic         Optimistic update patterns                       │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Store Structure

```typescript
// Using the store
import { useStore, useAuth, useAgent } from '@/lib/state';

// Full store access
const store = useStore();

// Selector hooks (recommended)
const { isAuthenticated, principal } = useAuth();
const { activeAgent, sessions } = useAgent();
```

### State Synchronization

```typescript
import { createSyncableSlice, VectorClock } from '@/lib/state';

// Make slice syncable with ICP
const syncableNotes = createSyncableSlice(
  'notes',
  (state) => state.notes,
  (state, data) => { state.notes = data; }
);

// Use in component
const { syncToICP, syncFromICP } = useStore();
await syncToICP(); // Sync to ICP canister
```

### State Machines

```typescript
import { useMachine, uploadMachine } from '@/lib/state';

function UploadComponent() {
  const { state, send } = useMachine(uploadMachine);
  
  // State: 'idle' | 'selected' | 'uploading' | 'success' | 'error'
  
  return (
    <div>
      {state.value === 'uploading' && (
        <Progress value={state.context.progress} />
      )}
      {state.value === 'error' && (
        <ErrorMessage error={state.context.error} />
      )}
    </div>
  );
}
```

### Selectors

```typescript
import { 
  useAgentStats, 
  useNotesByCategory,
  useActiveSession 
} from '@/lib/state';

function Dashboard() {
  const { totalSessions, totalMessages } = useAgentStats();
  const mathNotes = useNotesByCategory('math');
  const activeSession = useActiveSession();
  
  // These are memoized for performance
}
```

### Persistence

```typescript
// Automatic persistence to localStorage
useStore.persist.rehydrate(); // Restore from storage

// Hydration check
const hydrated = useHydration();
if (!hydrated) return <Loading />;
```

See `docs/STATE_MANAGEMENT.md` for complete documentation.


## 🛒 Commerce System

### Overview

Complete e-commerce platform for teachers to sell products and services via QR codes:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        COMMERCE ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Domain                                                                  │
│  ├── Money              Multi-currency value object                      │
│  ├── Product            Products/services catalog                        │
│  ├── Order              Customer purchase orders                         │
│  └── QRCode             Scannable payment codes                          │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Payment Layer                                                           │
│  ├── FiatGateway        WeChat Pay, Alipay, Bank Transfer                │
│  ├── CryptoGateway      BTC, ETH, SOL, BNB, USDC, USDT, Base             │
│  └── OrderService       Payment orchestration                            │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Client-Facing                                                           │
│  ├── QR Scanner         Scan teacher codes                               │
│  ├── Menu Page          Product catalog                                  │
│  ├── Shopping Cart      Add/remove items                                 │
│  └── Checkout           Payment flow                                     │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Teacher Dashboard                                                       │
│  ├── Products           Manage catalog                                   │
│  ├── QR Codes           Generate codes                                   │
│  ├── Orders             Fulfillment                                      │
│  └── Wallet             Withdraw to bank/crypto                          │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Supported Payments

**Fiat:** USD, CNY, EUR, GBP, JPY, KRW, SGD, HKD, AUD, CAD
- WeChat Pay
- Alipay
- Bank Transfer
- Credit Card

**Crypto:** BTC, ETH, SOL, BNB, USDC, USDT, BASE
- Direct wallet transfers
- Network confirmations
- Auto-conversion available

### Usage Example

```typescript
// Teacher creates product
const product = Product.create({
  teacherId: 'teacher_123',
  name: 'Math Course',
  type: 'digital',
  basePrice: new Money(99, 'USD'),
  allowedCurrencies: ['USD', 'CNY', 'ETH', 'USDC'],
});

// Generate QR code
const qr = QRCode.create({
  teacherId: 'teacher_123',
  type: 'catalog',
  name: 'My Store',
  baseUrl: 'https://app.com',
});

// Customer scans and orders
const { actions } = useCommerceStore();
actions.addToCart({ productId: '...', quantity: 1 });
actions.setPaymentMethod('wechat_pay');
```

### Wallet Integration

Teachers can withdraw funds to:
- **Bank Account** - ACH, Wire, Local transfers
- **WeChat** - Instant CNY transfers
- **Alipay** - CNY wallet deposits
- **Crypto Wallets** - Direct blockchain transfers

See `docs/COMMERCE_SYSTEM.md` for complete documentation.
