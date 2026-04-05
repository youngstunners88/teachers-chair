#!/usr/bin/env tsx
/**
 * Modularity Mechanisms Stress Test
 * Tests: Module boundaries, cohesion, coupling, tree-shaking
 */

import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { resolve, join, dirname } from 'path';

interface ModularityIssue {
  type: 'error' | 'warning' | 'performance';
  file: string;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  fix?: string;
}

const issues: ModularityIssue[] = [];

// Test 1: Check module boundaries
function testModuleBoundaries(): void {
  console.log('🔍 Testing module boundaries...');
  
  const commercePath = resolve('apps/web/lib/commerce');
  if (!existsSync(commercePath)) return;
  
  // Each module should have clear boundaries
  const modules = ['domain', 'application', 'infrastructure'];
  
  for (const module of modules) {
    const modulePath = join(commercePath, module);
    if (!existsSync(modulePath)) continue;
    
    // Check for index.ts barrel export
    const barrelFile = join(modulePath, 'index.ts');
    if (!existsSync(barrelFile)) {
      issues.push({
        type: 'warning',
        file: modulePath,
        message: `Module ${module} lacks barrel export (index.ts)`,
        severity: 'medium',
        fix: `Create ${join(module, 'index.ts')} with public exports`
      });
    } else {
      // Check barrel exports all public members
      const barrelContent = readFileSync(barrelFile, 'utf-8');
      const subdirs = readdirSync(modulePath).filter(f => statSync(join(modulePath, f)).isDirectory());
      
      for (const subdir of subdirs) {
        const subdirIndex = join(modulePath, subdir, 'index.ts');
        if (existsSync(subdirIndex)) {
          const subdirName = subdir.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
          if (!barrelContent.includes(subdir)) {
            issues.push({
              type: 'warning',
              file: barrelFile,
              message: `Module ${module} barrel doesn't export ${subdir}`,
              severity: 'low',
              fix: `Add export * from './${subdir}' to ${module}/index.ts`
            });
          }
        }
      }
    }
    
    // Check module cohesion - files should be related
    const files = collectFiles(modulePath);
    const fileCount = files.length;
    
    if (fileCount > 30) {
      issues.push({
        type: 'warning',
        file: modulePath,
        message: `Module ${module} has ${fileCount} files - consider splitting`,
        severity: 'low',
        fix: 'Split large modules into sub-modules'
      });
    }
  }
}

function collectFiles(dir: string): string[] {
  const files: string[] = [];
  const items = readdirSync(dir);
  
  for (const item of items) {
    const fullPath = join(dir, item);
    const stat = statSync(fullPath);
    
    if (stat.isDirectory() && !item.includes('node_modules')) {
      files.push(...collectFiles(fullPath));
    } else if (item.endsWith('.ts') || item.endsWith('.tsx')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Test 2: Check for tight coupling
function testCoupling(): void {
  console.log('🔍 Testing module coupling...');
  
  const commercePath = resolve('apps/web/lib/commerce');
  if (!existsSync(commercePath)) return;
  
  const dependencies = new Map<string, Set<string>>();
  
  // Collect all dependencies
  function collectDependencies(dir: string, basePath: string): void {
    const items = readdirSync(dir);
    
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory() && !item.includes('node_modules')) {
        collectDependencies(fullPath, basePath);
      } else if (item.endsWith('.ts') && !item.includes('.test.')) {
        const content = readFileSync(fullPath, 'utf-8');
        const imports = content.matchAll(/from\s+['"]([^'"]+)['"]/g);
        const fileDeps = new Set<string>();
        
        for (const match of imports) {
          const importPath = match[1];
          
          // Track internal commerce imports
          if (importPath.includes('commerce/') || importPath.startsWith('../') || importPath.startsWith('./')) {
            fileDeps.add(importPath);
          }
        }
        
        dependencies.set(fullPath, fileDeps);
      }
    }
  }
  
  collectDependencies(commercePath, commercePath);
  
  // Check for files with too many dependencies (high coupling)
  for (const [file, deps] of dependencies) {
    if (deps.size > 15) {
      issues.push({
        type: 'warning',
        file: file,
        message: `File has ${deps.size} dependencies - high coupling detected`,
        severity: 'medium',
        fix: 'Reduce dependencies by using facade pattern or extracting common functionality'
      });
    }
    
    // Check for bidirectional dependencies
    for (const dep of deps) {
      const resolvedDep = resolveDependency(file, dep);
      if (resolvedDep && dependencies.has(resolvedDep)) {
        const depImports = dependencies.get(resolvedDep);
        if (depImports) {
          const reverseDep = getRelativePath(resolvedDep, file);
          if ([...depImports].some(d => d.includes(reverseDep) || file.includes(d.replace('../', '')))) {
            issues.push({
              type: 'error',
              file: file,
              message: `Bidirectional dependency detected with ${dep}`,
              severity: 'high',
              fix: 'Extract common code to third module or use dependency inversion'
            });
          }
        }
      }
    }
  }
}

function resolveDependency(fromFile: string, importPath: string): string | null {
  if (importPath.startsWith('./') || importPath.startsWith('../')) {
    const resolved = resolve(dirname(fromFile), importPath);
    // Try .ts extension
    if (existsSync(resolved + '.ts')) return resolved + '.ts';
    if (existsSync(resolved + '/index.ts')) return resolved + '/index.ts';
  }
  return null;
}

function getRelativePath(from: string, to: string): string {
  const relative = from.replace(resolve('apps/web'), '').replace(/\\/g, '/');
  return relative;
}

// Test 3: Check tree-shaking compatibility
function testTreeShaking(): void {
  console.log('🔍 Testing tree-shaking compatibility...');
  
  const barrelFiles = [
    'apps/web/lib/commerce/index.ts',
    'apps/web/lib/commerce/infrastructure/adapters/index.ts',
    'apps/web/components/commerce/index.ts'
  ];
  
  for (const barrel of barrelFiles) {
    const fullPath = resolve(barrel);
    if (!existsSync(fullPath)) continue;
    
    const content = readFileSync(fullPath, 'utf-8');
    
    // Check for side effects in barrel exports
    const hasSideEffects = content.match(/^[^(export|import|\/|\*|\s)]/gm);
    if (hasSideEffects && hasSideEffects.length > 0) {
      issues.push({
        type: 'warning',
        file: barrel,
        message: 'Barrel file may have side effects that prevent tree-shaking',
        severity: 'medium',
        fix: 'Remove side effects from barrel exports'
      });
    }
    
    // Check for default exports (harder to tree-shake)
    const hasDefaultExport = content.includes('export default');
    const hasNamedExports = content.includes('export {');
    
    if (hasDefaultExport && !hasNamedExports) {
      issues.push({
        type: 'performance',
        file: barrel,
        message: 'Barrel uses default export only - prefer named exports for tree-shaking',
        severity: 'low',
        fix: 'Add named exports alongside or instead of default export'
      });
    }
  }
}

// Test 4: Check for code duplication
function testCodeDuplication(): void {
  console.log('🔍 Testing for code duplication...');
  
  const commercePath = resolve('apps/web/lib/commerce');
  if (!existsSync(commercePath)) return;
  
  const snippets = new Map<string, string[]>();
  
  function extractSnippets(dir: string): void {
    const items = readdirSync(dir);
    
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory() && !item.includes('node_modules')) {
        extractSnippets(fullPath);
      } else if (item.endsWith('.ts') && !item.includes('.test.')) {
        const content = readFileSync(fullPath, 'utf-8');
        const lines = content.split('\n');
        
        // Extract function bodies
        for (let i = 0; i < lines.length - 5; i++) {
          const snippet = lines.slice(i, i + 5).join('\n').trim();
          if (snippet.length > 50 && !snippet.includes('import')) {
            if (!snippets.has(snippet)) {
              snippets.set(snippet, []);
            }
            snippets.get(snippet)!.push(fullPath);
          }
        }
      }
    }
  }
  
  extractSnippets(commercePath);
  
  // Check for duplicates
  for (const [snippet, files] of snippets) {
    if (files.length > 2) {
      issues.push({
        type: 'warning',
        file: files[0],
        message: `Code snippet appears in ${files.length} files - possible duplication`,
        severity: 'low',
        fix: 'Extract common code to shared utility'
      });
    }
  }
}

// Test 5: Check interface segregation
function testInterfaceSegregation(): void {
  console.log('🔍 Testing interface segregation...');
  
  const domainPath = resolve('apps/web/lib/commerce/domain');
  if (!existsSync(domainPath)) return;
  
  function scanInterfaces(dir: string): void {
    const items = readdirSync(dir);
    
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        scanInterfaces(fullPath);
      } else if (item.endsWith('.ts') && !item.includes('.test.')) {
        const content = readFileSync(fullPath, 'utf-8');
        
        // Find interface definitions
        const interfaceMatches = content.matchAll(/interface\s+(\w+)\s*\{([^}]+)\}/g);
        
        for (const match of interfaceMatches) {
          const interfaceName = match[1];
          const interfaceBody = match[2];
          
          // Count properties
          const properties = interfaceBody.match(/\w+\s*:/g);
          
          if (properties && properties.length > 20) {
            issues.push({
              type: 'warning',
              file: fullPath,
              message: `Interface ${interfaceName} has ${properties.length} properties - consider splitting`,
              severity: 'medium',
              fix: 'Apply Interface Segregation Principle - split into smaller interfaces'
            });
          }
        }
      }
    }
  }
  
  scanInterfaces(domainPath);
}

// Test 6: Check for proper dependency inversion
function testDependencyInversion(): void {
  console.log('🔍 Testing dependency inversion...');
  
  const infrastructurePath = resolve('apps/web/lib/commerce/infrastructure');
  if (!existsSync(infrastructurePath)) return;
  
  // Infrastructure should depend on abstractions, not concrete implementations
  const adaptersPath = join(infrastructurePath, 'adapters');
  if (!existsSync(adaptersPath)) return;
  
  const adapters = readdirSync(adaptersPath)
    .filter(f => f.endsWith('.ts') && !f.includes('.test.') && f !== 'index.ts' && f !== 'factory.ts');
  
  for (const adapter of adapters) {
    const content = readFileSync(join(adaptersPath, adapter), 'utf-8');
    
    // Check if adapter implements an interface
    const implementsInterface = content.match(/implements\s+\w+/);
    if (!implementsInterface) {
      issues.push({
        type: 'warning',
        file: join(adaptersPath, adapter),
        message: `Adapter ${adapter} may not implement an interface`,
        severity: 'medium',
        fix: 'Ensure adapter implements a defined interface from domain layer'
      });
    }
  }
}

// Run all tests
console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║       MODULARITY MECHANISMS STRESS TEST                  ║');
console.log('╚══════════════════════════════════════════════════════════╝\n');

testModuleBoundaries();
testCoupling();
testTreeShaking();
testCodeDuplication();
testInterfaceSegregation();
testDependencyInversion();

// Report
console.log('\n╔══════════════════════════════════════════════════════════╗');
console.log('║                      TEST RESULTS                        ║');
console.log('╠══════════════════════════════════════════════════════════╣');

const critical = issues.filter(i => i.severity === 'critical');
const high = issues.filter(i => i.severity === 'high');
const medium = issues.filter(i => i.severity === 'medium');
const low = issues.filter(i => i.severity === 'low');

if (issues.length === 0) {
  console.log('║ ✅ All modularity checks passed!                         ║');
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
