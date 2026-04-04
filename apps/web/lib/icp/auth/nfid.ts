// lib/icp/nfid.ts
// NFID authentication integration (alternative to Internet Identity)

import { NFID } from '@nfid/embed';
import { Identity } from '@dfinity/agent';

const NFID_APP_NAME = 'Teacher's Chair';
const NFID_LOGO_URL = 'https://your-domain.com/logo.png'; // Update with actual logo

export interface NFIDAuthState {
  isAuthenticated: boolean;
  identity: Identity | null;
  principal: string | null;
  isLoading: boolean;
  error: string | null;
}

export type NFIDAuthCallback = (state: NFIDAuthState) => void;

class NFIDAuthManager {
  private nfid: NFID | null = null;
  private callbacks: NFIDAuthCallback[] = [];
  private state: NFIDAuthState = {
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
      this.nfid = await NFID.init({
        application: {
          name: NFID_APP_NAME,
          logo: NFID_LOGO_URL,
        },
      });

      // Check if already authenticated
      if (this.nfid.isAuthenticated) {
        const identity = this.nfid.getIdentity();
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
      console.error('NFID init error:', error);
      this.updateState({
        isAuthenticated: false,
        identity: null,
        principal: null,
        isLoading: false,
        error: 'Failed to initialize NFID',
      });
    }
  }

  private updateState(newState: Partial<NFIDAuthState>) {
    this.state = { ...this.state, ...newState };
    this.callbacks.forEach(cb => cb(this.state));
  }

  subscribe(callback: NFIDAuthCallback): () => void {
    this.callbacks.push(callback);
    callback(this.state);
    
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
    };
  }

  getState(): NFIDAuthState {
    return this.state;
  }

  async login(): Promise<void> {
    if (!this.nfid) {
      throw new Error('NFID not initialized');
    }

    this.updateState({ isLoading: true, error: null });

    try {
      const identity = await this.nfid.login({
        // Optional: specify login options
        maxTimeToLive: BigInt(7 * 24 * 60 * 60 * 1000 * 1000 * 1000), // 7 days
      });

      const principal = identity.getPrincipal().toString();
      
      this.updateState({
        isAuthenticated: true,
        identity,
        principal,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('NFID login error:', error);
      this.updateState({
        isAuthenticated: false,
        identity: null,
        principal: null,
        isLoading: false,
        error: 'Login failed. Please try again.',
      });
      throw error;
    }
  }

  async logout(): Promise<void> {
    if (!this.nfid) {
      throw new Error('NFID not initialized');
    }

    try {
      await this.nfid.logout();
    } catch (error) {
      console.error('NFID logout error:', error);
    }
    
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

// Singleton
const nfidAuthManager = new NFIDAuthManager();

export function getNFIDAuthManager(): NFIDAuthManager {
  return nfidAuthManager;
}

// React hook
export function useNFIDAuth() {
  const [state, setState] = useState<NFIDAuthState>({
    isAuthenticated: false,
    identity: null,
    principal: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const unsubscribe = nfidAuthManager.subscribe(setState);
    return unsubscribe;
  }, []);

  const login = useCallback(async () => {
    await nfidAuthManager.login();
  }, []);

  const logout = useCallback(async () => {
    await nfidAuthManager.logout();
  }, []);

  return {
    ...state,
    login,
    logout,
  };
}

import { useState, useEffect, useCallback } from 'react';
