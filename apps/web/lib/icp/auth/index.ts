// lib/icp/auth/index.ts
// Unified authentication exports

export { 
  useICPAuth, 
  getAuthManager, 
  ICPAuthButton, 
  withICPAuth 
} from './internet-identity';

export { 
  useNFIDAuth, 
  getNFIDAuthManager 
} from './nfid';

export { 
  useUnifiedAuth, 
  AuthProvider, 
  type AuthMethod 
} from './unified';

// Re-export types
export type { AuthState } from './internet-identity';
export type { NFIDAuthState } from './nfid';
export type { UnifiedAuthState } from './unified';
