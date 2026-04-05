#!/usr/bin/env tsx
/**
 * Master Test Runner for Commerce System
 * Executes all stress tests and generates comprehensive audit report
 */

import { execSync } from 'child_process';
import { existsSync } from 'fs';

interface TestResult {
  name: string;
  status: 'passed' | 'failed' | 'skipped';
  errors: number;
  warnings: number;
  duration: number;
  output: string;
}

const results: TestResult[] = [];

const tests = [
  {
    name: 'File & Folder System Integrity',
    script: 'file-integrity-test.ts',
    critical: true
  },
  {
    name: 'Routing System',
    script: 'routing-stress-test.ts',
    critical: true
  },
  {
    name: 'State Management',
    script: 'state-management-test.ts',
    critical: true
  },
  {
    name: 'Separation of Concerns',
    script: 'separation-of-concerns-test.ts',
    critical: true
  },
  {
    name: 'Modularity Mechanisms',
    script: 'modularity-test.ts',
    critical: false
  },
  {
    name: 'Abstraction Layers',
    script: 'abstraction-layers-test.ts',
    critical: true
  }
];

async function runTest(test: typeof tests[0]): Promise<TestResult> {
  const scriptPath = `scripts/stress-tests/${test.script}`;
  
  if (!existsSync(scriptPath)) {
    return {
      name: test.name,
      status: 'skipped',
      errors: 0,
      warnings: 0,
      duration: 0,
      output: 'Test script not found'
    };
  }
  
  const startTime = Date.now();
  
  try {
    const output = execSync(`npx tsx ${scriptPath}`, {
      encoding: 'utf-8',
      cwd: process.cwd(),
      timeout: 60000
    });
    
    const duration = Date.now() - startTime;
    
    return {
      name: test.name,
      status: 'passed',
      errors: 0,
      warnings: 0,
      duration,
      output
    };
  } catch (error: any) {
    const duration = Date.now() - startTime;
    const output = error.stdout || error.message || '';
    
    // Parse output for errors and warnings
    const errorMatch = output.match(/Found (\d+) critical/g);
    const warningMatch = output.match(/(\d+) high, (\d+) medium, (\d+) low/g);
    
    const errors = errorMatch ? parseInt(errorMatch[0].match(/\d+/)?.[0] || '0') : 0;
    const warnings = warningMatch ? 
      parseInt(warningMatch[0].split(',')[0].match(/\d+/)?.[0] || '0') +
      parseInt(warningMatch[0].split(',')[1].match(/\d+/)?.[0] || '0') +
      parseInt(warningMatch[0].split(',')[2].match(/\d+/)?.[0] || '0') : 0;
    
    return {
      name: test.name,
      status: 'failed',
      errors,
      warnings,
      duration,
      output
    };
  }
}

async function runAllTests(): Promise<void> {
  console.log('╔══════════════════════════════════════════════════════════════════╗');
  console.log('║           COMPREHENSIVE STRESS TEST SUITE                        ║');
  console.log('║           Teacher\'s Chair Commerce System v7.0.0                  ║');
  console.log('╚══════════════════════════════════════════════════════════════════╝\n');
  
  console.log(`Running ${tests.length} test suites...\n`);
  
  for (const test of tests) {
    console.log(`⏳ Running: ${test.name}...`);
    const result = await runTest(test);
    results.push(result);
    
    const icon = result.status === 'passed' ? '✅' : 
                result.status === 'failed' ? '❌' : '⏭️';
    console.log(`${icon} ${test.name}: ${result.status.toUpperCase()} (${result.duration}ms)\n`);
  }
}

function generateReport(): void {
  console.log('\n╔══════════════════════════════════════════════════════════════════╗');
  console.log('║                     FINAL AUDIT REPORT                           ║');
  console.log('╠══════════════════════════════════════════════════════════════════╣');
  
  const passed = results.filter(r => r.status === 'passed').length;
  const failed = results.filter(r => r.status === 'failed').length;
  const skipped = results.filter(r => r.status === 'skipped').length;
  const totalErrors = results.reduce((sum, r) => sum + r.errors, 0);
  const totalWarnings = results.reduce((sum, r) => sum + r.warnings, 0);
  
  console.log(`║ Total Tests: ${tests.length.toString().padEnd(53)} ║`);
  console.log(`║ ✅ Passed:   ${passed.toString().padEnd(53)} ║`);
  console.log(`║ ❌ Failed:   ${failed.toString().padEnd(53)} ║`);
  console.log(`║ ⏭️ Skipped:  ${skipped.toString().padEnd(53)} ║`);
  console.log('╠══════════════════════════════════════════════════════════════════╣');
  console.log(`║ 🔴 Total Critical Errors: ${totalErrors.toString().padEnd(41)} ║`);
  console.log(`║ 🟡 Total Warnings:        ${totalWarnings.toString().padEnd(41)} ║`);
  console.log('╠══════════════════════════════════════════════════════════════════╣');
  
  // Detailed results
  console.log('║ DETAILED RESULTS:                                                ║');
  console.log('╠══════════════════════════════════════════════════════════════════╣');
  
  for (const result of results) {
    const statusIcon = result.status === 'passed' ? '✅' : 
                      result.status === 'failed' ? '❌' : '⏭️';
    const statusColor = result.status === 'passed' ? '' : 
                       result.status === 'failed' ? '\x1b[31m' : '\x1b[33m';
    const reset = '\x1b[0m';
    
    console.log(`║ ${statusIcon} ${result.name.slice(0, 50).padEnd(50)} ║`);
    console.log(`║    Status: ${result.status.toUpperCase().padEnd(53)} ║`);
    
    if (result.errors > 0) {
      console.log(`║    Errors:   ${result.errors.toString().padEnd(52)} ║`);
    }
    if (result.warnings > 0) {
      console.log(`║    Warnings: ${result.warnings.toString().padEnd(52)} ║`);
    }
    console.log(`║    Duration: ${(result.duration + 'ms').padEnd(52)} ║`);
    console.log('╠══════════════════════════════════════════════════════════════════╣');
  }
  
  // Overall assessment
  console.log('║ OVERALL ASSESSMENT:                                              ║');
  console.log('╠══════════════════════════════════════════════════════════════════╣');
  
  if (failed === 0 && totalErrors === 0) {
    console.log('║ ✅ ALL SYSTEMS OPERATIONAL                                       ║');
    console.log('║    The commerce system passes all integrity checks.              ║');
    console.log('║    Code quality: EXCELLENT                                       ║');
  } else if (failed === 0 && totalErrors === 0 && totalWarnings < 10) {
    console.log('║ ✅ SYSTEMS FUNCTIONAL WITH MINOR WARNINGS                        ║');
    console.log('║    The commerce system is functional with minor improvements.    ║');
    console.log('║    Code quality: GOOD                                            ║');
  } else if (totalErrors < 5) {
    console.log('║ ⚠️  SYSTEMS FUNCTIONAL WITH ISSUES                               ║');
    console.log('║    The commerce system works but has issues to address.          ║');
    console.log('║    Code quality: NEEDS IMPROVEMENT                               ║');
  } else {
    console.log('║ 🔴 CRITICAL ISSUES DETECTED                                      ║');
    console.log('║    The commerce system has critical issues requiring fixes.      ║');
    console.log('║    Code quality: POOR                                            ║');
  }
  
  console.log('╠══════════════════════════════════════════════════════════════════╣');
  console.log('║ RECOMMENDATIONS:                                                 ║');
  console.log('╠══════════════════════════════════════════════════════════════════╣');
  
  if (totalErrors > 0) {
    console.log('║ 1. Address critical errors before production deployment          ║');
  }
  if (totalWarnings > 10) {
    console.log('║ 2. Review and reduce warnings for better maintainability         ║');
  }
  if (results.some(r => r.name.includes('Separation') && r.status === 'failed')) {
    console.log('║ 3. Enforce layer boundaries - fix dependency violations          ║');
  }
  if (results.some(r => r.name.includes('State') && r.status === 'failed')) {
    console.log('║ 4. Improve state management patterns and immutability            ║');
  }
  if (results.some(r => r.name.includes('Abstraction') && r.status === 'failed')) {
    console.log('║ 5. Complete abstraction layer implementations                    ║');
  }
  
  console.log('╚══════════════════════════════════════════════════════════════════╝');
  
  // Exit with appropriate code
  const criticalFailures = results.filter((r, i) => 
    r.status === 'failed' && tests[i].critical
  ).length;
  
  process.exit(criticalFailures > 0 ? 1 : 0);
}

// Run the tests
runAllTests().then(generateReport).catch(error => {
  console.error('Test runner failed:', error);
  process.exit(1);
});
