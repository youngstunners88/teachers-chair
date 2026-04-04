// lib/icp/auth/unified.ts
// Unified authentication supporting both II and NFID

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Identity } from '@dfinity/agent';
import { getAuthManager } from './internet-identity';
import { getNFIDAuthManager } from './nfid';

export type AuthMethod = 'ii' | 'nfid';

export interface UnifiedAuthState {
  isAuthenticated: boolean;
  identity: Identity | null;
  principal: string | null;
  isLoading: boolean;
  error: string | null;
  method: AuthMethod | null;
}

interface UnifiedAuthContextType extends UnifiedAuthState {
  login: (method: AuthMethod) => Promise<void>;
  logout: () => Promise<void>;
  switchMethod: (method: AuthMethod) => void;
}

const UnifiedAuthContext = createContext<UnifiedAuthContextType | undefined>(undefined);

const iiManager = getAuthManager();
const nfidManager = getNFIDAuthManager();

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UnifiedAuthState>({
    isAuthenticated: false,
    identity: null,
    principal: null,
    isLoading: true,
    error: null,
    method: null,
  });

  // Listen to both auth managers
  useEffect(() => {
    const unsubscribeII = iiManager.subscribe((iiState) => {
      if (iiState.isAuthenticated) {
        setState({
          isAuthenticated: true,
          identity: iiState.identity,
          principal: iiState.principal,
          isLoading: iiState.isLoading,
          error: iiState.error,
          method: 'ii',
        });
      }
    });

    const unsubscribeNFID = nfidManager.subscribe((nfidState) => {
      if (nfidState.isAuthenticated) {
        setState({
          isAuthenticated: true,
          identity: nfidState.identity,
          principal: nfidState.principal,
          isLoading: nfidState.isLoading,
          error: nfidState.error,
          method: 'nfid',
        });
      }
    });

    // Check initial state
    const checkAuth = async () => {
      const iiState = iiManager.getState();
      const nfidState = nfidManager.getState();

      if (iiState.isAuthenticated) {
        setState({
          isAuthenticated: true,
          identity: iiState.identity,
          principal: iiState.principal,
          isLoading: false,
          error: null,
          method: 'ii',
        });
      } else if (nfidState.isAuthenticated) {
        setState({
          isAuthenticated: true,
          identity: nfidState.identity,
          principal: nfidState.principal,
          isLoading: false,
          error: null,
          method: 'nfid',
        });
      } else {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };

    checkAuth();

    return () => {
      unsubscribeII();
      unsubscribeNFID();
    };
  }, []);

  const login = useCallback(async (method: AuthMethod) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      if (method === 'ii') {
        await iiManager.login();
      } else {
        await nfidManager.login();
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Authentication failed',
      }));
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    if (state.method === 'ii') {
      await iiManager.logout();
    } else if (state.method === 'nfid') {
      await nfidManager.logout();
    }

    setState({
      isAuthenticated: false,
      identity: null,
      principal: null,
      isLoading: false,
      error: null,
      method: null,
    });
  }, [state.method]);

  const switchMethod = useCallback((method: AuthMethod) => {
    // Logout current method first
    if (state.isAuthenticated) {
      logout();
    }
    // Then login with new method
    login(method);
  }, [state.isAuthenticated, login, logout]);

  return (
    <UnifiedAuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        switchMethod,
      }}
    >
      {children}
    </UnifiedAuthContext.Provider>
  );
}

export function useUnifiedAuth() {
  const context = useContext(UnifiedAuthContext);
  if (context === undefined) {
    throw new Error('useUnifiedAuth must be used within AuthProvider');
  }
  return context;
}
