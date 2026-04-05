/**
 * File System Types
 * 
 * Core type definitions for the unified file storage layer.
 * Supports multiple backends: IndexedDB, ICP, Supabase, and external URLs.
 */

// =============================================================================
// CORE FILE TYPES
// =============================================================================

export type FileStatus = 
  | 'local'        // Only in IndexedDB
  | 'uploading'    // Currently uploading
  | 'synced'       // In both IndexedDB and remote
  | 'downloading'  // Currently downloading
  | 'error';       // Error state

export type StorageBackend = 
  | 'indexeddb'    // Local IndexedDB
  | 'icp'          // Internet Computer canister
  | 'supabase'     // Supabase Storage
  | 'external'     // External URL (S3, CDN, etc.)
  | 'ipfs';        // IPFS decentralized storage

export type FileCategory =
  | 'avatar'       // Avatar images/3D models
  | 'content'      // Educational content
  | 'lesson'       // Lesson materials
  | 'video'        // Video files
  | 'audio'        // Audio files
  | 'document'     // Documents (PDF, DOC, etc.)
  | 'image'        // Images
  | 'recording'    // Session recordings
  | 'export'       // Exported data
  | 'temp';        // Temporary files

export interface FileMetadata {
  id: string;
  name: string;
  originalName: string;
  mimeType: string;
  size: number;
  category: FileCategory;
  
  // Storage locations
  backend: StorageBackend;
  localUrl?: string;        // blob:// URL for local access
  remoteUrl?: string;       // https:// or ic:// URL
  cid?: string;             // Content identifier (IPFS/ICP)
  
  // Status
  status: FileStatus;
  uploadProgress?: number;
  downloadProgress?: number;
  error?: string;
  
  // Timestamps
  createdAt: number;
  updatedAt: number;
  lastAccessedAt: number;
  
  // Sync
  version: number;
  syncStatus: 'pending' | 'synced' | 'conflict';
  vectorClock: Record<string, number>;
  
  // Ownership
  ownerId: string;
  permissions: FilePermissions;
  
  // Custom metadata
  custom?: Record<string, any>;
}

export interface FilePermissions {
  read: 'public' | 'private' | 'shared';
  write: 'owner' | 'shared' | 'none';
  shareTokens?: string[];   // Tokens for shared access
}

// =============================================================================
// STORAGE INTERFACE
// =============================================================================

export interface StorageProvider {
  readonly id: StorageBackend;
  readonly name: string;
  readonly capabilities: StorageCapabilities;
  
  // Lifecycle
  initialize(): Promise<void>;
  isAvailable(): boolean;
  
  // Operations
  upload(file: File, metadata: Partial<FileMetadata>, onProgress?: (progress: number) => void): Promise<FileMetadata>;
  download(fileId: string, onProgress?: (progress: number) => void): Promise<Blob>;
  delete(fileId: string): Promise<void>;
  exists(fileId: string): Promise<boolean>;
  getMetadata(fileId: string): Promise<FileMetadata | null>;
  updateMetadata(fileId: string, updates: Partial<FileMetadata>): Promise<FileMetadata>;
  
  // Listing
  list(options?: ListOptions): Promise<FileMetadata[]>;
  
  // URLs
  getPublicUrl(fileId: string, expiresIn?: number): Promise<string | null>;
  getSignedUrl(fileId: string, expiresIn?: number): Promise<string | null>;
}

export interface StorageCapabilities {
  maxFileSize: number;          // bytes
  maxTotalSize: number;         // bytes
  supportsStreaming: boolean;
  supportsProgress: boolean;
  supportsPublicUrls: boolean;
  supportsSignedUrls: boolean;
  supportsChunking: boolean;
  requiresAuth: boolean;
}

export interface ListOptions {
  category?: FileCategory;
  status?: FileStatus;
  backend?: StorageBackend;
  ownerId?: string;
  search?: string;
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'updatedAt' | 'size' | 'name';
  sortOrder?: 'asc' | 'desc';
}

// =============================================================================
// FILE SYSTEM OPTIONS
// =============================================================================

export interface FileSystemConfig {
  // Default storage backend
  defaultBackend: StorageBackend;
  
  // Backend configurations
  backends: {
    indexeddb?: IndexedDBConfig;
    icp?: ICPStorageConfig;
    supabase?: SupabaseStorageConfig;
    ipfs?: IPFSConfig;
  };
  
  // Sync settings
  sync: {
    enabled: boolean;
    autoSync: boolean;
    syncInterval: number;       // ms
    retryAttempts: number;
    retryDelay: number;         // ms
  };
  
  // Cache settings
  cache: {
    enabled: boolean;
    maxCacheSize: number;       // bytes
    maxCacheAge: number;        // ms
    preloading: boolean;
  };
  
  // Chunking for large files
  chunking: {
    enabled: boolean;
    chunkSize: number;          // bytes (default 5MB)
    parallelUploads: number;
  };
}

export interface IndexedDBConfig {
  dbName: string;
  version: number;
  maxSize: number;              // bytes
}

export interface ICPStorageConfig {
  canisterId: string;
  host: string;
  maxChunkSize: number;         // bytes
}

export interface SupabaseStorageConfig {
  bucket: string;
  region?: string;
}

export interface IPFSConfig {
  gateway: string;
  pinataKey?: string;
  infuraKey?: string;
}

// =============================================================================
// EVENTS
// =============================================================================

export type FileSystemEvent =
  | { type: 'file:upload:start'; fileId: string }
  | { type: 'file:upload:progress'; fileId: string; progress: number }
  | { type: 'file:upload:complete'; fileId: string; metadata: FileMetadata }
  | { type: 'file:upload:error'; fileId: string; error: string }
  | { type: 'file:download:start'; fileId: string }
  | { type: 'file:download:progress'; fileId: string; progress: number }
  | { type: 'file:download:complete'; fileId: string; blob: Blob }
  | { type: 'file:download:error'; fileId: string; error: string }
  | { type: 'file:delete'; fileId: string }
  | { type: 'file:sync:complete'; fileId: string }
  | { type: 'storage:quota:warning'; used: number; total: number }
  | { type: 'storage:error'; error: string };

export type FileSystemEventHandler = (event: FileSystemEvent) => void;

// =============================================================================
// ERRORS
// =============================================================================

export class FileSystemError extends Error {
  constructor(
    message: string,
    public code: 
      | 'STORAGE_FULL'
      | 'FILE_TOO_LARGE'
      | 'FILE_NOT_FOUND'
      | 'UPLOAD_FAILED'
      | 'DOWNLOAD_FAILED'
      | 'DELETE_FAILED'
      | 'NETWORK_ERROR'
      | 'UNAUTHORIZED'
      | 'INVALID_METADATA'
      | 'BACKEND_UNAVAILABLE',
    public fileId?: string
  ) {
    super(message);
    this.name = 'FileSystemError';
  }
}

// =============================================================================
// UTILITIES
// =============================================================================

export interface FileFilter {
  mimeTypes?: string[];
  extensions?: string[];
  maxSize?: number;
  categories?: FileCategory[];
}

export interface UploadOptions {
  category?: FileCategory;
  backend?: StorageBackend;
  metadata?: Record<string, any>;
  onProgress?: (progress: number) => void;
  abortSignal?: AbortSignal;
}

export interface DownloadOptions {
  preferLocal?: boolean;
  onProgress?: (progress: number) => void;
  abortSignal?: AbortSignal;
}
