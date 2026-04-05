/**
 * Commerce Store
 * 
 * State management for the commerce module using Zustand with Immer and Persist middleware.
 * Immer allows "direct" mutation syntax while maintaining immutability under the hood.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export { 
  useCommerceStore, 
  selectCartTotal, 
  selectCartItemCount, 
  selectIsCartEmpty 
} from './useCommerceStore';

// Re-export types for consumers
export type { CommerceState, CommerceActions } from './useCommerceStore';
