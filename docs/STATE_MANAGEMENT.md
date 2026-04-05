# State Management System

**Zustand-based state architecture for Teacher's Chair**

---

## 📋 Overview

The state management system uses **Zustand** with a modular slice pattern, providing:

- **Centralized global state** with feature-based slices
- **Type-safe state** with full TypeScript support
- **Immer integration** for immutable updates
- **Persistence** to localStorage/IndexedDB
- **ICP synchronization** for cloud-backed state
- **Optimistic updates** for responsive UI
- **DevTools integration** for debugging

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        STATE MANAGEMENT ARCHITECTURE                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Global Store (Zustand)                                                  │
│  ├── Auth Slice         Authentication state                             │
│  ├── Agent Slice        AI agent sessions                                │
│  ├── Notes Slice        Note-taking state                                │
│  └── UI Slice           UI state (theme, modals, etc.)                   │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Feature Stores (Independent Zustand stores)                             │
│  ├── Avatar Store       Avatar configuration                             │
│  ├── Analytics Store    Analytics data                                   │
│  ├── Schedule Store     Calendar/events                                  │
│  └── Notes Store        Extended notes functionality                     │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Middleware Layer                                                        │
│  ├── Immer              Immutable updates                                │
│  ├── Persist            localStorage/IndexedDB persistence               │
│  ├── Devtools           Redux DevTools integration                       │
│  ├── Sync               ICP canister synchronization                     │
│  └── Logging            Analytics/telemetry                              │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  External State                                                          │
│  ├── ICP Canisters      Agent, Memory, Governance                        │
│  ├── Supabase           Relational data, real-time                       │
│  └── File System        Blob storage, assets                             │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Using the Global Store

```typescript
import { useStore, useAuth, useUI } from '@/lib/state';

// Access full store
const store = useStore();

// Use selector hooks (recommended)
const { isAuthenticated, login } = useAuth();
const { theme, toggleSidebar } = useUI();

// Direct store access for advanced use
const user = useStore((state) => state.principal);
```

### Using Feature Stores

```typescript
import { useAvatarStore } from '@/lib/features/avatar';

const { currentAvatar, actions } = useAvatarStore();
const { setCurrentAvatar, saveToICP } = actions;
```

---

## 📁 State Structure

### Global Store Slices

#### Auth Slice

```typescript
interface AuthSlice {
  isAuthenticated: boolean;
  identity: Identity | null;
  principal: string | null;
  isLoading: boolean;
  error: string | null;
  
  setAuth: (auth: { identity: Identity; principal: string }) => void;
  clearAuth: () => void;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}
```

#### Agent Slice

```typescript
interface AgentSlice {
  activeAgent: string | null;
  sessions: Record<string, Session>;
  messages: Message[];
  isProcessing: boolean;
  
  setActiveAgent: (agentId: string | null) => void;
  createSession: (agentId: string) => string;
  addMessage: (sessionId: string, message: Message) => void;
}
```

#### UI Slice

```typescript
interface UISlice {
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;
  isOffline: boolean;
  activeModal: string | null;
  toast: Toast | null;
  
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setOffline: (offline: boolean) => void;
  showToast: (message: string, type: ToastType) => void;
}
```

---

## 🧩 Creating a New Slice

```typescript
// lib/state/slices/myFeatureSlice.ts
import { StateCreator } from 'zustand';

export interface MyFeatureSlice {
  // State
  data: string[];
  isLoading: boolean;
  
  // Actions
  setData: (data: string[]) => void;
  addItem: (item: string) => void;
  fetchData: () => Promise<void>;
}

export const createMyFeatureSlice: StateCreator<MyFeatureSlice> = (set, get) => ({
  data: [],
  isLoading: false,
  
  setData: (data) => set({ data }),
  
  addItem: (item) => set((state) => ({
    data: [...state.data, item],
  })),
  
  fetchData: async () => {
    set({ isLoading: true });
    try {
      const data = await api.fetchData();
      set({ data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },
});
```

### Register in Store

```typescript
// lib/state/store.ts
import { MyFeatureSlice, createMyFeatureSlice } from './slices/myFeatureSlice';

type StoreState = AuthSlice & AgentSlice & ... & MyFeatureSlice;

export const useStore = create<StoreState>()(
  devtools(
    immer(
      persist(
        (set, get, api) => ({
          ...createAuthSlice(set, get, api),
          ...createMyFeatureSlice(set, get, api), // Add here
        }),
        {
          name: 'teacherhub-storage',
          partialize: (state) => ({
            // Choose what to persist
            myFeature: state.data,
          }),
        }
      )
    )
  )
);
```

---

## 🔄 State Synchronization

### ICP Sync Pattern

```typescript
// Sync local state with ICP canister
import { fileSystem } from '@/lib/filesystem';

interface SyncableState {
  syncStatus: 'pending' | 'syncing' | 'synced' | 'error';
  lastSyncedAt: number | null;
  syncError: string | null;
}

export const createSyncableSlice = (sliceName: string) => 
  (set, get) => ({
    syncStatus: 'pending',
    lastSyncedAt: null,
    syncError: null,
    
    syncToICP: async () => {
      set({ syncStatus: 'syncing' });
      try {
        const data = get()[sliceName];
        await fileSystem.uploadBlob(
          new Blob([JSON.stringify(data)]),
          `${sliceName}.json`,
          { category: 'export', backend: 'icp' }
        );
        set({ 
          syncStatus: 'synced', 
          lastSyncedAt: Date.now(),
          syncError: null,
        });
      } catch (error) {
        set({ 
          syncStatus: 'error',
          syncError: error.message,
        });
      }
    },
    
    syncFromICP: async () => {
      // Load from ICP and merge
    },
  });
```

---

## ⚡ Optimistic Updates

```typescript
// Optimistic update pattern
const useOptimisticUpdate = () => {
  const { updateNote, syncToICP } = useNotesStore();
  
  const optimisticUpdate = async (noteId: string, changes: Partial<Note>) => {
    // 1. Save current state
    const previousNote = getNote(noteId);
    
    // 2. Optimistically update UI
    updateNote(noteId, changes);
    
    try {
      // 3. Perform actual update
      await api.updateNote(noteId, changes);
      await syncToICP();
    } catch (error) {
      // 4. Rollback on error
      updateNote(noteId, previousNote);
      showToast('Update failed', 'error');
    }
  };
  
  return { optimisticUpdate };
};
```

---

## 🎯 Selectors & Computed Values

### Basic Selectors

```typescript
// lib/state/selectors.ts
import { useStore } from './store';

// Simple selector
export const useActiveSession = () => 
  useStore((state) => 
    state.activeAgent ? state.sessions[state.activeAgent] : null
  );

// Computed selector
export const useSessionMessageCount = (sessionId: string) =>
  useStore((state) => 
    state.sessions[sessionId]?.messages.length ?? 0
  );

// Multi-value selector
export const useAgentStats = () =>
  useStore((state) => ({
    totalSessions: Object.keys(state.sessions).length,
    totalMessages: state.messages.length,
    activeSession: state.activeAgent,
  }));
```

### Reselect-style Memoization

```typescript
import { createSelector } from 'reselect';

const selectSessions = (state) => state.sessions;
const selectActiveAgent = (state) => state.activeAgent;

export const selectActiveSessionMessages = createSelector(
  [selectSessions, selectActiveAgent],
  (sessions, activeAgent) => {
    if (!activeAgent) return [];
    return sessions[activeAgent]?.messages ?? [];
  }
);
```

---

## 💾 Persistence Configuration

### Selective Persistence

```typescript
persist(
  (set, get, api) => ({...}),
  {
    name: 'teacherhub-storage',
    partialize: (state) => ({
      // Only persist these fields
      notes: state.notes,
      theme: state.theme,
      sidebarOpen: state.sidebarOpen,
      // Exclude: sensitive data, ephemeral state
    }),
    // Custom storage (IndexedDB instead of localStorage)
    storage: createJSONStorage(() => indexedDBStorage),
    // Version for migrations
    version: 1,
    // Migration function
    migrate: (persistedState, version) => {
      if (version === 0) {
        // Migrate from version 0 to 1
        persistedState.notes = persistedState.notes || [];
      }
      return persistedState;
    },
  }
)
```

---

## 🔄 State Hydration

### SSR-Safe Hydration

```typescript
// lib/state/hydration.ts
export function useHydration() {
  const [hydrated, setHydrated] = useState(false);
  
  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    
    if (useStore.persist.hasHydrated()) {
      setHydrated(true);
    }
    
    return unsub;
  }, []);
  
  return hydrated;
}

// Usage in components
function MyComponent() {
  const hydrated = useHydration();
  
  if (!hydrated) {
    return <Skeleton />;
  }
  
  return <ActualContent />;
}
```

---

## 🎛️ State Machines

For complex flows, use XState or a simple state machine pattern:

```typescript
// lib/state/machines/uploadMachine.ts
type UploadState = 
  | { status: 'idle' }
  | { status: 'uploading'; progress: number }
  | { status: 'success'; url: string }
  | { status: 'error'; error: string };

type UploadEvent =
  | { type: 'UPLOAD'; file: File }
  | { type: 'PROGRESS'; progress: number }
  | { type: 'SUCCESS'; url: string }
  | { type: 'ERROR'; error: string }
  | { type: 'RETRY' };

export function uploadReducer(
  state: UploadState,
  event: UploadEvent
): UploadState {
  switch (state.status) {
    case 'idle':
      if (event.type === 'UPLOAD') {
        return { status: 'uploading', progress: 0 };
      }
      return state;
      
    case 'uploading':
      if (event.type === 'PROGRESS') {
        return { ...state, progress: event.progress };
      }
      if (event.type === 'SUCCESS') {
        return { status: 'success', url: event.url };
      }
      if (event.type === 'ERROR') {
        return { status: 'error', error: event.error };
      }
      return state;
      
    case 'error':
      if (event.type === 'RETRY') {
        return { status: 'uploading', progress: 0 };
      }
      return state;
      
    default:
      return state;
  }
}
```

---

## 📊 Best Practices

### 1. Keep Slices Focused

```typescript
// Good: Single responsibility
interface NotesSlice {
  notes: Note[];
  addNote: (note: Note) => void;
  deleteNote: (id: string) => void;
}

// Bad: Mixed concerns
interface MixedSlice {
  notes: Note[];
  theme: string;      // UI concern
  user: User;         // Auth concern
}
```

### 2. Use Actions for Complex Logic

```typescript
// Good: Action encapsulates logic
const deleteNoteWithConfirmation = async (id: string) => {
  const confirmed = await confirm('Delete this note?');
  if (confirmed) {
    deleteNote(id);
    syncToICP();
  }
};

// Bad: Logic in component
<button onClick={() => {
  if (confirm('Delete?')) {
    useStore.getState().deleteNote(id);
  }
}}>Delete</button>
```

### 3. Avoid Derived State in Store

```typescript
// Good: Compute in selector
const useNoteCount = () => 
  useStore((state) => state.notes.length);

// Bad: Store derived value
interface NotesSlice {
  notes: Note[];
  noteCount: number;  // Redundant
}
```

### 4. Handle Async Properly

```typescript
// Good: Track loading/error states
const fetchData = async () => {
  set({ isLoading: true, error: null });
  try {
    const data = await api.fetch();
    set({ data, isLoading: false });
  } catch (error) {
    set({ error: error.message, isLoading: false });
  }
};
```

---

## 🔍 Debugging

### Redux DevTools

The store integrates with Redux DevTools:

```typescript
devtools(
  immer(...),
  { name: 'Teacher\'s ChairStore' }
)
```

### Logging Middleware

```typescript
const logMiddleware = (config) => (set, get, api) =>
  config(
    (args) => {
      console.log('Before:', get());
      set(args);
      console.log('After:', get());
    },
    get,
    api
  );

const useStore = create(logMiddleware(...));
```

---

## 📚 Related

- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Immer Documentation](https://immerjs.github.io/immer/)
- [File System](./FILESYSTEM.md)
- [Architecture Overview](./ARCHITECTURE.md)
