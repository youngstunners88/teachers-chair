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
