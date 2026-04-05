/**
 * ICP Storage Provider
 * 
 * Internet Computer canister-based storage for decentralized file storage.
 * Supports chunking for large files and content addressing.
 */

import { Actor, HttpAgent, Identity } from '@dfinity/agent';
import { Principal } from '@dfinity/principal';
import {
  type StorageProvider,
  type FileMetadata,
  type ListOptions,
  type StorageCapabilities,
  type StorageBackend,
  type ICPStorageConfig,
  FileSystemError,
} from '../types';

// =============================================================================
// ICP STORAGE PROVIDER
// =============================================================================

const DEFAULT_CHUNK_SIZE = 2 * 1024 * 1024; // 2MB chunks
const MAX_RETRIES = 3;

export class ICPStorageProvider implements StorageProvider {
  readonly id: StorageBackend = 'icp';
  readonly name = 'ICP Canister Storage';
  
  readonly capabilities: StorageCapabilities = {
    maxFileSize: 50 * 1024 * 1024, // 50MB (with chunking)
    maxTotalSize: 2 * 1024 * 1024 * 1024, // 2GB per canister
    supportsStreaming: true,
    supportsProgress: true,
    supportsPublicUrls: true,
    supportsSignedUrls: false,
    supportsChunking: true,
    requiresAuth: true,
  };

  private config: ICPStorageConfig;
  private agent: HttpAgent | null = null;
  private actor: any = null;
  private identity: Identity | null = null;

  constructor(config: ICPStorageConfig) {
    this.config = {
      maxChunkSize: DEFAULT_CHUNK_SIZE,
      ...config,
    };
  }

  async initialize(identity?: Identity): Promise<void> {
    if (typeof window === 'undefined') return;

    this.identity = identity || null;
    
    this.agent = new HttpAgent({
      host: this.config.host,
      identity: this.identity || undefined,
    });

    // Fetch root key in development
    if (process.env.NODE_ENV !== 'production') {
      await this.agent.fetchRootKey().catch(console.error);
    }

    // Create actor from Candid interface
    this.actor = Actor.createActor(this.getIdlFactory(), {
      agent: this.agent,
      canisterId: this.config.canisterId,
    });

    console.log('[ICPStorageProvider] Initialized with canister:', this.config.canisterId);
  }

  isAvailable(): boolean {
    return typeof window !== 'undefined' && !!this.agent && !!this.actor;
  }

  // =============================================================================
  // UPLOAD OPERATIONS
  // =============================================================================

  async upload(
    file: File,
    metadata: Partial<FileMetadata>,
    onProgress?: (progress: number) => void
  ): Promise<FileMetadata> {
    if (!this.actor) {
      throw new FileSystemError('ICP not initialized', 'BACKEND_UNAVAILABLE');
    }

    // Check file size
    if (file.size > this.capabilities.maxFileSize) {
      throw new FileSystemError(
        `File too large: ${file.size} bytes (max ${this.capabilities.maxFileSize})`,
        'FILE_TOO_LARGE'
      );
    }

    const fileId = metadata.id || `icp_${crypto.randomUUID()}`;
    const chunkSize = this.config.maxChunkSize || DEFAULT_CHUNK_SIZE;
    const totalChunks = Math.ceil(file.size / chunkSize);

    onProgress?.(0);

    try {
      // Initialize upload
      await this.actor.initUpload({
        id: fileId,
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: BigInt(file.size),
        totalChunks: BigInt(totalChunks),
        metadata: metadata.custom || {},
      });

      // Upload chunks
      for (let i = 0; i < totalChunks; i++) {
        const start = i * chunkSize;
        const end = Math.min(start + chunkSize, file.size);
        const chunk = file.slice(start, end);
        const arrayBuffer = await chunk.arrayBuffer();
        const bytes = new Uint8Array(arrayBuffer);

        await this.uploadChunkWithRetry(fileId, i, bytes);

        const progress = ((i + 1) / totalChunks) * 100;
        onProgress?.(progress);
      }

      // Finalize upload
      const cid = await this.actor.finalizeUpload(fileId);

      // Build metadata
      const now = Date.now();
      const fullMetadata: FileMetadata = {
        id: fileId,
        name: metadata.name || file.name,
        originalName: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        category: metadata.category || 'content',
        backend: 'icp',
        remoteUrl: `ic://${this.config.canisterId}/${fileId}`,
        cid: cid,
        status: 'synced',
        createdAt: now,
        updatedAt: now,
        lastAccessedAt: now,
        version: 1,
        syncStatus: 'synced',
        vectorClock: {},
        ownerId: metadata.ownerId || (this.identity ? this.identity.getPrincipal().toText() : 'anonymous'),
        permissions: metadata.permissions || { read: 'private', write: 'owner' },
        custom: metadata.custom,
      };

      return fullMetadata;
    } catch (error) {
      throw new FileSystemError(
        `Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'UPLOAD_FAILED',
        fileId
      );
    }
  }

  private async uploadChunkWithRetry(
    fileId: string,
    chunkIndex: number,
    bytes: Uint8Array
  ): Promise<void> {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        await this.actor.uploadChunk(fileId, BigInt(chunkIndex), Array.from(bytes));
        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        if (attempt < MAX_RETRIES - 1) {
          await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
        }
      }
    }
    
    throw lastError;
  }

  // =============================================================================
  // DOWNLOAD OPERATIONS
  // =============================================================================

  async download(
    fileId: string,
    onProgress?: (progress: number) => void
  ): Promise<Blob> {
    if (!this.actor) {
      throw new FileSystemError('ICP not initialized', 'BACKEND_UNAVAILABLE');
    }

    onProgress?.(0);

    try {
      // Get file info
      const info = await this.actor.getFileInfo(fileId);
      if (!info) {
        throw new FileSystemError(`File not found: ${fileId}`, 'FILE_NOT_FOUND', fileId);
      }

      const totalChunks = Number(info.totalChunks);
      const chunks: Uint8Array[] = [];

      // Download chunks
      for (let i = 0; i < totalChunks; i++) {
        const chunk = await this.downloadChunkWithRetry(fileId, i);
        chunks.push(new Uint8Array(chunk));
        
        const progress = ((i + 1) / totalChunks) * 100;
        onProgress?.(progress);
      }

      // Combine chunks
      const totalSize = chunks.reduce((sum, c) => sum + c.length, 0);
      const combined = new Uint8Array(totalSize);
      let offset = 0;
      for (const chunk of chunks) {
        combined.set(chunk, offset);
        offset += chunk.length;
      }

      return new Blob([combined], { type: info.mimeType });
    } catch (error) {
      throw new FileSystemError(
        `Download failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'DOWNLOAD_FAILED',
        fileId
      );
    }
  }

  private async downloadChunkWithRetry(
    fileId: string,
    chunkIndex: number
  ): Promise<number[]> {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        return await this.actor.downloadChunk(fileId, BigInt(chunkIndex));
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        if (attempt < MAX_RETRIES - 1) {
          await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
        }
      }
    }
    
    throw lastError;
  }

  // =============================================================================
  // DELETE OPERATIONS
  // =============================================================================

  async delete(fileId: string): Promise<void> {
    if (!this.actor) {
      throw new FileSystemError('ICP not initialized', 'BACKEND_UNAVAILABLE');
    }

    try {
      await this.actor.deleteFile(fileId);
    } catch (error) {
      throw new FileSystemError(
        `Delete failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'DELETE_FAILED',
        fileId
      );
    }
  }

  // =============================================================================
  // QUERY OPERATIONS
  // =============================================================================

  async exists(fileId: string): Promise<boolean> {
    if (!this.actor) return false;
    
    try {
      const info = await this.actor.getFileInfo(fileId);
      return !!info;
    } catch {
      return false;
    }
  }

  async getMetadata(fileId: string): Promise<FileMetadata | null> {
    if (!this.actor) return null;
    
    try {
      const info = await this.actor.getFileInfo(fileId);
      if (!info) return null;

      return this.mapICPMetadata(fileId, info);
    } catch {
      return null;
    }
  }

  async updateMetadata(
    fileId: string,
    updates: Partial<FileMetadata>
  ): Promise<FileMetadata> {
    if (!this.actor) {
      throw new FileSystemError('ICP not initialized', 'BACKEND_UNAVAILABLE');
    }

    try {
      await this.actor.updateMetadata(fileId, updates);
      const metadata = await this.getMetadata(fileId);
      if (!metadata) {
        throw new FileSystemError(`File not found: ${fileId}`, 'FILE_NOT_FOUND', fileId);
      }
      return metadata;
    } catch (error) {
      throw new FileSystemError(
        `Update failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'INVALID_METADATA',
        fileId
      );
    }
  }

  async list(options: ListOptions = {}): Promise<FileMetadata[]> {
    if (!this.actor) return [];

    try {
      const files = await this.actor.listFiles({
        owner: options.ownerId ? [options.ownerId] : [],
        category: options.category ? [options.category] : [],
        limit: options.limit ? BigInt(options.limit) : BigInt(100),
        offset: options.offset ? BigInt(options.offset) : BigInt(0),
      });

      return files.map((f: any) => this.mapICPMetadata(f.id, f));
    } catch (error) {
      console.error('[ICPStorageProvider] List failed:', error);
      return [];
    }
  }

  // =============================================================================
  // URL OPERATIONS
  // =============================================================================

  async getPublicUrl(fileId: string): Promise<string | null> {
    // ICP files are accessible via raw HTTP gateway
    return `https://${this.config.canisterId}.raw.ic0.app/files/${fileId}`;
  }

  async getSignedUrl(): Promise<null> {
    // ICP doesn't use signed URLs (uses authentication)
    return null;
  }

  // =============================================================================
// HELPERS
  // =============================================================================

  private mapICPMetadata(fileId: string, info: any): FileMetadata {
    return {
      id: fileId,
      name: info.name,
      originalName: info.name,
      mimeType: info.mimeType,
      size: Number(info.size),
      category: info.category || 'content',
      backend: 'icp',
      remoteUrl: `ic://${this.config.canisterId}/${fileId}`,
      cid: info.cid,
      status: 'synced',
      createdAt: Number(info.createdAt) * 1000,
      updatedAt: Number(info.updatedAt) * 1000,
      lastAccessedAt: Date.now(),
      version: Number(info.version),
      syncStatus: 'synced',
      vectorClock: {},
      ownerId: info.owner.toText(),
      permissions: info.permissions || { read: 'private', write: 'owner' },
      custom: info.metadata,
    };
  }

  private getIdlFactory(): any {
    // Simplified IDL factory - in production, import from .did.js
    return ({ IDL }: { IDL: any }) => {
      return IDL.Service({
        initUpload: IDL.Func(
          [IDL.Record({
            id: IDL.Text,
            name: IDL.Text,
            mimeType: IDL.Text,
            size: IDL.Nat64,
            totalChunks: IDL.Nat64,
            metadata: IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text)),
          })],
          [],
          []
        ),
        uploadChunk: IDL.Func([IDL.Text, IDL.Nat64, IDL.Vec(IDL.Nat8)], [], []),
        finalizeUpload: IDL.Func([IDL.Text], [IDL.Text], []),
        downloadChunk: IDL.Func([IDL.Text, IDL.Nat64], [IDL.Vec(IDL.Nat8)], ['query']),
        getFileInfo: IDL.Func([IDL.Text], [IDL.Opt(IDL.Record({
          name: IDL.Text,
          mimeType: IDL.Text,
          size: IDL.Nat64,
          totalChunks: IDL.Nat64,
          createdAt: IDL.Nat64,
          updatedAt: IDL.Nat64,
          version: IDL.Nat64,
          owner: IDL.Principal,
          cid: IDL.Text,
        }))], ['query']),
        deleteFile: IDL.Func([IDL.Text], [], []),
        listFiles: IDL.Func([IDL.Record({
          owner: IDL.Vec(IDL.Text),
          category: IDL.Vec(IDL.Text),
          limit: IDL.Nat64,
          offset: IDL.Nat64,
        })], [IDL.Vec(IDL.Record({
          id: IDL.Text,
          name: IDL.Text,
          mimeType: IDL.Text,
          size: IDL.Nat64,
          createdAt: IDL.Nat64,
        }))], ['query']),
        updateMetadata: IDL.Func([IDL.Text, IDL.Record({})], [], []),
      });
    };
  }
}

// =============================================================================
// FACTORY
// =============================================================================

export function createICPStorageProvider(
  canisterId: string,
  host: string = 'https://ic0.app'
): ICPStorageProvider {
  return new ICPStorageProvider({ canisterId, host, maxChunkSize: DEFAULT_CHUNK_SIZE });
}
