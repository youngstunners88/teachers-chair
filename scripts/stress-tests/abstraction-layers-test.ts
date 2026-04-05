#!/usr/bin/env tsx
/**
 * Abstraction Layers Stress Test
 * Tests: Interface completeness, implementation consistency, abstraction leaks
 */

import { readFileSync, existsSync, readdirSync, statSync } from 'fs';
import { resolve, join } from 'path';

interface AbstractionIssue {
  type: 'error' | 'warning' | 'performance';
  file: string;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  fix?: string;
}

const issues: AbstractionIssue[] = [];

// Test 1: Check interface completeness
function testInterfaceCompleteness(): void {
  console.log('🔍 Testing interface completeness...');
  
  const domainPath = resolve('apps/web/lib/commerce/domain');
  if (!existsSync(domainPath)) return;
  
  function scanFiles(dir: string): void {
    const items = readdirSync(dir);
    
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        scanFiles(fullPath);
      } else if (item.endsWith('.ts') && !item.includes('.test.')) {
        const content = readFileSync(fullPath, 'utf-8');
        
        // Check for empty interfaces
        const emptyInterfaces = content.match(/interface\s+\w+\s*\{\s*\}/g);
        if (emptyInterfaces) {
          for (const iface of emptyInterfaces) {
            const name = iface.match(/interface\s+(\w+)/)?.[1];
            issues.push({
              type: 'warning',
              file: fullPath,
              message: `Empty interface: ${name}`,
              severity: 'medium',
              fix: 'Add properties to interface or remove it'
            });
          }
        }
        
        // Check for 'any' in interfaces
        const anyInInterface = content.match(/interface\s+\w+\s*\{[\s\S]*?:\s*any[\s\S]*?\}/g);
        if (anyInInterface) {
          issues.push({
            type: 'warning',
            file: fullPath,
            message: `Interface uses 'any' type - reduces type safety`,
            severity: 'medium',
            fix: 'Replace any with specific types or unknown'
          });
        }
        
        // Check for optional properties without defaults
        const optionalWithoutDocs = content.match(/\w+\?:\s*\w+[^;]*;/g);
        if (optionalWithoutDocs) {
          for (const prop of optionalWithoutDocs) {
            // Simple check - in real code, verify JSDoc presence
            if (!content.includes('/**') && !content.includes('*')) {
              issues.push({
                type: 'performance',
                file: fullPath,
                message: `Optional property lacks documentation: ${prop.slice(0, 30)}`,
                severity: 'low',
                fix: 'Add JSDoc comment explaining when property is undefined'
              });
            }
          }
        }
      }
    }
  }
  
  scanFiles(domainPath);
}

// Test 2: Check implementation consistency
function testImplementationConsistency(): void {
  console.log('🔍 Testing implementation consistency...');
  
  const adaptersPath = resolve('apps/web/lib/commerce/infrastructure/adapters');
  const factoryPath = join(adaptersPath, 'factory.ts');
  
  if (!existsSync(factoryPath)) return;
  
  const factoryContent = readFileSync(factoryPath, 'utf-8');
  
  // Extract adapter types from factory
  const adapterTypes = factoryContent.match(/case\s+['"](\w+)['"]/g);
  
  if (adapterTypes) {
    for (const typeMatch of adapterTypes) {
      const type = typeMatch.match(/['"](\w+)['"]/)?.[1];
      if (type) {
        // Check if corresponding adapter exists
        const adapterName = type.replace(/_([a-z])/g, (g) => g[1].toUpperCase()) + 'Adapter';
        const adapterFiles = readdirSync(adaptersPath)
          .filter(f => f.endsWith('.ts') && !f.includes('.test.'));
        
        const hasAdapter = adapterFiles.some(f => 
          f.toLowerCase().includes(type.toLowerCase().replace('_', ''))
        );
        
        if (!hasAdapter) {
          issues.push({
            type: 'warning',
            file: factoryPath,
            message: `Factory references '${type}' but adapter implementation may be missing`,
            severity: 'medium',
            fix: `Verify ${adapterName} exists in adapters directory`
          });
        }
      }
    }
  }
  
  // Check all adapters implement required methods
  const adapters = readdirSync(adaptersPath)
    .filter(f => f.endsWith('.ts') && !f.includes('.test.') && f !== 'index.ts' && f !== 'factory.ts');
  
  for (const adapter of adapters) {
    const content = readFileSync(join(adaptersPath, adapter), 'utf-8');
    
    const requiredMethods = ['createPayment', 'verifyPayment'];
    for (const method of requiredMethods) {
      if (!content.includes(method)) {
        issues.push({
          type: 'error',
          file: join(adaptersPath, adapter),
          message: `Adapter missing required method: ${method}`,
          severity: 'critical',
          fix: `Implement ${method} method`
        });
      }
    }
  }
}

// Test 3: Check for abstraction leaks
function testAbstractionLeaks(): void {
  console.log('🔍 Testing for abstraction leaks...');
  
  // Application layer should not know about infrastructure details
  const applicationPath = resolve('apps/web/lib/commerce/application');
  if (!existsSync(applicationPath)) return;
  
  function scanApplication(dir: string): void {
    const items = readdirSync(dir);
    
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        scanApplication(fullPath);
      } else if (item.endsWith('.ts') && !item.includes('.test.')) {
        const content = readFileSync(fullPath, 'utf-8');
        
        // Check for infrastructure imports in application
        const infraImports = [
          { pattern: /from\s+['"]\..*adapter/g, name: 'adapter' },
          { pattern: /from\s+['"]\..*supabase/g, name: 'supabase' },
          { pattern: /from\s+['"]\..*prisma/g, name: 'prisma' },
          { pattern: /from\s+['"]\..*api\//g, name: 'api client' }
        ];
        
        for (const { pattern, name } of infraImports) {
          if (pattern.test(content)) {
            issues.push({
              type: 'error',
              file: fullPath,
              message: `Application layer imports infrastructure: ${name}`,
              severity: 'critical',
              fix: 'Use dependency injection or repository pattern'
            });
          }
        }
        
        // Check for specific implementation references
        const implReferences = ['WeChatPay', 'Alipay', 'SupabaseClient', 'PrismaClient'];
        for (const ref of implReferences) {
          if (content.includes(ref) && !content.includes('interface') && !content.includes('type')) {
            issues.push({
              type: 'warning',
              file: fullPath,
              message: `Application references concrete implementation: ${ref}`,
              severity: 'high',
              fix: 'Reference abstraction (interface) instead of concrete class'
            });
          }
        }
      }
    }
  }
  
  scanApplication(applicationPath);
}

// Test 4: Check factory pattern implementation
function testFactoryPattern(): void {
  console.log('🔍 Testing factory pattern implementation...');
  
  const factoryPath = resolve('apps/web/lib/commerce/infrastructure/adapters/factory.ts');
  if (!existsSync(factoryPath)) {
    issues.push({
      type: 'error',
      file: 'factory.ts',
      message: 'Factory pattern implementation missing',
      severity: 'critical',
      fix: 'Create factory.ts for adapter instantiation'
    });
    return;
  }
  
  const content = readFileSync(factoryPath, 'utf-8');
  
  // Check for factory method
  if (!content.includes('create') && !content.includes('getAdapter')) {
    issues.push({
      type: 'error',
      file: factoryPath,
      message: 'Factory lacks creation method',
      severity: 'critical',
      fix: 'Add create() or getAdapter() method'
    });
  }
  
  // Check for type safety
  if (!content.includes('PaymentGateway') && !content.includes('interface')) {
    issues.push({
      type: 'warning',
      file: factoryPath,
      message: 'Factory may lack return type annotation',
      severity: 'medium',
      fix: 'Add return type to factory method'
    });
  }
  
  // Check for error handling
  if (!content.includes('throw') && !content.includes('Error') && !content.includes('null')) {
    issues.push({
      type: 'warning',
      file: factoryPath,
      message: 'Factory lacks error handling for unknown types',
      severity: 'medium',
      fix: 'Add default case with error or null return'
    });
  }
}

// Test 5: Check strategy pattern usage
function testStrategyPattern(): void {
  console.log('🔍 Testing strategy pattern usage...');
  
  const adaptersPath = resolve('apps/web/lib/commerce/infrastructure/adapters');
  if (!existsSync(adaptersPath)) return;
  
  const adapters = readdirSync(adaptersPath)
    .filter(f => f.endsWith('.ts') && !f.includes('.test.') && f !== 'index.ts' && f !== 'factory.ts');
  
  if (adapters.length > 1) {
    // Check if they share a common interface
    const firstAdapter = readFileSync(join(adaptersPath, adapters[0]), 'utf-8');
    const hasImplements = firstAdapter.match(/implements\s+(\w+)/);
    
    if (!hasImplements) {
      issues.push({
        type: 'warning',
        file: join(adaptersPath, adapters[0]),
        message: 'Adapters may not implement a shared interface - strategy pattern incomplete',
        severity: 'high',
        fix: 'Ensure all adapters implement the same interface'
      });
    }
    
    // Check for consistent method signatures
    const methods = ['createPayment', 'verifyPayment', 'refund'];
    for (const adapter of adapters) {
      const content = readFileSync(join(adaptersPath, adapter), 'utf-8');
      
      for (const method of methods) {
        if (!content.includes(method)) {
          issues.push({
            type: 'warning',
            file: join(adaptersPath, adapter),
            message: `Adapter ${adapter} missing method: ${method}`,
            severity: 'medium',
            fix: `Implement ${method} or add to interface as optional`
          });
        }
      }
    }
  }
}

// Test 6: Check adapter pattern correctness
function testAdapterPattern(): void {
  console.log('🔍 Testing adapter pattern correctness...');
  
  const adaptersPath = resolve('apps/web/lib/commerce/infrastructure/adapters');
  if (!existsSync(adaptersPath)) return;
  
  const adapterFiles = readdirSync(adaptersPath)
    .filter(f => f.endsWith('.ts') && !f.includes('.test.') && f !== 'index.ts' && f !== 'factory.ts');
  
  for (const adapter of adapterFiles) {
    const content = readFileSync(join(adaptersPath, adapter), 'utf-8');
    
    // Check for class definition
    const hasClass = content.match(/class\s+\w+Adapter/);
    if (!hasClass) {
      issues.push({
        type: 'warning',
        file: join(adaptersPath, adapter),
        message: `Adapter ${adapter} may not follow class-based adapter pattern`,
        severity: 'low',
        fix: 'Consider using class-based adapter for consistency'
      });
    }
    
    // Check for type property (good for runtime type checking)
    const hasType = content.match(/readonly\s+(type|identifier)/);
    if (!hasType) {
      issues.push({
        type: 'performance',
        file: join(adaptersPath, adapter),
        message: `Adapter ${adapter} lacks type identifier`,
        severity: 'low',
        fix: 'Add readonly type or identifier property'
      });
    }
  }
}

// Test 7: Check for proper error abstraction
function testErrorAbstraction(): void {
  console.log('🔍 Testing error abstraction...');
  
  const domainPath = resolve('apps/web/lib/commerce/domain');
  if (!existsSync(domainPath)) return;
  
  // Check for custom error classes
  const hasCustomErrors = readdirSync(domainPath, { recursive: true })
    .some(f => typeof f === 'string' && (f.includes('error') || f.includes('Error')) && f.endsWith('.ts'));
  
  if (!hasCustomErrors) {
    issues.push({
      type: 'warning',
      file: domainPath,
      message: 'No custom error classes found in domain',
      severity: 'medium',
      fix: 'Create domain-specific error classes for better error handling'
    });
  }
  
  // Check adapters throw domain errors not library errors
  const adaptersPath = resolve('apps/web/lib/commerce/infrastructure/adapters');
  if (existsSync(adaptersPath)) {
    const adapters = readdirSync(adaptersPath)
      .filter(f => f.endsWith('.ts') && !f.includes('.test.') && f !== 'index.ts');
    
    for (const adapter of adapters) {
      const content = readFileSync(join(adaptersPath, adapter), 'utf-8');
      
      // Check for library-specific errors
      const libErrors = ['WeChatPayError', 'AlipayError', 'SupabaseError', 'AxiosError'];
      for (const error of libErrors) {
        if (content.includes(error)) {
          issues.push({
            type: 'warning',
            file: join(adaptersPath, adapter),
            message: `Adapter throws library-specific error: ${error}`,
            severity: 'medium',
            fix: 'Wrap library errors in domain errors'
          });
        }
      }
    }
  }
}

// Run all tests
console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║       ABSTRACTION LAYERS STRESS TEST                     ║');
console.log('╚══════════════════════════════════════════════════════════╝\n');

testInterfaceCompleteness();
testImplementationConsistency();
testAbstractionLeaks();
testFactoryPattern();
testStrategyPattern();
testAdapterPattern();
testErrorAbstraction();

// Report
console.log('\n╔══════════════════════════════════════════════════════════╗');
console.log('║                      TEST RESULTS                        ║');
console.log('╠══════════════════════════════════════════════════════════╣');

const critical = issues.filter(i => i.severity === 'critical');
const high = issues.filter(i => i.severity === 'high');
const medium = issues.filter(i => i.severity === 'medium');
const low = issues.filter(i => i.severity === 'low');

if (issues.length === 0) {
  console.log('║ ✅ All abstraction layer checks passed!                  ║');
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
