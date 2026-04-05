/**
 * File System Module
 * 
 * Unified file storage layer with multiple backend support.
 * 
 * @example
 * import { fileSystem, StorageBackend } from '@/lib/filesystem';
 * 
 * // Upload a file
 * const metadata = await fileSystem.upload(file, {
 *   category: 'avatar',
 *   backend: StorageBackend.ICP,
 *   onProgress: (p) => console.log(`${p}%`)
 * });
 * 
 * // Download a file
 * const blob = await fileSystem.download(fileId);
 * 
 * // List files
 * const files = await fileSystem.list({ category: 'avatar' });
 */

// =============================================================================
// TYPES
// =============================================================================
export {
  // Enums
  type FileStatus,
  type StorageBackend,
  type FileCategory,
  
  // Core interfaces
  type FileMetadata,
  type FilePermissions,
  type StorageProvider,
  type StorageCapabilities,
  type ListOptions,
  
  // Config
  type FileSystemConfig,
  type IndexedDBConfig,
  type ICPStorageConfig,
  type SupabaseStorageConfig,
  type IPFSConfig,
  
  // Events
  type FileSystemEvent,
  type FileSystemEventHandler,
  
  // Operations
  type UploadOptions,
  type DownloadOptions,
  type FileFilter,
  
  // Errors
  FileSystemError,
} from './types';

// =============================================================================
// FILE SYSTEM MANAGER
// =============================================================================
export {
  FileSystem,
  fileSystem,
  useFileSystem,
} from './filesystem';

// =============================================================================
// PROVIDERS
// =============================================================================
export {
  IndexedDBProvider,
  indexedDBProvider,
} from './providers/indexeddb';

export {
  ICPStorageProvider,
  createICPStorageProvider,
} from './providers/icp';

// =============================================================================
// CONSTANTS
// =============================================================================

export const STORAGE_BACKENDS = {
  INDEXED_DB: 'indexeddb' as const,
  ICP: 'icp' as const,
  SUPABASE: 'supabase' as const,
  EXTERNAL: 'external' as const,
  IPFS: 'ipfs' as const,
};

export const FILE_CATEGORIES = {
  AVATAR: 'avatar' as const,
  CONTENT: 'content' as const,
  LESSON: 'lesson' as const,
  VIDEO: 'video' as const,
  AUDIO: 'audio' as const,
  DOCUMENT: 'document' as const,
  IMAGE: 'image' as const,
  RECORDING: 'recording' as const,
  EXPORT: 'export' as const,
  TEMP: 'temp' as const,
};

// =============================================================================
// UTILITIES
// =============================================================================

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Get file extension from name
 */
export function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2);
}

/**
 * Get MIME type from file extension
 */
export function getMimeType(filename: string): string {
  const ext = getFileExtension(filename).toLowerCase();
  const mimeTypes: Record<string, string> = {
    // Images
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    // Videos
    mp4: 'video/mp4',
    webm: 'video/webm',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    // Audio
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
    m4a: 'audio/mp4',
    // Documents
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    // 3D Models
    glb: 'model/gltf-binary',
    gltf: 'model/gltf+json',
    fbx: 'application/octet-stream',
    obj: 'application/octet-stream',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

/**
 * Validate file against filter
 */
export function validateFile(
  file: File,
  filter: {
    maxSize?: number;
    mimeTypes?: string[];
    extensions?: string[];
  }
): { valid: boolean; error?: string } {
  if (filter.maxSize && file.size > filter.maxSize) {
    return {
      valid: false,
      error: `File too large. Max size: ${formatFileSize(filter.maxSize)}`,
    };
  }

  if (filter.mimeTypes && !filter.mimeTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${filter.mimeTypes.join(', ')}`,
    };
  }

  if (filter.extensions) {
    const ext = getFileExtension(file.name).toLowerCase();
    if (!filter.extensions.includes(ext)) {
      return {
        valid: false,
        error: `Invalid file extension. Allowed: ${filter.extensions.join(', ')}`,
      };
    }
  }

  return { valid: true };
}

/**
 * Generate a unique file ID
 */
export function generateFileId(): string {
  return `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a file from a blob with proper metadata
 */
export function createFileFromBlob(
  blob: Blob,
  name: string,
  type?: string
): File {
  return new File([blob], name, {
    type: type || getMimeType(name),
    lastModified: Date.now(),
  });
}

// =============================================================================
// RE-EXPORT FILE SYSTEM ERROR
// =============================================================================
export { FileSystemError } from './types';
