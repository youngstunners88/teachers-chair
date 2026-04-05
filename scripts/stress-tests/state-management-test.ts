#!/usr/bin/env tsx
/**
 * State Management System Stress Test
 * Tests: Store integrity, immutability, selectors, actions, persistence
 */

import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

interface StateIssue {
  type: 'error' | 'warning' | 'performance';
  file: string;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  fix?: string;
}

const issues: StateIssue[] = [];

// Test 1: Validate store structure
function testStoreStructure(): void {
  console.log('🔍 Testing store structure...');
  
  const storeFiles = [
    'apps/web/lib/commerce/application/store/useCommerceStore.ts',
    'apps/web/lib/commerce/application/store/index.ts'
  ];
  
  for (const file of storeFiles) {
    const fullPath = resolve(file);
    if (!existsSync(fullPath)) {
      issues.push({
        type: 'error',
        file: file,
        message: 'Store file is missing',
        severity: 'critical',
        fix: `Create ${file}`
      });
      continue;
    }
    
    const content = readFileSync(fullPath, 'utf-8');
    
    // Check for Zustand import (skip for barrel export files that just re-export)
    const isBarrelFile = content.includes('export {') && !content.includes('create') && content.split('\n').length < 20;
    if (!isBarrelFile && !content.includes('zustand') && !content.includes('create')) {
      issues.push({
        type: 'error',
        file: file,
        message: 'Store does not import Zustand create function',
        severity: 'critical',
        fix: 'Import create from zustand'
      });
    }
    
    // Check for persistence middleware
    const hasPersistence = content.includes('persist') ||
                          content.includes('storage');
    if (!hasPersistence) {
      issues.push({
        type: 'warning',
        file: file,
        message: 'Store lacks persistence middleware',
        severity: 'medium',
        fix: 'Add zustand/middleware persist for state persistence'
      });
    }
    
    // Check for TypeScript interfaces
    const hasInterface = content.includes('interface') || content.includes('type');
    if (!hasInterface) {
      issues.push({
        type: 'error',
        file: file,
        message: 'Store lacks TypeScript type definitions',
        severity: 'high',
        fix: 'Define StoreState interface'
      });
    }
    
    // Check for proper state/actions separation
    const hasSet = content.match(/set\s*\(/g);
    const hasActions = content.match(/\w+:\s*async\s*\(|\w+:\s*\(/g);
    
    if (hasSet && hasActions) {
      const setCount = hasSet.length;
      const actionCount = hasActions.length;
      
      if (setCount === 0 && actionCount > 0) {
        issues.push({
          type: 'warning',
          file: file,
          message: 'Store has actions but no state updates (set calls)',
          severity: 'high',
          fix: 'Ensure actions update state with set()'
        });
      }
    }
  }
}

// Test 2: Check for immutability patterns
function testImmutability(): void {
  console.log('🔍 Testing immutability patterns...');
  
  const storePath = resolve('apps/web/lib/commerce/application/store/useCommerceStore.ts');
  if (!existsSync(storePath)) return;
  
  const content = readFileSync(storePath, 'utf-8');
  
  // Check if using Immer (which allows "direct" mutation syntax)
  const hasImmer = content.includes('immer') || content.includes('produce');
  
  // Only check for direct mutation if NOT using Immer
  if (!hasImmer) {
    const mutationPatterns = [
      /state\.\w+\s*=/g,  // state.something = 
      /state\[.+\]\s*=/g,  // state['key'] =
      /\.push\s*\(/g,      // array.push()
      /\.splice\s*\(/g,    // array.splice()
      /delete\s+state/g    // delete state.something
    ];
    
    for (const pattern of mutationPatterns) {
      const matches = content.match(pattern);
      if (matches) {
        issues.push({
          type: 'error',
          file: 'useCommerceStore.ts',
          message: `Direct state mutation detected: ${matches[0]}`,
          severity: 'critical',
          fix: 'Use spread operator or immer for immutable updates'
        });
      }
    }
  }
  
  // Check for spread operator usage (good, unless using Immer)
  const hasSpread = content.match(/\.\.\.(state|prev|current)/g);
  
  if (!hasSpread && !hasImmer) {
    issues.push({
      type: 'warning',
      file: 'useCommerceStore.ts',
      message: 'Store may not be using immutable update patterns',
      severity: 'medium',
      fix: 'Use spread operator (...state) or immer for updates'
    });
  }
}

// Test 3: Validate selectors
function testSelectors(): void {
  console.log('🔍 Testing selectors...');
  
  const storePath = resolve('apps/web/lib/commerce/application/store/useCommerceStore.ts');
  if (!existsSync(storePath)) return;
  
  const content = readFileSync(storePath, 'utf-8');
  
  // Check for derived state selectors
  const hasSelectors = content.match(/\w+:\s*\(state\)\s*=>/g);
  
  if (!hasSelectors) {
    // Check if computed values are in state instead
    const hasComputedInState = content.includes('total') ||
                              content.includes('count') ||
                              content.includes('isEmpty');
    
    if (hasComputedInState) {
      issues.push({
        type: 'performance',
        file: 'useCommerceStore.ts',
        message: 'Computed values stored in state instead of selectors',
        severity: 'medium',
        fix: 'Use Zustand selectors for computed values'
      });
    }
  }
  
  // Check for shallow equality in selectors
  if (content.includes('useCommerceStore') && !content.includes('shallow')) {
    const hasMultipleSelectors = (content.match(/useCommerceStore\s*\(/g) || []).length > 1;
    if (hasMultipleSelectors) {
      issues.push({
        type: 'performance',
        file: 'useCommerceStore.ts',
        message: 'Multiple useCommerceStore calls without shallow selector',
        severity: 'medium',
        fix: 'Use shallow equality or combine selectors'
      });
    }
  }
}

// Test 4: Check action patterns
function testActionPatterns(): void {
  console.log('🔍 Testing action patterns...');
  
  const storePath = resolve('apps/web/lib/commerce/application/store/useCommerceStore.ts');
  if (!existsSync(storePath)) return;
  
  const content = readFileSync(storePath, 'utf-8');
  
  // Check for async actions
  const asyncActions = content.match(/\w+:\s*async\s*\(/g);
  if (asyncActions) {
    for (const action of asyncActions) {
      const actionName = action.match(/(\w+):/)?.[1];
      
      // Check for error handling in async actions
      const actionPattern = new RegExp(`${actionName}[\\s\\S]{0,500}?set\\s*\\(`);
      const actionBody = content.match(actionPattern);
      
      if (actionBody && !actionBody[0].includes('try') && !actionBody[0].includes('catch')) {
        issues.push({
          type: 'warning',
          file: 'useCommerceStore.ts',
          message: `Async action ${actionName} lacks error handling`,
          severity: 'high',
          fix: 'Wrap async logic in try/catch'
        });
      }
      
      // Check for loading states
      if (actionBody && !actionBody[0].includes('loading') && !actionBody[0].includes('isLoading')) {
        issues.push({
          type: 'warning',
          file: 'useCommerceStore.ts',
          message: `Async action ${actionName} lacks loading state`,
          severity: 'low',
          fix: 'Add isLoading state for async operations'
        });
      }
    }
  }
  
  // Check for action naming conventions
  const actions = content.match(/\w+:\s*(async\s*)?\(/g);
  if (actions) {
    for (const action of actions) {
      const name = action.match(/(\w+):/)?.[1];
      if (name && !name.match(/^[a-z][a-zA-Z0-9]*$/)) {
        issues.push({
          type: 'warning',
          file: 'useCommerceStore.ts',
          message: `Action ${name} doesn't follow camelCase convention`,
          severity: 'low',
          fix: 'Rename action to camelCase'
        });
      }
    }
  }
}

// Test 5: Check for state normalization
function testStateNormalization(): void {
  console.log('🔍 Testing state normalization...');
  
  const storePath = resolve('apps/web/lib/commerce/application/store/useCommerceStore.ts');
  if (!existsSync(storePath)) return;
  
  const content = readFileSync(storePath, 'utf-8');
  
  // Check for arrays that should be normalized
  const hasArrayProducts = content.includes('products: []') ||
                          content.includes('products: Array') ||
                          content.includes('products:');
  const hasNormalizedProducts = content.includes('products: {') ||
                               content.includes('byId') ||
                               content.includes('allIds');
  
  if (hasArrayProducts && !hasNormalizedProducts) {
    issues.push({
      type: 'performance',
      file: 'useCommerceStore.ts',
      message: 'Products stored as array instead of normalized object',
      severity: 'medium',
      fix: 'Normalize state to { byId: {}, allIds: [] } format'
    });
  }
}

// Test 6: Check for memory leaks
function testMemoryLeaks(): void {
  console.log('🔍 Testing for memory leaks...');
  
  const storePath = resolve('apps/web/lib/commerce/application/store/useCommerceStore.ts');
  if (!existsSync(storePath)) return;
  
  const content = readFileSync(storePath, 'utf-8');
  
  // Check for unsubscribed listeners
  const hasSubscribe = content.includes('subscribe');
  const hasUnsubscribe = content.includes('unsubscribe') || 
                        content.includes('destroy') ||
                        content.includes('cleanup');
  
  if (hasSubscribe && !hasUnsubscribe) {
    issues.push({
      type: 'warning',
      file: 'useCommerceStore.ts',
      message: 'Store subscribes to events but may not cleanup',
      severity: 'medium',
      fix: 'Add cleanup/unsubscribe in component unmount'
    });
  }
  
  // Check for growing state
  const hasHistoryTracking = content.includes('history') ||
                            content.includes('logs') ||
                            content.includes('undo');
  
  if (hasHistoryTracking) {
    issues.push({
      type: 'warning',
      file: 'useCommerceStore.ts',
      message: 'Store has history tracking, check for unbounded growth',
      severity: 'medium',
      fix: 'Limit history size or implement LRU eviction'
    });
  }
}

// Test 7: Check TypeScript strictness
function testTypeScriptStrictness(): void {
  console.log('🔍 Testing TypeScript strictness...');
  
  const storePath = resolve('apps/web/lib/commerce/application/store/useCommerceStore.ts');
  if (!existsSync(storePath)) return;
  
  const content = readFileSync(storePath, 'utf-8');
  
  // Check for any types
  const anyTypes = content.match(/:\s*any\b/g);
  if (anyTypes && anyTypes.length > 2) {
    issues.push({
      type: 'warning',
      file: 'useCommerceStore.ts',
      message: `Store uses ${anyTypes.length} 'any' types`,
      severity: 'medium',
      fix: 'Replace any with specific types'
    });
  }
  
  // Check for type assertions
  const typeAssertions = content.match(/as\s+\w+/g);
  if (typeAssertions && typeAssertions.length > 5) {
    issues.push({
      type: 'warning',
      file: 'useCommerceStore.ts',
      message: `Store has ${typeAssertions.length} type assertions`,
      severity: 'low',
      fix: 'Minimize type assertions, use proper types'
    });
  }
}

// Test 8: Validate persistence configuration
function testPersistenceConfig(): void {
  console.log('🔍 Testing persistence configuration...');
  
  const storePath = resolve('apps/web/lib/commerce/application/store/useCommerceStore.ts');
  if (!existsSync(storePath)) return;
  
  const content = readFileSync(storePath, 'utf-8');
  
  // Check for partial persistence
  const hasWhitelist = content.includes('whitelist') || content.includes('partialize');
  const hasBlacklist = content.includes('blacklist');
  
  if (content.includes('persist') && !hasWhitelist && !hasBlacklist) {
    issues.push({
      type: 'warning',
      file: 'useCommerceStore.ts',
      message: 'Store persists entire state without filtering',
      severity: 'medium',
      fix: 'Use whitelist/blacklist to persist only necessary data'
    });
  }
  
  // Check for sensitive data persistence
  const sensitivePatterns = ['token', 'password', 'secret', 'key', 'auth'];
  if (content.includes('persist')) {
    for (const pattern of sensitivePatterns) {
      if (content.toLowerCase().includes(pattern)) {
        issues.push({
          type: 'error',
          file: 'useCommerceStore.ts',
          message: `Store may be persisting sensitive data: ${pattern}`,
          severity: 'critical',
          fix: `Add ${pattern} to persist blacklist`
        });
      }
    }
  }
  
  // Check for storage error handling
  const hasStorageError = content.includes('onRehydrateStorage') ||
                         content.includes('storage error') ||
                         content.includes('catch');
  
  if (content.includes('persist') && !hasStorageError) {
    issues.push({
      type: 'warning',
      file: 'useCommerceStore.ts',
      message: 'Persist middleware lacks error handling',
      severity: 'medium',
      fix: 'Add onRehydrateStorage for error handling'
    });
  }
}

// Run all tests
console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║      STATE MANAGEMENT SYSTEM STRESS TEST                 ║');
console.log('╚══════════════════════════════════════════════════════════╝\n');

testStoreStructure();
testImmutability();
testSelectors();
testActionPatterns();
testStateNormalization();
testMemoryLeaks();
testTypeScriptStrictness();
testPersistenceConfig();

// Report
console.log('\n╔══════════════════════════════════════════════════════════╗');
console.log('║                      TEST RESULTS                        ║');
console.log('╠══════════════════════════════════════════════════════════╣');

const critical = issues.filter(i => i.severity === 'critical');
const high = issues.filter(i => i.severity === 'high');
const medium = issues.filter(i => i.severity === 'medium');
const low = issues.filter(i => i.severity === 'low');

if (issues.length === 0) {
  console.log('║ ✅ All state management checks passed!                   ║');
} else {
  console.log(`║ Found ${critical.length} critical, ${high.length} high, ${medium.length} medium, ${low.length} low issues   ║`);
  console.log('╠══════════════════════════════════════════════════════════╣');
  
  for (const issue of [...critical, ...high, ...medium, ...low]) {
    const icon = issue.severity === 'critical' ? '🔴' : 
                issue.severity === 'high' ? '🟠' : 
                issue.severity === 'medium' ? '🟡' : '🔵';
    console.log(`║ ${icon} ${issue.message.slice(0, 50).padEnd(50)} ║`);
    console.log(`║    File: ${issue.file.slice(-45).padStart(45)} ║`);
    if (issue.fix) {
      console.log(`║    Fix: ${issue.fix.slice(0, 47).padEnd(47)} ║`);
    }
    console.log('╠══════════════════════════════════════════════════════════╣');
  }
}

console.log('╚══════════════════════════════════════════════════════════╝');

process.exit(critical.length > 0 ? 1 : 0);
