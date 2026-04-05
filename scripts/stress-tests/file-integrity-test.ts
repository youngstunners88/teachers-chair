#!/usr/bin/env tsx
/**
 * File & Folder System Integrity Stress Test
 * Tests: Structure, exports, circular dependencies, missing files
 */

import { readdirSync, statSync, readFileSync, existsSync } from 'fs';
import { join, resolve, dirname, basename, extname } from 'path';

const COMMERCE_PATH = resolve('apps/web/lib/commerce');
const COMPONENTS_PATH = resolve('apps/web/components/commerce');
const API_PATH = resolve('apps/web/app/api/commerce');

interface IntegrityIssue {
  type: 'error' | 'warning';
  file: string;
  message: string;
  fix?: string;
}

const issues: IntegrityIssue[] = [];

// Expected structure
const expectedStructure: Record<string, string[]> = {
  'apps/web/lib/commerce': [
    'domain/',
    'infrastructure/',
    'application/',
    'index.ts'
  ],
  'apps/web/lib/commerce/domain': [
    'models/',
    'value-objects/',
    'repositories/',
    'services/'
  ],
  'apps/web/lib/commerce/infrastructure': [
    'adapters/',
    'persistence/',
    'config/'
  ],
  'apps/web/lib/commerce/application': [
    'store/',
    'hooks/'
  ],
  'apps/web/components/commerce': [
    'index.ts',
    'QRScanner.tsx',
    'ProductCatalog.tsx',
    'ShoppingCart.tsx',
    'CheckoutFlow.tsx',
    'ProductCard.tsx',
    'checkout-steps/'
  ],
  'apps/web/app/api/commerce': [
    'webhooks/',
    'orders/'
  ]
};

// Test 1: Check expected structure exists
function testStructure(): void {
  console.log('🔍 Testing directory structure...');
  
  for (const [dir, expected] of Object.entries(expectedStructure)) {
    const fullPath = resolve(dir);
    if (!existsSync(fullPath)) {
      issues.push({
        type: 'error',
        file: dir,
        message: `Directory does not exist: ${dir}`,
        fix: `mkdir -p ${dir}`
      });
      continue;
    }
    
    const actual = readdirSync(fullPath);
    for (const item of expected) {
      if (!actual.includes(item.replace('/', ''))) {
        issues.push({
          type: 'error',
          file: join(dir, item),
          message: `Missing expected item: ${item}`,
          fix: item.endsWith('/') ? `mkdir -p ${join(dir, item)}` : `touch ${join(dir, item)}`
        });
      }
    }
  }
}

// Test 2: Check barrel exports are complete
function testBarrelExports(): void {
  console.log('🔍 Testing barrel exports...');
  
  const barrels = [
    { path: 'apps/web/lib/commerce/index.ts', dir: 'apps/web/lib/commerce' },
    { path: 'apps/web/lib/commerce/infrastructure/adapters/index.ts', dir: 'apps/web/lib/commerce/infrastructure/adapters' },
    { path: 'apps/web/components/commerce/index.ts', dir: 'apps/web/components/commerce' },
    { path: 'apps/web/components/commerce/checkout-steps/index.ts', dir: 'apps/web/components/commerce/checkout-steps' }
  ];
  
  for (const { path: barrelPath, dir } of barrels) {
    const fullPath = resolve(barrelPath);
    if (!existsSync(fullPath)) {
      issues.push({
        type: 'error',
        file: barrelPath,
        message: 'Barrel export file missing'
      });
      continue;
    }
    
    const content = readFileSync(fullPath, 'utf-8');
    const dirPath = resolve(dir);
    
    if (!existsSync(dirPath)) continue;
    
    const files = readdirSync(dirPath)
      .filter(f => f.endsWith('.ts') || f.endsWith('.tsx'))
      .filter(f => f !== 'index.ts' && !f.endsWith('.test.ts') && !f.endsWith('.test.tsx'));
    
    for (const file of files) {
      const baseName = basename(file, extname(file));
      const exportPattern = new RegExp(`export.*from.*['"]\\.?\\/?${baseName}['"]`);
      if (!exportPattern.test(content)) {
        issues.push({
          type: 'warning',
          file: barrelPath,
          message: `File ${file} not exported in barrel`,
          fix: `echo "export { ${baseName} } from './${baseName}';" >> ${barrelPath}`
        });
      }
    }
  }
}

// Test 3: Detect circular dependencies
function detectCircularDependencies(): void {
  console.log('🔍 Testing for circular dependencies...');
  
  const imports = new Map<string, Set<string>>();
  
  function scanFile(filePath: string): void {
    if (!existsSync(filePath)) return;
    const content = readFileSync(filePath, 'utf-8');
    const importMatches = content.matchAll(/from\s+['"]([^'"]+)['"]/g);
    const fileImports = new Set<string>();
    
    for (const match of importMatches) {
      const importPath = match[1];
      if (importPath.startsWith('.') || importPath.startsWith('@/')) {
        fileImports.add(importPath);
      }
    }
    
    imports.set(filePath, fileImports);
  }
  
  function scanDir(dir: string): void {
    if (!existsSync(dir)) return;
    const items = readdirSync(dir);
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      if (stat.isDirectory() && !item.includes('node_modules')) {
        scanDir(fullPath);
      } else if ((item.endsWith('.ts') || item.endsWith('.tsx')) && !item.includes('.test.')) {
        scanFile(fullPath);
      }
    }
  }
  
  scanDir(COMMERCE_PATH);
  scanDir(COMPONENTS_PATH);
  
  // Check for cycles using DFS
  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  
  function hasCycle(file: string, path: string[] = []): boolean {
    visited.add(file);
    recursionStack.add(file);
    
    const fileImports = imports.get(file) || new Set();
    for (const imp of fileImports) {
      let resolvedPath: string | null = null;
      
      if (imp.startsWith('.')) {
        resolvedPath = resolve(dirname(file), imp);
        if (!resolvedPath.endsWith('.ts') && !resolvedPath.endsWith('.tsx')) {
          resolvedPath += '.ts';
        }
      }
      
      if (resolvedPath && existsSync(resolvedPath)) {
        if (!visited.has(resolvedPath)) {
          if (hasCycle(resolvedPath, [...path, file])) {
            return true;
          }
        } else if (recursionStack.has(resolvedPath)) {
          const cycleStart = path.indexOf(resolvedPath);
          const cycle = [...path.slice(cycleStart), resolvedPath];
          issues.push({
            type: 'error',
            file: file,
            message: `Circular dependency detected: ${cycle.join(' -> ')}`
          });
          return true;
        }
      }
    }
    
    recursionStack.delete(file);
    return false;
  }
  
  for (const file of imports.keys()) {
    if (!visited.has(file)) {
      hasCycle(file);
    }
  }
}

// Test 4: Check for orphaned files
function testOrphanedFiles(): void {
  console.log('🔍 Testing for orphaned files...');
  
  const allFiles: string[] = [];
  const referencedFiles = new Set<string>();
  
  function collectFiles(dir: string): void {
    if (!existsSync(dir)) return;
    const items = readdirSync(dir);
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      if (stat.isDirectory() && !item.includes('node_modules')) {
        collectFiles(fullPath);
      } else if ((item.endsWith('.ts') || item.endsWith('.tsx')) && 
                 !item.includes('.test.') && 
                 item !== 'index.ts') {
        allFiles.push(fullPath);
      }
    }
  }
  
  function collectReferences(filePath: string): void {
    if (!existsSync(filePath)) return;
    const content = readFileSync(filePath, 'utf-8');
    const importMatches = content.matchAll(/from\s+['"]([^'"]+)['"]/g);
    
    for (const match of importMatches) {
      const importPath = match[1];
      if (importPath.startsWith('.')) {
        let resolved = resolve(dirname(filePath), importPath);
        if (!resolved.endsWith('.ts') && !resolved.endsWith('.tsx')) {
          resolved += '.ts';
        }
        referencedFiles.add(resolved);
      }
    }
  }
  
  collectFiles(COMMERCE_PATH);
  collectFiles(COMPONENTS_PATH);
  
  for (const file of allFiles) {
    collectReferences(file);
  }
  
  // Check barrel exports reference their files
  for (const file of allFiles) {
    const dir = dirname(file);
    const barrelFile = join(dir, 'index.ts');
    if (existsSync(barrelFile)) {
      referencedFiles.add(file);
    }
  }
  
  // Files not referenced by anything (except test files)
  for (const file of allFiles) {
    if (!referencedFiles.has(file) && !file.includes('__tests__')) {
      const hasTestFile = existsSync(file.replace('.ts', '.test.ts')) ||
                         existsSync(file.replace('.tsx', '.test.tsx'));
      if (!hasTestFile) {
        issues.push({
          type: 'warning',
          file: file,
          message: 'File appears to be orphaned (not imported anywhere)',
          fix: `Check if ${basename(file)} should be exported or removed`
        });
      }
    }
  }
}

// Test 5: Verify file naming conventions
function testNamingConventions(): void {
  console.log('🔍 Testing naming conventions...');
  
  const conventions = [
    { pattern: /^[a-z][a-z0-9-]*\.ts$/, path: 'lib/commerce', desc: 'kebab-case.ts' },
    { pattern: /^[A-Z][a-zA-Z0-9]*\.tsx$/, path: 'components', desc: 'PascalCase.tsx' },
    { pattern: /^[a-z][a-z0-9-]*\.test\.(ts|tsx)$/, path: '__tests__', desc: 'kebab-case.test.ts' }
  ];
  
  function checkDir(dir: string, pattern: RegExp, desc: string): void {
    if (!existsSync(dir)) return;
    const items = readdirSync(dir);
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      if (stat.isDirectory()) {
        checkDir(fullPath, pattern, desc);
      } else if ((item.endsWith('.ts') || item.endsWith('.tsx')) && 
                 !item.includes('node_modules') &&
                 item !== 'index.ts') {
        if (!pattern.test(item) && !item.includes('.test.')) {
          issues.push({
            type: 'warning',
            file: fullPath,
            message: `File naming doesn't match convention: ${desc}`,
            fix: `Rename to match ${desc} convention`
          });
        }
      }
    }
  }
  
  checkDir(COMMERCE_PATH, /^[a-z][a-z0-9-]*\.ts$/, 'kebab-case.ts');
  checkDir(COMPONENTS_PATH, /^[A-Z][a-zA-Z0-9]*\.tsx$/, 'PascalCase.tsx');
}

// Run all tests
console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║     FILE & FOLDER SYSTEM INTEGRITY STRESS TEST          ║');
console.log('╚══════════════════════════════════════════════════════════╝\n');

testStructure();
testBarrelExports();
detectCircularDependencies();
testOrphanedFiles();
testNamingConventions();

// Report
console.log('\n╔══════════════════════════════════════════════════════════╗');
console.log('║                      TEST RESULTS                        ║');
console.log('╠══════════════════════════════════════════════════════════╣');

const errors = issues.filter(i => i.type === 'error');
const warnings = issues.filter(i => i.type === 'warning');

if (issues.length === 0) {
  console.log('║ ✅ All integrity checks passed!                          ║');
} else {
  console.log(`║ Found ${errors.length} errors, ${warnings.length} warnings                      ║`);
  console.log('╠══════════════════════════════════════════════════════════╣');
  
  for (const issue of errors) {
    console.log(`║ ❌ ERROR: ${issue.message.slice(0, 40).padEnd(40)} ║`);
    console.log(`║    File: ${issue.file.slice(-45).padStart(45)} ║`);
    if (issue.fix) {
      console.log(`║    Fix: ${issue.fix.slice(0, 42).padEnd(42)} ║`);
    }
    console.log('╠══════════════════════════════════════════════════════════╣');
  }
  
  for (const issue of warnings) {
    console.log(`║ ⚠️  WARNING: ${issue.message.slice(0, 37).padEnd(37)} ║`);
    console.log(`║    File: ${issue.file.slice(-45).padStart(45)} ║`);
    console.log('╠══════════════════════════════════════════════════════════╣');
  }
}

console.log('╚══════════════════════════════════════════════════════════╝');

process.exit(errors.length > 0 ? 1 : 0);
