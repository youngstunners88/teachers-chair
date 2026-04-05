#!/usr/bin/env tsx
/**
 * Routing System Stress Test
 * Tests: Route handlers, HTTP methods, validation, error handling
 */

import { readdirSync, readFileSync, existsSync, statSync } from 'fs';
import { join, resolve } from 'path';

interface RouteIssue {
  type: 'error' | 'warning' | 'performance';
  file: string;
  line?: number;
  message: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  fix?: string;
}

const issues: RouteIssue[] = [];
const API_PATH = resolve('apps/web/app/api');

// Test 1: Check route file structure
function testRouteStructure(): void {
  console.log('🔍 Testing route file structure...');
  
  function scanRoutes(dir: string, depth = 0): void {
    if (!existsSync(dir) || depth > 5) return;
    
    const items = readdirSync(dir);
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        scanRoutes(fullPath, depth + 1);
      } else if (item === 'route.ts') {
        validateRouteFile(fullPath);
      }
    }
  }
  
  scanRoutes(API_PATH);
}

function validateRouteFile(filePath: string): void {
  const content = readFileSync(filePath, 'utf-8');
  
  // Check for HTTP method handlers
  const hasGet = content.includes('export async function GET');
  const hasPost = content.includes('export async function POST');
  const hasPut = content.includes('export async function PUT');
  const hasDelete = content.includes('export async function DELETE');
  const hasPatch = content.includes('export async function PATCH');
  
  if (!hasGet && !hasPost && !hasPut && !hasDelete && !hasPatch) {
    issues.push({
      type: 'error',
      file: filePath,
      message: 'Route file has no HTTP method handlers (GET, POST, PUT, DELETE, PATCH)',
      severity: 'critical',
      fix: 'Add at least one HTTP method handler export'
    });
  }
  
  // Check for error handling
  const hasTryCatch = content.includes('try') && content.includes('catch');
  if (!hasTryCatch) {
    issues.push({
      type: 'warning',
      file: filePath,
      message: 'Route lacks try/catch error handling',
      severity: 'high',
      fix: 'Wrap handler logic in try/catch blocks'
    });
  }
  
  // Check for request validation
  const hasValidation = content.includes('zod') || 
                       content.includes('validate') ||
                       content.includes('schema') ||
                       content.includes('safeParse');
  if (!hasValidation && (hasPost || hasPut || hasPatch)) {
    issues.push({
      type: 'warning',
      file: filePath,
      message: 'POST/PUT/PATCH route lacks input validation',
      severity: 'high',
      fix: 'Add Zod schema validation for request body'
    });
  }
  
  // Check for proper NextResponse usage
  const hasNextResponse = content.includes('NextResponse');
  if (!hasNextResponse) {
    issues.push({
      type: 'error',
      file: filePath,
      message: 'Route does not use NextResponse for responses',
      severity: 'critical',
      fix: 'Import and use NextResponse from next/server'
    });
  }
  
  // Check for CORS headers
  const hasCors = content.includes('Access-Control-Allow-Origin') ||
                 content.includes('cors');
  if (!hasCors && filePath.includes('webhooks')) {
    issues.push({
      type: 'warning',
      file: filePath,
      message: 'Webhook route may need CORS headers',
      severity: 'medium',
      fix: 'Add CORS headers for external webhook providers'
    });
  }
  
  // Check for idempotency handling in webhooks
  if (filePath.includes('webhook')) {
    const hasIdempotency = content.includes('idempotency') ||
                          content.includes('duplicate') ||
                          content.includes('processed');
    if (!hasIdempotency) {
      issues.push({
        type: 'warning',
        file: filePath,
        message: 'Webhook route lacks idempotency handling',
        severity: 'high',
        fix: 'Add idempotency key check to prevent duplicate processing'
      });
    }
  }
  
  // Check for proper async/await
  const hasAsyncAwait = content.match(/async\s+function\s+\w+\s*\(/g);
  if (hasAsyncAwait) {
    for (const match of hasAsyncAwait) {
      const funcName = match.match(/async\s+function\s+(\w+)/)?.[1];
      if (funcName && !content.includes(`await ${funcName}`) && 
          !content.match(new RegExp(`await\\s+.*${funcName}`))) {
        // Check if function itself uses await
        const funcMatch = content.match(new RegExp(`${funcName}[\\s\\S]{0,500}`));
        if (funcMatch && !funcMatch[0].includes('await')) {
          issues.push({
            type: 'performance',
            file: filePath,
            message: `Function ${funcName} is async but has no await calls`,
            severity: 'low',
            fix: 'Remove async keyword or add await calls'
          });
        }
      }
    }
  }
  
  // Check for SQL injection risks
  const hasRawSQL = content.match(/query\s*\(\s*[`"'][^`"']*\$\{/g);
  if (hasRawSQL) {
    issues.push({
      type: 'error',
      file: filePath,
      message: 'Potential SQL injection vulnerability detected',
      severity: 'critical',
      fix: 'Use parameterized queries or ORM methods'
    });
  }
  
  // Check for proper status codes
  const statusCodes = content.match(/status:\s*(\d{3})/g);
  if (statusCodes) {
    for (const status of statusCodes) {
      const code = parseInt(status.match(/\d{3}/)?.[0] || '0');
      if (code === 200 && hasPost) {
        issues.push({
          type: 'warning',
          file: filePath,
          message: 'POST route returns 200, should return 201 for created resources',
          severity: 'low',
          fix: 'Change status to 201 for resource creation'
        });
      }
    }
  }
  
  // Check for rate limiting
  const hasRateLimit = content.includes('rateLimit') ||
                      content.includes('RateLimit') ||
                      content.includes('throttle');
  if (!hasRateLimit && filePath.includes('webhook')) {
    issues.push({
      type: 'performance',
      file: filePath,
      message: 'Webhook route lacks rate limiting',
      severity: 'medium',
      fix: 'Add rate limiting to prevent abuse'
    });
  }
  
  // Check for logging
  const hasLogging = content.includes('console.') ||
                    content.includes('logger') ||
                    content.includes('log.');
  if (!hasLogging && (hasPost || hasPut || hasDelete)) {
    issues.push({
      type: 'warning',
      file: filePath,
      message: 'Mutating route lacks logging',
      severity: 'low',
      fix: 'Add logging for debugging and auditing'
    });
  }
  
  // Check for timeout handling
  const hasTimeout = content.includes('timeout') ||
                    content.includes('AbortController') ||
                    content.includes('signal');
  if (!hasTimeout) {
    issues.push({
      type: 'performance',
      file: filePath,
      message: 'Route lacks timeout handling',
      severity: 'medium',
      fix: 'Add timeout handling for long-running operations'
    });
  }
}

// Test 2: Validate dynamic route parameters
function testDynamicRoutes(): void {
  console.log('🔍 Testing dynamic route parameters...');
  
  function scanForDynamicRoutes(dir: string): void {
    if (!existsSync(dir)) return;
    
    const items = readdirSync(dir);
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        // Check for dynamic route pattern [param]
        if (item.startsWith('[') && item.endsWith(']')) {
          const paramName = item.slice(1, -1);
          const routeFile = join(fullPath, 'route.ts');
          
          if (existsSync(routeFile)) {
            const content = readFileSync(routeFile, 'utf-8');
            
            // Check if parameter is used
            const paramUsed = content.includes(`params.${paramName}`) ||
                            content.includes(`params['${paramName}']`) ||
                            content.includes(`params["${paramName}"]`);
            
            if (!paramUsed) {
              issues.push({
                type: 'warning',
                file: routeFile,
                message: `Dynamic route parameter [${paramName}] defined but not used`,
                severity: 'medium',
                fix: `Use params.${paramName} or remove dynamic segment`
              });
            }
            
            // Check for parameter validation
            const hasValidation = content.includes('z.string') ||
                                content.includes('uuid') ||
                                content.includes('validate');
            if (!hasValidation) {
              issues.push({
                type: 'warning',
                file: routeFile,
                message: `Dynamic route parameter [${paramName}] lacks validation`,
                severity: 'medium',
                fix: 'Add parameter validation (UUID, format, etc.)'
              });
            }
          }
        }
        
        scanForDynamicRoutes(fullPath);
      }
    }
  }
  
  scanForDynamicRoutes(API_PATH);
}

// Test 3: Check for proper middleware usage
function testMiddleware(): void {
  console.log('🔍 Testing middleware configuration...');
  
  const middlewarePath = resolve('apps/web/middleware.ts');
  if (!existsSync(middlewarePath)) {
    issues.push({
      type: 'warning',
      file: 'apps/web/middleware.ts',
      message: 'No middleware.ts file found',
      severity: 'medium',
      fix: 'Create middleware.ts for global request handling'
    });
    return;
  }
  
  const content = readFileSync(middlewarePath, 'utf-8');
  
  // Check for auth middleware
  const hasAuth = content.includes('auth') || content.includes('session');
  if (!hasAuth) {
    issues.push({
      type: 'warning',
      file: middlewarePath,
      message: 'Middleware lacks authentication check',
      severity: 'high',
      fix: 'Add authentication middleware for protected routes'
    });
  }
  
  // Check for route matching
  const hasRouteMatcher = content.includes('matcher') || content.includes('config');
  if (!hasRouteMatcher) {
    issues.push({
      type: 'performance',
      file: middlewarePath,
      message: 'Middleware runs on all routes without matcher config',
      severity: 'medium',
      fix: 'Add config.matcher to limit middleware scope'
    });
  }
}

// Test 4: Validate API consistency
function testAPIConsistency(): void {
  console.log('🔍 Testing API consistency...');
  
  const responses = new Map<string, string[]>();
  
  function collectResponses(dir: string): void {
    if (!existsSync(dir)) return;
    
    const items = readdirSync(dir);
    for (const item of items) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        collectResponses(fullPath);
      } else if (item === 'route.ts') {
        const content = readFileSync(fullPath, 'utf-8');
        
        // Extract response patterns
        const returnTypes = content.match(/NextResponse\.json\s*\(\s*\{[^}]+\}/g);
        if (returnTypes) {
          responses.set(fullPath, returnTypes);
        }
      }
    }
  }
  
  collectResponses(API_PATH);
  
  // Check for consistent error response format
  const errorPatterns = new Set<string>();
  for (const [file, patterns] of responses) {
    for (const pattern of patterns) {
      if (pattern.includes('error')) {
        errorPatterns.add(pattern);
      }
    }
  }
  
  if (errorPatterns.size > 2) {
    issues.push({
      type: 'warning',
      file: 'API Routes',
      message: `Inconsistent error response formats detected (${errorPatterns.size} variations)`,
      severity: 'medium',
      fix: 'Standardize error response structure across all routes'
    });
  }
}

// Run all tests
console.log('╔══════════════════════════════════════════════════════════╗');
console.log('║         ROUTING SYSTEM STRESS TEST                       ║');
console.log('╚══════════════════════════════════════════════════════════╝\n');

testRouteStructure();
testDynamicRoutes();
testMiddleware();
testAPIConsistency();

// Report
console.log('\n╔══════════════════════════════════════════════════════════╗');
console.log('║                      TEST RESULTS                        ║');
console.log('╠══════════════════════════════════════════════════════════╣');

const critical = issues.filter(i => i.severity === 'critical');
const high = issues.filter(i => i.severity === 'high');
const medium = issues.filter(i => i.severity === 'medium');
const low = issues.filter(i => i.severity === 'low');

if (issues.length === 0) {
  console.log('║ ✅ All routing checks passed!                            ║');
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
