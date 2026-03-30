/**
 * Feature Flags - Teacher's Command Center v7
 * Phase 1 (Launch) vs Phase 2 (ICP Funding)
 */

import { FeatureFlags, DEFAULT_FEATURE_FLAGS } from '@/packages/shared/src/types/platform';

// Environment-based feature flag configuration
const getEnvironmentFlags = (): Partial<FeatureFlags> => {
  const env = process.env.NEXT_PUBLIC_ENVIRONMENT || 'development';
  
  switch (env) {
    case 'production':
      return {
        // Phase 1: All enabled for launch
        phase1LiveStudio: true,
        phase1CanvaPlugin: true,
        phase1SkoolPlugin: true,
        phase1TwinklPlugin: true,
        phase1PinterestPlugin: true,
        phase1SocialShare: true,
        phase1AiAgents: true,
        
        // Phase 2: Disabled until traction
        phase2FundingPool: false,
        phase2Governance: false,
        phase2CkUsdc: false,
      };
    
    case 'staging':
      return {
        // Test Phase 2 features in staging
        phase1LiveStudio: true,
        phase1CanvaPlugin: true,
        phase1SkoolPlugin: true,
        phase1TwinklPlugin: true,
        phase1PinterestPlugin: true,
        phase1SocialShare: true,
        phase1AiAgents: true,
        phase2FundingPool: true,
        phase2Governance: true,
        phase2CkUsdc: true,
      };
    
    case 'development':
    default:
      return {
        // Enable all for local dev
        phase1LiveStudio: true,
        phase1CanvaPlugin: true,
        phase1SkoolPlugin: true,
        phase1TwinklPlugin: true,
        phase1PinterestPlugin: true,
        phase1SocialShare: true,
        phase1AiAgents: true,
        phase2FundingPool: process.env.NEXT_PUBLIC_ENABLE_PHASE2 === 'true',
        phase2Governance: process.env.NEXT_PUBLIC_ENABLE_PHASE2 === 'true',
        phase2CkUsdc: process.env.NEXT_PUBLIC_ENABLE_PHASE2 === 'true',
      };
  }
};

// Merge with defaults
export const featureFlags: FeatureFlags = {
  ...DEFAULT_FEATURE_FLAGS,
  ...getEnvironmentFlags(),
};

// Helper functions
export const isEnabled = (flag: keyof FeatureFlags): boolean => {
  return featureFlags[flag] ?? false;
};

export const isPhase1Enabled = (): boolean => {
  return featureFlags.phase1LiveStudio || 
         featureFlags.phase1CanvaPlugin ||
         featureFlags.phase1SocialShare;
};

export const isPhase2Enabled = (): boolean => {
  return featureFlags.phase2FundingPool ||
         featureFlags.phase2Governance ||
         featureFlags.phase2CkUsdc;
};

// Feature flag hooks for React
export const useFeatureFlag = (flag: keyof FeatureFlags): boolean => {
  return isEnabled(flag);
};

export const usePhase1Features = () => ({
  liveStudio: featureFlags.phase1LiveStudio,
  canva: featureFlags.phase1CanvaPlugin,
  skool: featureFlags.phase1SkoolPlugin,
  twinkl: featureFlags.phase1TwinklPlugin,
  pinterest: featureFlags.phase1PinterestPlugin,
  socialShare: featureFlags.phase1SocialShare,
  aiAgents: featureFlags.phase1AiAgents,
});

export const usePhase2Features = () => ({
  fundingPool: featureFlags.phase2FundingPool,
  governance: featureFlags.phase2Governance,
  ckUsdc: featureFlags.phase2CkUsdc,
});

// Content plugin availability
export const getEnabledPlugins = (): string[] => {
  const plugins: string[] = [];
  if (featureFlags.phase1CanvaPlugin) plugins.push('canva');
  if (featureFlags.phase1SkoolPlugin) plugins.push('skool');
  if (featureFlags.phase1TwinklPlugin) plugins.push('twinkl');
  if (featureFlags.phase1PinterestPlugin) plugins.push('pinterest');
  return plugins;
};

// Export for server-side usage
export const getServerFeatureFlags = (): FeatureFlags => featureFlags;
