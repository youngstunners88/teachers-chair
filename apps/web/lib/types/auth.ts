// lib/types/auth.ts
// Authentication types

import { Identity } from '@dfinity/agent';

export interface User {
  principal: string;
  identity: Identity;
  displayName?: string;
  email?: string;
  avatar?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (method: 'ii' | 'nfid') => Promise<void>;
  logout: () => Promise<void>;
}

export type AuthMethod = 'ii' | 'nfid';
