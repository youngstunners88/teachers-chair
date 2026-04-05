/**
 * File System Manager
 * 
 * Unified file storage layer that orchestrates multiple storage backends:
 * - IndexedDB (local/offline)
 * - ICP (decentralized)
 * - Supabase (cloud)
 * - External URLs
 * 
 * Features:
 * - Automatic backend selection
 * - Transparent syncing between local and remote
 * - Progress tracking for all operations
 * - LRU cache management
 * - Conflict resolution
 */

import {
  type StorageProvider,
  type FileMetadata,
  type FileSystemConfig,
  type UploadOptions,
  type DownloadOptions,
  type ListOptions,
  type StorageBackend,
  type FileSystemEvent,
  type FileSystemEventHandler,
  FileSystemError,
} from './types';
import { IndexedDBProvider } from './providers/indexeddb';
import { ICPStorageProvider } from './providers/icp';

// =============================================================================
// FILE SYSTEM MANAGER
// =============================================================================

export class FileSystem {
  private providers = new Map<StorageBackend, StorageProvider>();
  private config: FileSystemConfig;
  private subscribers = new Set<FileSystemEventHandler>();
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private cache = new Map<string, { blob: Blob; accessedAt: number }>();

  constructor(config: Partial<FileSystemConfig> = {}) {
    this.config = {
      defaultBackend: 'indexeddb',
      backends: {},
      sync: {
        enabled: true,
        autoSync: true,
        syncInterval: 30000, // 30 seconds
        retryAttempts: 3,
        retryDelay: 1000,
      },
      cache: {
        enabled: true,
        maxCacheSize: 100 * 1024 * 1024, // 100MB
        maxCacheAge: 24 * 60 * 60 * 1000, // 24 hours
        preloading: false,
      },
      chunking: {
        enabled: true,
        chunkSize: 5 * 1024 * 1024, // 5MB
        parallelUploads: 3,
      },
      ...config,
    };
  }

  // =============================================================================
  // INITIALIZATION
  // =============================================================================

  async initialize(): Promise<void> {
    // Initialize IndexedDB (always available)
    const indexedDB = new IndexedDBProvider();
    if (indexedDB.isAvailable()) {
      await indexedDB.initialize();
      this.providers.set('indexeddb', indexedDB);
    }

    // Initialize ICP if configured
    if (this.config.backends.icp) {
      const icp = new ICPStorageProvider(this.config.backends.icp);
      await icp.initialize();
      if (icp.isAvailable()) {
        this.providers.set('icp', icp);
      }
    }

    // Start auto-sync if enabled
    if (this.config.sync.enabled && this.config.sync.autoSync) {
      this.startAutoSync();
    }

    console.log('[FileSystem] Initialized with providers:', Array.from(this.providers.keys()));
  }

  registerProvider(backend: StorageBackend, provider: StorageProvider): void {
    this.providers.set(backend, provider);
  }

  getProvider(backend?: StorageBackend): StorageProvider {
    const target = backend || this.config.defaultBackend;
    const provider = this.providers.get(target);
    if (!provider) {
      throw new FileSystemError(
        `Storage backend not available: ${target}`,
        'BACKEND_UNAVAILABLE'
      );
    }
    return provider;
  }

  // =============================================================================
  // UPLOAD OPERATIONS
  // =============================================================================

  async upload(
    file: File,
    options: UploadOptions = {}
  ): Promise<FileMetadata> {
    const backend = options.backend || this.config.defaultBackend;
    const provider = this.getProvider(backend);

    const fileId = `file_${crypto.randomUUID()}`;

    // Emit start event
    this.emit({ type: 'file:upload:start', fileId });

    try {
      const metadata = await provider.upload(file, {
        id: fileId,
        category: options.category,
        ownerId: 'current-user', // TODO: Get from auth
        custom: options.metadata,
      }, (progress) => {
        this.emit({ type: 'file:upload:progress', fileId, progress });
        options.onProgress?.(progress);
      });

      // Also save to IndexedDB for local cache if uploading to remote
      if (backend !== 'indexeddb') {
        const localProvider = this.getProvider('indexeddb');
        try {
          await localProvider.upload(file, {
            ...metadata,
            backend,
            remoteUrl: metadata.remoteUrl,
            status: 'synced',
          });
        } catch (error) {
          console.warn('[FileSystem] Failed to cache locally:', error);
        }
      }

      this.emit({ type: 'file:upload:complete', fileId, metadata });
      return metadata;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.emit({ type: 'file:upload:error', fileId, error: message });
      throw error;
    }
  }

  async uploadBlob(
    blob: Blob,
    name: string,
    options: UploadOptions = {}
  ): Promise<FileMetadata> {
    const file = new File([blob], name, { type: blob.type });
    return this.upload(file, options);
  }

  // =============================================================================
  // DOWNLOAD OPERATIONS
  // =============================================================================

  async download(
    fileId: string,
    options: DownloadOptions = {}
  ): Promise<Blob> {
    // Check memory cache first
    const cached = this.cache.get(fileId);
    if (cached && this.config.cache.enabled) {
      cached.accessedAt = Date.now();
      return cached.blob;
    }

    // Try local provider first if preferred
    if (options.preferLocal !== false) {
      try {
        const localProvider = this.getProvider('indexeddb');
        const localMetadata = await localProvider.getMetadata(fileId);
        
        if (localMetadata) {
          const blob = await localProvider.download(fileId, options.onProgress);
          this.addToCache(fileId, blob);
          this.emit({ type: 'file:download:complete', fileId, blob });
          return blob;
        }
      } catch {
        // Continue to remote
      }
    }

    // Get metadata to determine backend
    const metadata = await this.getMetadata(fileId);
    if (!metadata) {
      throw new FileSystemError(`File not found: ${fileId}`, 'FILE_NOT_FOUND', fileId);
    }

    // Download from appropriate backend
    const provider = this.getProvider(metadata.backend);
    
    this.emit({ type: 'file:download:start', fileId });

    try {
      const blob = await provider.download(fileId, (progress) => {
        this.emit({ type: 'file:download:progress', fileId, progress });
        options.onProgress?.(progress);
      });

      // Cache locally
      if (this.config.cache.enabled && metadata.backend !== 'indexeddb') {
        const localProvider = this.getProvider('indexeddb');
        try {
          await localProvider.upload(
            new File([blob], metadata.originalName, { type: metadata.mimeType }),
            { ...metadata, status: 'synced' }
          );
        } catch (error) {
          console.warn('[FileSystem] Failed to cache download:', error);
        }
      }

      this.addToCache(fileId, blob);
      this.emit({ type: 'file:download:complete', fileId, blob });
      return blob;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.emit({ type: 'file:download:error', fileId, error: message });
      throw error;
    }
  }

  async downloadUrl(fileId: string): Promise<string> {
    const blob = await this.download(fileId);
    return URL.createObjectURL(blob);
  }

  // =============================================================================
  // DELETE OPERATIONS
  // =============================================================================

  async delete(fileId: string, allBackends: boolean = true): Promise<void> {
    // Delete from all backends if requested
    if (allBackends) {
      for (const [backend, provider] of this.providers) {
        try {
          if (await provider.exists(fileId)) {
            await provider.delete(fileId);
          }
        } catch (error) {
          console.warn(`[FileSystem] Failed to delete from ${backend}:`, error);
        }
      }
    } else {
      // Delete from primary backend only
      const metadata = await this.getMetadata(fileId);
      if (metadata) {
        const provider = this.getProvider(metadata.backend);
        await provider.delete(fileId);
      }
    }

    // Clear from cache
    this.cache.delete(fileId);
    
    this.emit({ type: 'file:delete', fileId });
  }

  // =============================================================================
  // QUERY OPERATIONS
  // =============================================================================

  async getMetadata(fileId: string): Promise<FileMetadata | null> {
    // Try all providers
    for (const [backend, provider] of this.providers) {
      try {
        const metadata = await provider.getMetadata(fileId);
        if (metadata) return metadata;
      } catch {
        // Continue to next provider
      }
    }
    return null;
  }

  async exists(fileId: string): Promise<boolean> {
    const metadata = await this.getMetadata(fileId);
    return !!metadata;
  }

  async list(options: ListOptions = {}): Promise<FileMetadata[]> {
    // Merge results from all providers
    const allFiles = new Map<string, FileMetadata>();

    for (const [backend, provider] of this.providers) {
      try {
        const files = await provider.list(options);
        for (const file of files) {
          // Prefer remote backends over local
          const existing = allFiles.get(file.id);
          if (!existing || file.backend !== 'indexeddb') {
            allFiles.set(file.id, file);
          }
        }
      } catch (error) {
        console.warn(`[FileSystem] Failed to list from ${backend}:`, error);
      }
    }

    return Array.from(allFiles.values());
  }

  async getPublicUrl(fileId: string, expiresIn?: number): Promise<string | null> {
    const metadata = await this.getMetadata(fileId);
    if (!metadata) return null;

    const provider = this.getProvider(metadata.backend);
    return provider.getPublicUrl(fileId, expiresIn);
  }

  // =============================================================================
  // SYNC OPERATIONS
  // =============================================================================

  async sync(): Promise<void> {
    if (!this.config.sync.enabled) return;

    const localProvider = this.getProvider('indexeddb');
    const pendingFiles = await localProvider.list({ status: 'local' });

    for (const file of pendingFiles) {
      try {
        // Find remote provider
        const remoteBackend: StorageBackend = file.backend === 'indexeddb' 
          ? 'icp' // Default to ICP
          : file.backend;
        
        const remoteProvider = this.providers.get(remoteBackend);
        if (!remoteProvider) continue;

        // Download from local
        const blob = await localProvider.download(file.id);

        // Upload to remote
        const remoteFile = new File([blob], file.originalName, { type: file.mimeType });
        await remoteProvider.upload(remoteFile, {
          ...file,
          backend: remoteBackend,
        });

        // Update local status
        await localProvider.updateMetadata(file.id, {
          status: 'synced',
          syncStatus: 'synced',
        });

        this.emit({ type: 'file:sync:complete', fileId: file.id });
      } catch (error) {
        console.error(`[FileSystem] Sync failed for ${file.id}:`, error);
        
        await localProvider.updateMetadata(file.id, {
          status: 'error',
          error: error instanceof Error ? error.message : 'Sync failed',
        });
      }
    }
  }

  startAutoSync(): void {
    if (this.syncInterval) return;
    
    this.syncInterval = setInterval(() => {
      this.sync().catch(console.error);
    }, this.config.sync.syncInterval);
  }

  stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  // =============================================================================
  // CACHE OPERATIONS
  // =============================================================================

  private addToCache(fileId: string, blob: Blob): void {
    if (!this.config.cache.enabled) return;

    // Check cache size
    const currentSize = Array.from(this.cache.values())
      .reduce((sum, item) => sum + item.blob.size, 0);
    
    if (currentSize + blob.size > this.config.cache.maxCacheSize) {
      this.evictFromCache(blob.size);
    }

    this.cache.set(fileId, { blob, accessedAt: Date.now() });
  }

  private evictFromCache(requiredSpace: number): void {
    const entries = Array.from(this.cache.entries())
      .sort((a, b) => a[1].accessedAt - b[1].accessedAt);

    let freed = 0;
    for (const [fileId, item] of entries) {
      if (freed >= requiredSpace) break;
      this.cache.delete(fileId);
      freed += item.blob.size;
    }
  }

  async clearCache(): Promise<void> {
    this.cache.clear();
    
    // Also clear IndexedDB cache
    try {
      const localProvider = this.getProvider('indexeddb') as IndexedDBProvider;
      await localProvider.clear();
    } catch (error) {
      console.error('[FileSystem] Failed to clear cache:', error);
    }
  }

  // =============================================================================
  // EVENT HANDLING
  // =============================================================================

  subscribe(handler: FileSystemEventHandler): () => void {
    this.subscribers.add(handler);
    return () => this.subscribers.delete(handler);
  }

  private emit(event: FileSystemEvent): void {
    for (const handler of this.subscribers) {
      try {
        handler(event);
      } catch (error) {
        console.error('[FileSystem] Event handler error:', error);
      }
    }
  }

  // =============================================================================
  // UTILITIES
  // =============================================================================

  async getStats(): Promise<{
    totalFiles: number;
    localFiles: number;
    syncedFiles: number;
    pendingFiles: number;
    cacheSize: number;
    storageUsage: number;
  }> {
    const allFiles = await this.list();
    const localProvider = this.getProvider('indexeddb');
    const storageUsage = await (localProvider as IndexedDBProvider).getUsage();

    return {
      totalFiles: allFiles.length,
      localFiles: allFiles.filter(f => f.status === 'local').length,
      syncedFiles: allFiles.filter(f => f.status === 'synced').length,
      pendingFiles: allFiles.filter(f => f.status === 'uploading').length,
      cacheSize: this.cache.size,
      storageUsage,
    };
  }

  async cleanup(): Promise<void> {
    // Stop auto-sync
    this.stopAutoSync();

    // Clear old cache entries
    const cutoff = Date.now() - this.config.cache.maxCacheAge;
    for (const [fileId, item] of this.cache) {
      if (item.accessedAt < cutoff) {
        this.cache.delete(fileId);
      }
    }

    // Cleanup IndexedDB
    try {
      const localProvider = this.getProvider('indexeddb') as IndexedDBProvider;
      await localProvider.cleanup(this.config.cache.maxCacheAge);
    } catch (error) {
      console.error('[FileSystem] Cleanup error:', error);
    }
  }
}

// =============================================================================
// SINGLETON INSTANCE
// =============================================================================

export const fileSystem = new FileSystem();

// =============================================================================
// HOOKS
// =============================================================================

export function useFileSystem() {
  return fileSystem;
}
