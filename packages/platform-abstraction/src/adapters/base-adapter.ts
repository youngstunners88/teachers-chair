/**
 * Base Platform Adapter
 * 
 * Abstract base class that all platform adapters should extend.
 * Provides common functionality and enforces interface compliance.
 */

import type {
  IPlatform,
  PlatformConfig,
  PlatformStatus,
  AuthResult,
  BaseCapabilities,
} from '../types/index.js';

/**
 * Base adapter configuration options
 */
export interface BaseAdapterOptions {
  /** Retry attempts for failed requests */
  retryAttempts?: number;
  /** Delay between retries (ms) */
  retryDelay?: number;
  /** Request timeout (ms) */
  timeout?: number;
  /** Enable request logging */
  debug?: boolean;
}

/**
 * Abstract base class for all platform adapters
 */
export abstract class BasePlatformAdapter implements IPlatform {
  protected _status: PlatformStatus = 'disconnected';
  protected _accessToken?: string;
  protected _refreshToken?: string;
  protected _tokenExpiresAt?: number;
  protected options: Required<BaseAdapterOptions>;

  constructor(
    public readonly config: PlatformConfig,
    options: BaseAdapterOptions = {}
  ) {
    this.options = {
      retryAttempts: 3,
      retryDelay: 1000,
      timeout: 30000,
      debug: false,
      ...options,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Abstract Properties (must be implemented by subclasses)
  // ═══════════════════════════════════════════════════════════════════════════════

  abstract readonly capabilities: BaseCapabilities;

  // ═══════════════════════════════════════════════════════════════════════════════
  // Common Implementation
  // ═══════════════════════════════════════════════════════════════════════════════

  get status(): PlatformStatus {
    return this._status;
  }

  /**
   * Check if currently authenticated
   */
  isAuthenticated(): boolean {
    if (!this._accessToken) return false;
    if (this._tokenExpiresAt && Date.now() >= this._tokenExpiresAt) return false;
    return true;
  }

  /**
   * Get current status
   */
  async getStatus(): Promise<PlatformStatus> {
    return this._status;
  }

  /**
   * Refresh authentication
   */
  async refreshAuth(): Promise<AuthResult> {
    if (!this._refreshToken) {
      return {
        success: false,
        error: 'No refresh token available',
      };
    }

    try {
      const result = await this.performTokenRefresh();
      
      if (result.success) {
        this._accessToken = result.accessToken;
        if (result.refreshToken) {
          this._refreshToken = result.refreshToken;
        }
        if (result.expiresAt) {
          this._tokenExpiresAt = result.expiresAt;
        }
        this._status = 'connected';
      }

      return result;
    } catch (error) {
      this._status = 'error';
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Refresh failed',
      };
    }
  }

  /**
   * Disconnect from platform
   */
  async disconnect(): Promise<void> {
    try {
      await this.performDisconnect();
    } catch (error) {
      this.log('Error during disconnect:', error);
    } finally {
      this._accessToken = undefined;
      this._refreshToken = undefined;
      this._tokenExpiresAt = undefined;
      this._status = 'disconnected';
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Abstract Methods (must be implemented by subclasses)
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * Perform authentication
   */
  abstract authenticate(): Promise<AuthResult>;

  /**
   * Perform token refresh (override if platform supports refresh)
   */
  protected abstract performTokenRefresh(): Promise<AuthResult>;

  /**
   * Perform disconnect (override for platform-specific cleanup)
   */
  protected abstract performDisconnect(): Promise<void>;

  // ═══════════════════════════════════════════════════════════════════════════════
  // Utility Methods
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * Make authenticated API request with retry logic
   */
  protected async request<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const attempt = async (retryCount: number): Promise<T> => {
      try {
        const response = await fetch(url, {
          ...options,
          headers: {
            'Authorization': `Bearer ${this._accessToken}`,
            'Content-Type': 'application/json',
            ...options.headers,
          },
          signal: AbortSignal.timeout(this.options.timeout),
        });

        if (!response.ok) {
          if (response.status === 401 && retryCount < this.options.retryAttempts) {
            // Token might be expired, try to refresh
            const refreshResult = await this.refreshAuth();
            if (refreshResult.success) {
              return attempt(retryCount + 1);
            }
          }
          
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json() as T;
      } catch (error) {
        if (retryCount < this.options.retryAttempts) {
          this.log(`Request failed, retrying (${retryCount + 1}/${this.options.retryAttempts})...`);
          await this.delay(this.options.retryDelay * (retryCount + 1));
          return attempt(retryCount + 1);
        }
        throw error;
      }
    };

    return attempt(0);
  }

  /**
   * Make unauthenticated API request
   */
  protected async publicRequest<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: AbortSignal.timeout(this.options.timeout),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json() as T;
  }

  /**
   * Set authentication tokens
   */
  protected setAuth(
    accessToken: string,
    refreshToken?: string,
    expiresIn?: number
  ): void {
    this._accessToken = accessToken;
    this._refreshToken = refreshToken;
    
    if (expiresIn) {
      this._tokenExpiresAt = Date.now() + expiresIn * 1000;
    }

    this._status = 'connected';
  }

  /**
   * Delay helper
   */
  protected delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Log helper
   */
  protected log(...args: unknown[]): void {
    if (this.options.debug) {
      console.log(`[${this.config.name}]`, ...args);
    }
  }

  /**
   * Error helper
   */
  protected error(...args: unknown[]): void {
    console.error(`[${this.config.name}]`, ...args);
  }
}
