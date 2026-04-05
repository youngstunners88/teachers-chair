# File System Layer

**Unified file storage abstraction for Teacher's Chair**

The File System layer provides a single interface for storing and retrieving files across multiple backends: IndexedDB (local), ICP (decentralized), Supabase (cloud), and external URLs.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         FILE SYSTEM LAYER                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  FileSystem (Manager)                                                    │
│  ├── Orchestrates multiple providers                                     │
│  ├── Handles caching & syncing                                           │
│  ├── Emits events for progress                                           │
│  └── Manages cache lifecycle                                             │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Storage Providers                                                       │
│  ├── IndexedDBProvider     (Local/Offline)                               │
│  ├── ICPStorageProvider    (Decentralized/IC)                            │
│  ├── SupabaseProvider      (Cloud/S3)       [planned]                    │
│  └── IPFSProvider          (IPFS/Gateway)   [planned]                    │
│                                                                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Features                                                                │
│  ├── Chunked uploads for large files                                     │
│  ├── Automatic local caching                                             │
│  ├── Background sync (local → remote)                                    │
│  ├── LRU cache eviction                                                  │
│  └── Progress tracking                                                   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Installation

The file system is built into the project. No additional installation needed.

---

## 🚀 Quick Start

### Initialize

```typescript
import { fileSystem, STORAGE_BACKENDS } from '@/lib';

// Initialize with default config (IndexedDB + ICP)
await fileSystem.initialize();

// Or with custom config
await fileSystem.initialize({
  defaultBackend: 'icp',
  backends: {
    icp: {
      canisterId: 'your-canister-id',
      host: 'https://ic0.app',
      maxChunkSize: 2 * 1024 * 1024, // 2MB chunks
    },
  },
  sync: {
    enabled: true,
    autoSync: true,
    syncInterval: 30000, // 30 seconds
  },
});
```

### Upload a File

```typescript
import { fileSystem, FILE_CATEGORIES } from '@/lib';

// Get file from input
const input = document.getElementById('file-input') as HTMLInputElement;
const file = input.files?.[0];
if (!file) return;

// Upload with progress
const metadata = await fileSystem.upload(file, {
  category: FILE_CATEGORIES.AVATAR,
  backend: 'icp', // or 'indexeddb' for local only
  onProgress: (progress) => {
    console.log(`Upload: ${progress.toFixed(1)}%`);
  },
});

console.log('File uploaded:', metadata.id);
console.log('Remote URL:', metadata.remoteUrl);
```

### Download a File

```typescript
import { fileSystem } from '@/lib';

// Download with automatic caching
const blob = await fileSystem.download(fileId, {
  preferLocal: true, // Use cache if available
  onProgress: (progress) => {
    console.log(`Download: ${progress.toFixed(1)}%`);
  },
});

// Create URL for display
const url = URL.createObjectURL(blob);
const img = document.createElement('img');
img.src = url;
```

### List Files

```typescript
import { fileSystem } from '@/lib';

// List all files
const allFiles = await fileSystem.list();

// Filter by category
const avatars = await fileSystem.list({
  category: 'avatar',
  limit: 10,
  sortBy: 'updatedAt',
  sortOrder: 'desc',
});

// Search
const results = await fileSystem.list({
  search: 'lesson',
  category: 'content',
});
```

---

## 📋 API Reference

### FileSystem Class

#### Methods

| Method | Description | Returns |
|--------|-------------|---------|
| `initialize(config?)` | Initialize all providers | `Promise<void>` |
| `upload(file, options?)` | Upload a file | `Promise<FileMetadata>` |
| `download(fileId, options?)` | Download a file | `Promise<Blob>` |
| `delete(fileId, allBackends?)` | Delete a file | `Promise<void>` |
| `getMetadata(fileId)` | Get file metadata | `Promise<FileMetadata \| null>` |
| `exists(fileId)` | Check if file exists | `Promise<boolean>` |
| `list(options?)` | List files | `Promise<FileMetadata[]>` |
| `sync()` | Sync local files to remote | `Promise<void>` |
| `getStats()` | Get storage statistics | `Promise<StorageStats>` |
| `clearCache()` | Clear all caches | `Promise<void>` |

#### Events

```typescript
fileSystem.subscribe((event) => {
  switch (event.type) {
    case 'file:upload:progress':
      console.log(`Upload ${event.fileId}: ${event.progress}%`);
      break;
    case 'file:upload:complete':
      console.log('Upload complete:', event.metadata);
      break;
    case 'file:download:progress':
      console.log(`Download ${event.fileId}: ${event.progress}%`);
      break;
    case 'storage:quota:warning':
      console.warn(`Storage at ${(event.used / event.total) * 100}%`);
      break;
  }
});
```

---

## 🔧 Storage Backends

### IndexedDB (Local)

**Best for:** Offline-first, caching, temporary files

```typescript
import { IndexedDBProvider } from '@/lib/filesystem';

const provider = new IndexedDBProvider(500 * 1024 * 1024); // 500MB limit
await provider.initialize();

fileSystem.registerProvider('indexeddb', provider);
```

**Capabilities:**
- ✅ No authentication required
- ✅ Instant access
- ✅ Works offline
- ❌ Limited storage (browser-dependent)
- ❌ Not shared between devices

### ICP (Internet Computer)

**Best for:** Permanent storage, decentralization, content addressing

```typescript
import { createICPStorageProvider } from '@/lib/filesystem';

const provider = createICPStorageProvider(
  'your-canister-id',
  'https://ic0.app'
);
await provider.initialize(identity);

fileSystem.registerProvider('icp', provider);
```

**Capabilities:**
- ✅ Decentralized & permanent
- ✅ Content-addressed (CID)
- ✅ Large file support (chunked)
- ✅ Public URLs available
- ❌ Requires authentication
- ❌ Costs cycles

---

## 📁 File Categories

Categories help organize files and apply appropriate storage policies:

| Category | Description | Default Backend |
|----------|-------------|-----------------|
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

---

## 🔄 Sync Behavior

### Auto-Sync

When enabled, files uploaded to IndexedDB are automatically synced to the configured remote backend:

```typescript
const fileSystem = new FileSystem({
  sync: {
    enabled: true,
    autoSync: true,
    syncInterval: 30000, // Check every 30s
    retryAttempts: 3,
    retryDelay: 1000,
  },
});
```

### Manual Sync

```typescript
// Sync all pending files
await fileSystem.sync();

// Start/stop auto-sync
fileSystem.startAutoSync();
fileSystem.stopAutoSync();
```

### Sync Status

Files have a `syncStatus` field:
- `pending` - Waiting to sync
- `synced` - Successfully synced
- `conflict` - Conflict detected (needs resolution)

---

## 💾 Caching

### Memory Cache

Frequently accessed files are cached in memory:

```typescript
const fileSystem = new FileSystem({
  cache: {
    enabled: true,
    maxCacheSize: 100 * 1024 * 1024, // 100MB
    maxCacheAge: 24 * 60 * 60 * 1000, // 24 hours
    preloading: false,
  },
});
```

### Local Cache (IndexedDB)

Files downloaded from remote are automatically cached locally:

```typescript
// Download will cache locally for future use
const blob = await fileSystem.download(fileId, {
  preferLocal: true, // Use cache if available
});
```

### Clear Cache

```typescript
// Clear memory cache and IndexedDB
await fileSystem.clearCache();

// Cleanup old entries
await fileSystem.cleanup();
```

---

## 📊 Storage Quotas

### Check Usage

```typescript
const stats = await fileSystem.getStats();

console.log({
  totalFiles: stats.totalFiles,
  localFiles: stats.localFiles,
  syncedFiles: stats.syncedFiles,
  pendingFiles: stats.pendingFiles,
  cacheSize: stats.cacheSize,
  storageUsage: stats.storageUsage,
});
```

### Handle Quota Warnings

```typescript
fileSystem.subscribe((event) => {
  if (event.type === 'storage:quota:warning') {
    const percent = (event.used / event.total) * 100;
    showNotification(`Storage ${percent.toFixed(0)}% full`);
  }
});
```

---

## 🛡️ Error Handling

```typescript
import { FileSystemError } from '@/lib';

try {
  await fileSystem.upload(file);
} catch (error) {
  if (error instanceof FileSystemError) {
    switch (error.code) {
      case 'STORAGE_FULL':
        console.error('Storage quota exceeded');
        break;
      case 'FILE_TOO_LARGE':
        console.error('File exceeds size limit');
        break;
      case 'FILE_NOT_FOUND':
        console.error('File not found:', error.fileId);
        break;
      case 'BACKEND_UNAVAILABLE':
        console.error('Storage backend not available');
        break;
    }
  }
}
```

---

## 🧪 Examples

### Avatar Upload with Preview

```typescript
import { fileSystem, FILE_CATEGORIES, formatFileSize } from '@/lib';

async function uploadAvatar(file: File) {
  // Validate
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Avatar must be under 10MB');
  }

  // Upload
  const metadata = await fileSystem.upload(file, {
    category: FILE_CATEGORIES.AVATAR,
    backend: 'icp',
    metadata: {
      type: 'profile',
    },
    onProgress: (p) => updateProgressBar(p),
  });

  // Get public URL
  const publicUrl = await fileSystem.getPublicUrl(metadata.id);
  
  return { metadata, publicUrl };
}
```

### Batch Upload

```typescript
import { fileSystem } from '@/lib';

async function uploadFiles(files: File[]) {
  const results = await Promise.all(
    files.map(async (file) => {
      try {
        const metadata = await fileSystem.upload(file, {
          category: 'content',
        });
        return { success: true, metadata };
      } catch (error) {
        return { success: false, error, file };
      }
    })
  );

  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  
  return { successful, failed };
}
```

### Cancelable Upload

```typescript
import { fileSystem } from '@/lib';

const controller = new AbortController();

// Start upload
const uploadPromise = fileSystem.upload(file, {
  abortSignal: controller.signal,
  onProgress: (p) => console.log(`${p}%`),
});

// Cancel after 5 seconds
setTimeout(() => controller.abort(), 5000);

try {
  const metadata = await uploadPromise;
} catch (error) {
  if (error.name === 'AbortError') {
    console.log('Upload cancelled');
  }
}
```

---

## 📈 Best Practices

1. **Always use categories** - Helps with organization and storage policies
2. **Enable auto-sync** - Ensures local files are backed up
3. **Handle quota warnings** - Notify users when storage is full
4. **Use progress callbacks** - Provide feedback for large uploads
5. **Cache appropriately** - Don't cache sensitive files locally
6. **Clean up temp files** - Regularly delete files in `temp` category

---

## 🔮 Future Enhancements

- [ ] Supabase Storage provider
- [ ] IPFS provider
- [ ] File versioning
- [ ] Conflict resolution UI
- [ ] Compression for uploads
- [ ] Image/video optimization
- [ ] Virus scanning integration

---

## 📚 Related

- [Module Boundaries](./MODULE_BOUNDARIES.md)
- [Offline Architecture](./OFFLINE_ARCHITECTURE.md)
- [ICP Integration](./ICP_INTEGRATION.md)
