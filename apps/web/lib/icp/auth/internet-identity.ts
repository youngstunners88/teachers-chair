// lib/icp/auth/internet-identity.ts
// Internet Identity authentication integration

import { AuthClient } from '@dfinity/auth-client';
import { Identity } from '@dfinity/agent';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const II_CANISTER_ID = process.env.NEXT_PUBLIC_II_CANISTER_ID || 'rdmx6-jaaaa-aaaaa-aaadq-cai';
const MAX_TTL = 7 * 24 * 60 * 60 * 1000 * 1000 * 1000; // 7 days in nanoseconds

export interface AuthState {
  isAuthenticated: boolean;
  identity: Identity | null;
  principal: string | null;
  isLoading: boolean;
  error: string | null;
}

export type AuthCallback = (state: AuthState) => void;

class ICPAuthManager {
  private authClient: AuthClient | null = null;
  private callbacks: AuthCallback[] = [];
  private state: AuthState = {
    isAuthenticated: false,
    identity: null,
    principal: null,
    isLoading: true,
    error: null,
  };

  constructor() {
    this.init();
  }

  private async init() {
    try {
      this.authClient = await AuthClient.create({
        idleOptions: {
          disableIdle: true,
          disableDefaultIdleCallback: true,
        },
      });

      const isAuthenticated = await this.authClient.isAuthenticated();
      
      if (isAuthenticated) {
        const identity = this.authClient.getIdentity();
        const principal = identity.getPrincipal().toString();
        
        this.updateState({
          isAuthenticated: true,
          identity,
          principal,
          isLoading: false,
          error: null,
        });
      } else {
        this.updateState({
          isAuthenticated: false,
          identity: null,
          principal: null,
          isLoading: false,
          error: null,
        });
      }
    } catch (error) {
      this.updateState({
        isAuthenticated: false,
        identity: null,
        principal: null,
        isLoading: false,
        error: 'Failed to initialize authentication',
      });
    }
  }

  private updateState(newState: Partial<AuthState>) {
    this.state = { ...this.state, ...newState };
    this.callbacks.forEach(cb => cb(this.state));
  }

  subscribe(callback: AuthCallback): () => void {
    this.callbacks.push(callback);
    callback(this.state);
    
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
    };
  }

  getState(): AuthState {
    return this.state;
  }

  async login(): Promise<void> {
    if (!this.authClient) {
      throw new Error('Auth client not initialized');
    }

    this.updateState({ isLoading: true, error: null });

    return new Promise((resolve, reject) => {
      const iiUrl = process.env.NEXT_PUBLIC_DFX_NETWORK === 'ic'
        ? `https://${II_CANISTER_ID}.ic0.app`
        : `http://${II_CANISTER_ID}.localhost:8000`;

      this.authClient!.login({
        identityProvider: iiUrl,
        maxTimeToLive: BigInt(MAX_TTL),
        onSuccess: () => {
          const identity = this.authClient!.getIdentity();
          const principal = identity.getPrincipal().toString();
          
          this.updateState({
            isAuthenticated: true,
            identity,
            principal,
            isLoading: false,
            error: null,
          });
          
          resolve();
        },
        onError: (error) => {
          this.updateState({
            isAuthenticated: false,
            identity: null,
            principal: null,
            isLoading: false,
            error: 'Login failed',
          });
          
          reject(error);
        },
      });
    });
  }

  async logout(): Promise<void> {
    if (!this.authClient) {
      throw new Error('Auth client not initialized');
    }

    await this.authClient.logout();
    
    this.updateState({
      isAuthenticated: false,
      identity: null,
      principal: null,
      isLoading: false,
      error: null,
    });
  }

  getIdentity(): Identity | null {
    return this.state.identity;
  }

  isAuthenticated(): boolean {
    return this.state.isAuthenticated;
  }
}

// Singleton instance
const authManager = new ICPAuthManager();

export function getAuthManager(): ICPAuthManager {
  return authManager;
}

// React hook
export function useICPAuth() {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    identity: null,
    principal: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const unsubscribe = authManager.subscribe(setState);
    return unsubscribe;
  }, []);

  const login = useCallback(async () => {
    await authManager.login();
  }, []);

  const logout = useCallback(async () => {
    await authManager.logout();
  }, []);

  return {
    ...state,
    login,
    logout,
  };
}

// HOC for protecting routes
export function withICPAuth<P extends object>(
  Component: React.ComponentType<P>
): React.ComponentType<P> {
  return function ProtectedRoute(props: P) {
    const { isAuthenticated, isLoading } = useICPAuth();
    const router = useRouter();

    useEffect(() => {
      if (!isLoading && !isAuthenticated) {
        router.push('/login');
      }
    }, [isAuthenticated, isLoading, router]);

    if (isLoading) {
      return <div>Loading...</div>;
    }

    if (!isAuthenticated) {
      return null;
    }

    return <Component {...props} />;
  };
}
