#!/usr/bin/env tsx
/**
 * Separation of Concerns Stress Test
 * Tests: Layer violations, dependency direction, domain purity
 */

import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { resolve, join, dirname } from 'path';

interface SOCIssue {
  type: 'error' | 'warning';
  file: string;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  fix?: string;
}

const issues: SOCIssue[] = [];

// Layer definitions with allowed dependencies
const LAYERS = {
  domain: {
    path: 'apps/web/lib/commerce/domain',
    allowedImports: [], // Domain should not import from other layers
    forbiddenImports: ['infrastructure', 'application', 'components']
  },
  application: {
    path: 'apps/web/lib/commerce/application',
    allowedImports: ['domain'],
    forbiddenImports: ['infrastructure', 'components']
  },
  infrastructure: {
    path: 'apps/web/lib/commerce/infrastructure',
    allowedImports: ['domain', 'application'],
    forbiddenImports: ['components']
  },
  components: {
    path: 'apps/web/components/commerce',
    allowedImports: ['domain', 'application', 'infrastructure'],
    forbiddenImports: []
  }
};

// Test 1: Check layer dependencies
function testLayerDependencies(): void {
  console.log('🔍 Testing layer dependencies...');
  
  for (const [layerName, layerConfig] of Object.entries(LAYERS)) {
    const layerPath = resolve(layerConfig.path);
    if (!existsSync(layerPath)) continue;
    
    function scanFiles(dir: string): void {
      const items = readdirSync(dir);
      for (const item of items) {
        const fullPath = join(dir, item);
        const stat = statSync(fullPath);
        
        if (stat.isDirectory() && !item.includes('node_modules')) {
          scanFiles(fullPath);
        } else if ((item.endsWith('.ts') || item.endsWith('.tsx')) && !item.includes('.test.')) {
          checkFileDependencies(fullPath, layerName, layerConfig);
        }
      }
    }
    
    scanFiles(layerPath);
  }
}

function checkFileDependencies(
  filePath: string, 
  layerName: string, 
  layerConfig: { allowedImports: string[]; forbiddenImports: string[] }
): void {
  const content = readFileSync(filePath, 'utf-8');
  const imports = content.matchAll(/from\s+['"]([^'"]+)['"]/g);
  
  for (const match of imports) {
    const importPath = match[1];
    
    // Check relative imports within commerce
    if (importPath.includes('commerce/') || importPath.startsWith('../') || importPath.startsWith('./')) {
      // Check for forbidden imports
      for (const forbidden of layerConfig.forbiddenImports) {
        if (importPath.includes(forbidden) && !isAllowedException(filePath, importPath)) {
          issues.push({
            type: 'error',
            file: filePath,
            message: `${layerName} layer imports from forbidden ${forbidden} layer`,
            severity: 'critical',
            fix: `Move code to avoid importing ${forbidden} from ${layerName}`
          });
        }
      }
    }
    
    // Check for framework imports in domain layer
    if (layerName === 'domain') {
      const frameworkPatterns = ['react', 'next', 'zustand', 'axios', 'fetch'];
      for (const pattern of frameworkPatterns) {
        if (importPath === pattern || importPath.startsWith(`${pattern}/`)) {
          issues.push({
            type: 'error',
            file: filePath,
            message: `Domain layer imports framework: ${pattern}`,
            severity: 'critical',
            fix: 'Domain should be framework-agnostic'
          });
        }
      }
    }
  }
}

function isAllowedException(filePath: string, importPath: string): boolean {
  // Allow index.ts barrel exports
  if (importPath.endsWith('/index')) return true;
  
  // Allow type-only imports
  // This would need AST parsing for accurate detection
  return false;
}

// Test 2: Check domain purity
function testDomainPurity(): void {
  console.log('🔍 Testing domain layer purity...');
  
  const domainPath = resolve('apps/web/lib/commerce/domain');
  if (!existsSync(domainPath)) return;
  
  function scanDomain(dir: string): void {
    const items = readdirSync(dir);
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        scanDomain(fullPath);
      } else if (item.endsWith('.ts') && !item.includes('.test.')) {
        const content = readFileSync(fullPath, 'utf-8');
        
        // Check for side effects
        const sideEffects = [
          { pattern: /fetch\s*\(/g, name: 'fetch' },
          { pattern: /console\.(log|warn|error)/g, name: 'console' },
          { pattern: /localStorage/g, name: 'localStorage' },
          { pattern: /sessionStorage/g, name: 'sessionStorage' },
          { pattern: /new\s+Date\s*\(\)/g, name: 'new Date()' },
          { pattern: /Math\.random\s*\(\)/g, name: 'Math.random()' }
        ];
        
        for (const { pattern, name } of sideEffects) {
          const matches = content.match(pattern);
          if (matches && matches.length > 0) {
            // Allow in methods/functions but not at module level
            const lines = content.split('\n');
            for (let i = 0; i < lines.length; i++) {
              const line = lines[i];
              if (line.match(pattern) && !line.includes('function') && !line.includes('=>')) {
                issues.push({
                  type: 'warning',
                  file: fullPath,
                  message: `Domain file may have side effect: ${name} at line ${i + 1}`,
                  severity: 'medium',
                  fix: 'Move side effects to application/infrastructure layer'
                });
              }
            }
          }
        }
        
        // Check for class vs interface preference in domain
        const hasClasses = content.match(/class\s+\w+/g);
        const hasInterfaces = content.match(/interface\s+\w+/g);
        
        if (hasClasses && !hasInterfaces) {
          issues.push({
            type: 'warning',
            file: fullPath,
            message: 'Domain uses classes without interfaces - prefer interfaces for contracts',
            severity: 'low',
            fix: 'Extract interfaces from classes'
          });
        }
      }
    }
  }
  
  scanDomain(domainPath);
}

// Test 3: Check repository pattern adherence
function testRepositoryPattern(): void {
  console.log('🔍 Testing repository pattern adherence...');
  
  const repositoryPath = resolve('apps/web/lib/commerce/domain/repositories');
  const persistencePath = resolve('apps/web/lib/commerce/infrastructure/persistence');
  
  if (existsSync(repositoryPath)) {
    const interfaces = readdirSync(repositoryPath)
      .filter(f => f.endsWith('.ts') && !f.includes('.test.'));
    
    for (const iface of interfaces) {
      const interfaceName = iface.replace('.ts', '');
      const expectedImpl = interfaceName.replace('Repository', 'RepositoryImpl') + '.ts';
      
      if (existsSync(persistencePath)) {
        const implementations = readdirSync(persistencePath);
        const hasImplementation = implementations.some(impl => 
          impl.toLowerCase().includes(interfaceName.toLowerCase().replace('repository', ''))
        );
        
        if (!hasImplementation) {
          issues.push({
            type: 'warning',
            file: join(repositoryPath, iface),
            message: `Repository interface ${interfaceName} may lack implementation`,
            severity: 'medium',
            fix: `Create implementation in infrastructure/persistence`
          });
        }
      }
    }
  }
  
  // Check that implementations don't leak implementation details
  if (existsSync(persistencePath)) {
    const implementations = readdirSync(persistencePath)
      .filter(f => f.endsWith('.ts') && !f.includes('.test.'));
    
    for (const impl of implementations) {
      const content = readFileSync(join(persistencePath, impl), 'utf-8');
      
      // Check if returning domain types (good) vs database types (bad)
      const hasSupabaseTypes = content.includes('Postgrest') || 
                              content.includes('Supabase');
      const hasDomainReturn = content.match(/Promise<\w+>/g);
      
      if (hasSupabaseTypes && !hasDomainReturn) {
        issues.push({
          type: 'warning',
          file: join(persistencePath, impl),
          message: 'Repository implementation returns database types instead of domain types',
          severity: 'high',
          fix: 'Map database results to domain entities'
        });
      }
    }
  }
}

// Test 4: Check service layer responsibilities
function testServiceLayer(): void {
  console.log('🔍 Testing service layer responsibilities...');
  
  const servicesPath = resolve('apps/web/lib/commerce/domain/services');
  if (!existsSync(servicesPath)) return;
  
  const services = readdirSync(servicesPath)
    .filter(f => f.endsWith('.ts') && !f.includes('.test.'));
  
  for (const service of services) {
    const content = readFileSync(join(servicesPath, service), 'utf-8');
    
    // Services should orchestrate, not contain business rules
    const hasBusinessLogic = content.includes('if') && content.includes('else');
    const hasMultipleRepositories = (content.match(/Repository/g) || []).length > 1;
    
    if (hasBusinessLogic && !hasMultipleRepositories) {
      issues.push({
        type: 'warning',
        file: join(servicesPath, service),
        message: 'Service may contain business logic that belongs in domain entities',
        severity: 'medium',
        fix: 'Move business rules to domain entities, keep service as orchestrator'
      });
    }
    
    // Services should be stateless
    const hasState = content.match(/private\s+\w+:\s*\w+/g) || 
                    content.match(/public\s+\w+:\s*\w+/g);
    if (hasState && hasState.length > 2) {
      issues.push({
        type: 'warning',
        file: join(servicesPath, service),
        message: `Service has ${hasState.length} stateful properties - services should be stateless`,
        severity: 'low',
        fix: 'Move state to entities or store'
      });
    }
  }
}

// Test 5: Check component coupling
function testComponentCoupling(): void {
  console.log('🔍 Testing component coupling...');
  
  const componentsPath = resolve('apps/web/components/commerce');
  if (!existsSync(componentsPath)) return;
  
  const components = readdirSync(componentsPath)
    .filter(f => f.endsWith('.tsx') && !f.includes('.test.'));
  
  for (const component of components) {
    const content = readFileSync(join(componentsPath, component), 'utf-8');
    
    // Components should not import from infrastructure directly
    const hasInfraImport = content.includes('from\'../lib/commerce/infrastructure\'') ||
                          content.includes('from\'@/lib/commerce/infrastructure\'');
    
    if (hasInfraImport) {
      issues.push({
        type: 'warning',
        file: join(componentsPath, component),
        message: 'Component imports directly from infrastructure layer',
        severity: 'medium',
        fix: 'Import from application layer (hooks/store) instead'
      });
    }
    
    // Components should use hooks for data fetching
    const hasDirectFetch = content.includes('fetch(') || 
                          content.includes('axios');
    const hasHookImport = content.includes('use') && content.includes('from\'./hooks\'');
    
    if (hasDirectFetch && !hasHookImport) {
      issues.push({
        type: 'warning',
        file: join(componentsPath, component),
        message: 'Component has direct data fetching - use custom hooks',
        severity: 'low',
        fix: 'Extract data fetching to custom hook'
      });
    }
  }
}

// Test 6: Check for proper abstraction usage
function testAbstractionUsage(): void {
  console.log('🔍 Testing abstraction usage...');
  
  const adapterPath = resolve('apps/web/lib/commerce/infrastructure/adapters');
  if (!existsSync(adapterPath)) return;
  
  const adapters = readdirSync(adapterPath)
    .filter(f => f.endsWith('.ts') && !f.includes('.test.') && f !== 'index.ts' && f !== 'factory.ts');
  
  // Check factory pattern usage
  const factoryPath = join(adapterPath, 'factory.ts');
  if (existsSync(factoryPath)) {
    const factoryContent = readFileSync(factoryPath, 'utf-8');
    
    for (const adapter of adapters) {
      const adapterName = adapter.replace('.ts', '').replace(/-([a-z])/g, (g) => g[1].toUpperCase());
      const pascalCase = adapterName.charAt(0).toUpperCase() + adapterName.slice(1);
      
      if (!factoryContent.includes(pascalCase)) {
        issues.push({
          type: 'warning',
          file: factoryPath,
          message: `Factory does not include ${pascalCase}`,
          severity: 'medium',
          fix: `Add ${pascalCase} to factory implementation`
        });
      }
    }
  }
}

// Run all tests
console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║    SEPARATION OF CONCERNS STRESS TEST                    ║');
console.log('╚══════════════════════════════════════════════════════════╝\n');

testLayerDependencies();
testDomainPurity();
testRepositoryPattern();
testServiceLayer();
testComponentCoupling();
testAbstractionUsage();

// Report
console.log('\n╔══════════════════════════════════════════════════════════╗');
console.log('║                      TEST RESULTS                        ║');
console.log('╠══════════════════════════════════════════════════════════╣');

const critical = issues.filter(i => i.severity === 'critical');
const high = issues.filter(i => i.severity === 'high');
const medium = issues.filter(i => i.severity === 'medium');
const low = issues.filter(i => i.severity === 'low');

if (issues.length === 0) {
  console.log('║ ✅ All separation of concerns checks passed!             ║');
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
