/**
 * IndexedDB Storage Provider
 * 
 * Local storage implementation using IndexedDB.
 * Used for offline-first file storage and caching.
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import {
  type StorageProvider,
  type FileMetadata,
  type ListOptions,
  type StorageCapabilities,
  type StorageBackend,
  FileSystemError,
} from '../types';

// =============================================================================
// DATABASE SCHEMA
// =============================================================================

interface FileSystemDB extends DBSchema {
  files: {
    key: string;
    value: FileMetadata;
    indexes: {
      'by-category': string;
      'by-status': string;
      'by-backend': string;
      'by-updated': number;
      'by-owner': string;
    };
  };
  blobs: {
    key: string;
    value: {
      id: string;
      blob: Blob;
      accessedAt: number;
    };
  };
}

// =============================================================================
// INDEXEDDB PROVIDER
// =============================================================================

const DB_NAME = 'teacher-chair-filesystem';
const DB_VERSION = 1;
const DEFAULT_MAX_SIZE = 500 * 1024 * 1024; // 500MB

export class IndexedDBProvider implements StorageProvider {
  readonly id: StorageBackend = 'indexeddb';
  readonly name = 'IndexedDB Storage';
  
  readonly capabilities: StorageCapabilities = {
    maxFileSize: 100 * 1024 * 1024, // 100MB per file
    maxTotalSize: DEFAULT_MAX_SIZE,
    supportsStreaming: false,
    supportsProgress: true,
    supportsPublicUrls: false,
    supportsSignedUrls: false,
    supportsChunking: false,
    requiresAuth: false,
  };

  private db: IDBPDatabase<FileSystemDB> | null = null;
  private maxSize: number;

  constructor(maxSize: number = DEFAULT_MAX_SIZE) {
    this.maxSize = maxSize;
  }

  async initialize(): Promise<void> {
    this.db = await openDB<FileSystemDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Files metadata store
        if (!db.objectStoreNames.contains('files')) {
          const fileStore = db.createObjectStore('files', { keyPath: 'id' });
          fileStore.createIndex('by-category', 'category');
          fileStore.createIndex('by-status', 'status');
          fileStore.createIndex('by-backend', 'backend');
          fileStore.createIndex('by-updated', 'updatedAt');
          fileStore.createIndex('by-owner', 'ownerId');
        }

        // Blobs store
        if (!db.objectStoreNames.contains('blobs')) {
          db.createObjectStore('blobs', { keyPath: 'id' });
        }
      },
    });

    console.log('[IndexedDBProvider] Initialized');
  }

  isAvailable(): boolean {
    return typeof window !== 'undefined' && 'indexedDB' in window;
  }

  // =============================================================================
  // UPLOAD OPERATIONS
  // =============================================================================

  async upload(
    file: File,
    metadata: Partial<FileMetadata>,
    onProgress?: (progress: number) => void
  ): Promise<FileMetadata> {
    if (!this.db) throw new FileSystemError('Database not initialized', 'BACKEND_UNAVAILABLE');

    // Check quota
    const usage = await this.getUsage();
    if (usage + file.size > this.maxSize) {
      throw new FileSystemError('Storage quota exceeded', 'STORAGE_FULL');
    }

    const fileId = metadata.id || `local_${crypto.randomUUID()}`;
    
    // Report initial progress
    onProgress?.(0);

    // Store blob
    await this.db.put('blobs', {
      id: fileId,
      blob: file,
      accessedAt: Date.now(),
    });

    onProgress?.(50);

    // Create metadata
    const now = Date.now();
    const fullMetadata: FileMetadata = {
      id: fileId,
      name: metadata.name || file.name,
      originalName: file.name,
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
      category: metadata.category || 'temp',
      backend: 'indexeddb',
      localUrl: URL.createObjectURL(file),
      status: 'local',
      createdAt: now,
      updatedAt: now,
      lastAccessedAt: now,
      version: 1,
      syncStatus: 'pending',
      vectorClock: {},
      ownerId: metadata.ownerId || 'anonymous',
      permissions: metadata.permissions || { read: 'private', write: 'owner' },
      custom: metadata.custom,
    };

    // Store metadata
    await this.db.put('files', fullMetadata);

    onProgress?.(100);

    return fullMetadata;
  }

  // =============================================================================
  // DOWNLOAD OPERATIONS
  // =============================================================================

  async download(
    fileId: string,
    onProgress?: (progress: number) => void
  ): Promise<Blob> {
    if (!this.db) throw new FileSystemError('Database not initialized', 'BACKEND_UNAVAILABLE');

    onProgress?.(0);

    const blobData = await this.db.get('blobs', fileId);
    if (!blobData) {
      throw new FileSystemError(`File not found: ${fileId}`, 'FILE_NOT_FOUND', fileId);
    }

    // Update access time
    blobData.accessedAt = Date.now();
    await this.db.put('blobs', blobData);

    // Update metadata lastAccessedAt
    const metadata = await this.db.get('files', fileId);
    if (metadata) {
      metadata.lastAccessedAt = Date.now();
      await this.db.put('files', metadata);
    }

    onProgress?.(100);

    return blobData.blob;
  }

  // =============================================================================
  // DELETE OPERATIONS
  // =============================================================================

  async delete(fileId: string): Promise<void> {
    if (!this.db) throw new FileSystemError('Database not initialized', 'BACKEND_UNAVAILABLE');

    const metadata = await this.db.get('files', fileId);
    
    // Revoke object URL if exists
    if (metadata?.localUrl) {
      URL.revokeObjectURL(metadata.localUrl);
    }

    // Delete from stores
    await Promise.all([
      this.db.delete('files', fileId),
      this.db.delete('blobs', fileId),
    ]);
  }

  // =============================================================================
  // QUERY OPERATIONS
  // =============================================================================

  async exists(fileId: string): Promise<boolean> {
    if (!this.db) return false;
    const count = await this.db.count('files', fileId);
    return count > 0;
  }

  async getMetadata(fileId: string): Promise<FileMetadata | null> {
    if (!this.db) return null;
    return this.db.get('files', fileId);
  }

  async updateMetadata(
    fileId: string,
    updates: Partial<FileMetadata>
  ): Promise<FileMetadata> {
    if (!this.db) throw new FileSystemError('Database not initialized', 'BACKEND_UNAVAILABLE');

    const existing = await this.db.get('files', fileId);
    if (!existing) {
      throw new FileSystemError(`File not found: ${fileId}`, 'FILE_NOT_FOUND', fileId);
    }

    const updated: FileMetadata = {
      ...existing,
      ...updates,
      id: fileId, // Prevent ID change
      updatedAt: Date.now(),
      version: existing.version + 1,
    };

    await this.db.put('files', updated);
    return updated;
  }

  async list(options: ListOptions = {}): Promise<FileMetadata[]> {
    if (!this.db) return [];

    const tx = this.db.transaction('files', 'readonly');
    const store = tx.objectStore('files');

    let files: FileMetadata[];

    // Use index if filtering by specific field
    if (options.category) {
      files = await store.index('by-category').getAll(options.category);
    } else if (options.status) {
      files = await store.index('by-status').getAll(options.status);
    } else if (options.backend) {
      files = await store.index('by-backend').getAll(options.backend);
    } else if (options.ownerId) {
      files = await store.index('by-owner').getAll(options.ownerId);
    } else {
      files = await store.getAll();
    }

    await tx.done;

    // Apply search filter
    if (options.search) {
      const searchLower = options.search.toLowerCase();
      files = files.filter(f => 
        f.name.toLowerCase().includes(searchLower) ||
        f.originalName.toLowerCase().includes(searchLower)
      );
    }

    // Sort
    const sortBy = options.sortBy || 'updatedAt';
    const sortOrder = options.sortOrder || 'desc';
    files.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    // Apply pagination
    if (options.offset) {
      files = files.slice(options.offset);
    }
    if (options.limit) {
      files = files.slice(0, options.limit);
    }

    return files;
  }

  // =============================================================================
  // URL OPERATIONS
  // =============================================================================

  async getPublicUrl(): Promise<null> {
    // IndexedDB doesn't support public URLs
    return null;
  }

  async getSignedUrl(): Promise<null> {
    // IndexedDB doesn't support signed URLs
    return null;
  }

  // =============================================================================
  // MAINTENANCE OPERATIONS
  // =============================================================================

  async getUsage(): Promise<number> {
    if (!this.db) return 0;

    const blobs = await this.db.getAll('blobs');
    return blobs.reduce((total, blob) => total + blob.blob.size, 0);
  }

  async cleanup(maxAge: number): Promise<number> {
    if (!this.db) return 0;

    const cutoff = Date.now() - maxAge;
    const blobs = await this.db.getAll('blobs');
    const toDelete = blobs.filter(b => b.accessedAt < cutoff);

    for (const blob of toDelete) {
      await this.delete(blob.id);
    }

    return toDelete.length;
  }

  async clear(): Promise<void> {
    if (!this.db) return;

    // Revoke all object URLs
    const files = await this.db.getAll('files');
    for (const file of files) {
      if (file.localUrl) {
        URL.revokeObjectURL(file.localUrl);
      }
    }

    // Clear stores
    await Promise.all([
      this.db.clear('files'),
      this.db.clear('blobs'),
    ]);
  }
}

// =============================================================================
// SINGLETON INSTANCE
// =============================================================================

export const indexedDBProvider = new IndexedDBProvider();
