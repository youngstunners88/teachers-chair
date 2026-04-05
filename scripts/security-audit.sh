#!/bin/bash

# Teacher's Chair - Security Audit Script
# Performs comprehensive security checks

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
REPORT_FILE="$PROJECT_ROOT/logs/security_audit_$TIMESTAMP.log"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Counters
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0
WARNINGS=0

# Logging
log() {
    echo -e "${BLUE}[CHECK]${NC} $1" | tee -a "$REPORT_FILE"
}

pass() {
    ((TOTAL_CHECKS++))
    ((PASSED_CHECKS++))
    echo -e "${GREEN}[PASS]${NC} $1" | tee -a "$REPORT_FILE"
}

fail() {
    ((TOTAL_CHECKS++))
    ((FAILED_CHECKS++))
    echo -e "${RED}[FAIL]${NC} $1" | tee -a "$REPORT_FILE"
}

warn() {
    ((TOTAL_CHECKS++))
    ((WARNINGS++))
    echo -e "${YELLOW}[WARN]${NC} $1" | tee -a "$REPORT_FILE"
}

# Ensure logs directory exists
mkdir -p "$PROJECT_ROOT/logs"

echo "╔═══════════════════════════════════════════════════════════════╗" | tee -a "$REPORT_FILE"
echo "║              🔒 Teacher's Chair Security Audit                ║" | tee -a "$REPORT_FILE"
echo "╚═══════════════════════════════════════════════════════════════╝" | tee -a "$REPORT_FILE"
echo "" | tee -a "$REPORT_FILE"
echo "Timestamp: $(date)" | tee -a "$REPORT_FILE"
echo "Report: $REPORT_FILE" | tee -a "$REPORT_FILE"
echo "" | tee -a "$REPORT_FILE"

cd "$PROJECT_ROOT"

# ─────────────────────────────────────────────────────────────
# CHECK 1: Dependency Vulnerabilities
# ─────────────────────────────────────────────────────────────
log "Checking dependency vulnerabilities..."

if command -v pnpm &> /dev/null; then
    # Run audit and capture output
    AUDIT_OUTPUT=$(pnpm audit --audit-level=high 2>&1) || true
    
    if echo "$AUDIT_OUTPUT" | grep -q "No known vulnerabilities found"; then
        pass "No high-severity vulnerabilities in dependencies"
    elif echo "$AUDIT_OUTPUT" | grep -q "found [0-9]* vulnerabilities"; then
        VULN_COUNT=$(echo "$AUDIT_OUTPUT" | grep -oE "found [0-9]+ vulnerabilities" | grep -oE "[0-9]+")
        if [[ -n "$VULN_COUNT" && "$VULN_COUNT" -gt 0 ]]; then
            fail "Found $VULN_COUNT vulnerabilities in dependencies"
            echo "$AUDIT_OUTPUT" >> "$REPORT_FILE"
        else
            pass "Dependency audit passed"
        fi
    else
        warn "Could not determine vulnerability status"
    fi
else
    warn "pnpm not found, skipping dependency audit"
fi

# ─────────────────────────────────────────────────────────────
# CHECK 2: Secret Detection
# ─────────────────────────────────────────────────────────────
log "Scanning for secrets and sensitive data..."

# Patterns to check for
SECRETS_PATTERNS=(
    "api[_-]?key.*=.*['\"][a-zA-Z0-9]{32,}['\"]"
    "secret.*=.*['\"][a-zA-Z0-9]{32,}['\"]"
    "password.*=.*['\"][^'\"]+['\"]"
    "private[_-]?key.*=.*['\"][a-zA-Z0-9]{64,}['\"]"
    "token.*=.*['\"]eyJ[a-zA-Z0-9_-]*\.eyJ[a-zA-Z0-9_-]*\.[a-zA-Z0-9_-]*['\"]"
)

SECRETS_FOUND=0
for pattern in "${SECRETS_PATTERNS[@]}"; do
    if grep -r -i -E "$pattern" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.json" . 2>/dev/null | grep -v "node_modules" | grep -v ".next" | grep -v "dist"; then
        ((SECRETS_FOUND++))
    fi
done

if [[ $SECRETS_FOUND -eq 0 ]]; then
    pass "No secrets detected in source code"
else
    fail "Potential secrets found in source code ($SECRETS_FOUND patterns)"
fi

# ─────────────────────────────────────────────────────────────
# CHECK 3: Environment Variables
# ─────────────────────────────────────────────────────────────
log "Checking environment variable security..."

if [[ -f ".env" ]]; then
    fail ".env file exists (should use .env.local)"
else
    pass "No .env file in repository"
fi

if [[ -f ".env.example" ]]; then
    pass ".env.example template exists"
else
    warn "No .env.example template found"
fi

# Check for hardcoded API keys in source
if grep -r "sk-[a-zA-Z0-9]{48}" --include="*.ts" --include="*.tsx" . 2>/dev/null | grep -v "node_modules"; then
    fail "Hardcoded API keys found in source"
else
    pass "No hardcoded API keys detected"
fi

# ─────────────────────────────────────────────────────────────
# CHECK 4: TypeScript Configuration
# ─────────────────────────────────────────────────────────────
log "Checking TypeScript strict mode..."

if [[ -f "tsconfig.json" ]]; then
    if grep -q '"strict": true' tsconfig.json || grep -q '"strict":\s*true' tsconfig.json; then
        pass "TypeScript strict mode enabled"
    else
        warn "TypeScript strict mode not enabled"
    fi
else
    warn "tsconfig.json not found"
fi

# ─────────────────────────────────────────────────────────────
# CHECK 5: ESLint Security Rules
# ─────────────────────────────────────────────────────────────
log "Checking ESLint security configuration..."

if [[ -f ".eslintrc.js" ]] || [[ -f ".eslintrc.json" ]] || [[ -f ".eslintrc" ]]; then
    if grep -q "security" .eslintrc* 2>/dev/null; then
        pass "ESLint security plugin configured"
    else
        warn "ESLint security plugin not detected"
    fi
else
    warn "ESLint configuration not found"
fi

# ─────────────────────────────────────────────────────────────
# CHECK 6: Content Security Policy
# ─────────────────────────────────────────────────────────────
log "Checking Content Security Policy headers..."

CSP_CHECK=$(grep -r "Content-Security-Policy" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.json" . 2>/dev/null | grep -v "node_modules" | grep -v ".next" || true)

if [[ -n "$CSP_CHECK" ]]; then
    pass "CSP headers configured"
else
    warn "No CSP headers detected - consider adding security headers"
fi

# ─────────────────────────────────────────────────────────────
# CHECK 7: Input Validation
# ─────────────────────────────────────────────────────────────
log "Checking input validation patterns..."

VALIDATION_COUNT=$(grep -r "z\." --include="*.ts" --include="*.tsx" . 2>/dev/null | grep -v "node_modules" | wc -l || echo "0")

if [[ "$VALIDATION_COUNT" -gt 0 ]]; then
    pass "Zod validation schemas found ($VALIDATION_COUNT occurrences)"
else
    warn "Zod validation not detected - consider adding input validation"
fi

# ─────────────────────────────────────────────────────────────
# CHECK 8: HTTPS Enforcement
# ─────────────────────────────────────────────────────────────
log "Checking HTTPS enforcement..."

HTTPS_CHECK=$(grep -r "https://" --include="*.ts" --include="*.tsx" --include="*.env*" . 2>/dev/null | grep -v "node_modules" | grep -v "localhost" | grep -v "http://localhost" | head -5 || true)

if [[ -n "$HTTPS_CHECK" ]]; then
    pass "HTTPS URLs detected in configuration"
else
    warn "HTTPS enforcement not detected"
fi

# ─────────────────────────────────────────────────────────────
# CHECK 9: Rate Limiting
# ─────────────────────────────────────────────────────────────
log "Checking rate limiting implementation..."

RATE_LIMIT_CHECK=$(grep -r "rate.*limit\|RateLimit\|throttle" --include="*.ts" --include="*.tsx" --include="*.mo" . 2>/dev/null | grep -v "node_modules" | head -5 || true)

if [[ -n "$RATE_LIMIT_CHECK" ]]; then
    pass "Rate limiting implementation detected"
else
    warn "Rate limiting not explicitly detected"
fi

# ─────────────────────────────────────────────────────────────
# CHECK 10: Dependencies with Known Issues
# ─────────────────────────────────────────────────────────────
log "Checking for deprecated/vulnerable dependencies..."

# Check for known problematic packages
PROBLEMATIC_DEPS=("event-stream" "flatmap-stream" "left-pad")

for dep in "${PROBLEMATIC_DEPS[@]}"; do
    if grep -r "\"$dep\"" package.json pnpm-lock.yaml 2>/dev/null; then
        fail "Known vulnerable dependency found: $dep"
    fi
done

pass "No known vulnerable dependencies detected"

# ─────────────────────────────────────────────────────────────
# SUMMARY
# ─────────────────────────────────────────────────────────────
echo "" | tee -a "$REPORT_FILE"
echo "╔═══════════════════════════════════════════════════════════════╗" | tee -a "$REPORT_FILE"
echo "║                      AUDIT SUMMARY                            ║" | tee -a "$REPORT_FILE"
echo "╚═══════════════════════════════════════════════════════════════╝" | tee -a "$REPORT_FILE"
echo "" | tee -a "$REPORT_FILE"
echo "Total Checks: $TOTAL_CHECKS" | tee -a "$REPORT_FILE"
echo -e "${GREEN}Passed: $PASSED_CHECKS${NC}" | tee -a "$REPORT_FILE"

if [[ $WARNINGS -gt 0 ]]; then
    echo -e "${YELLOW}Warnings: $WARNINGS${NC}" | tee -a "$REPORT_FILE"
fi

if [[ $FAILED_CHECKS -gt 0 ]]; then
    echo -e "${RED}Failed: $FAILED_CHECKS${NC}" | tee -a "$REPORT_FILE"
fi

echo "" | tee -a "$REPORT_FILE"

# Calculate score
if [[ $TOTAL_CHECKS -gt 0 ]]; then
    SCORE=$((PASSED_CHECKS * 100 / TOTAL_CHECKS))
    echo "Security Score: $SCORE%" | tee -a "$REPORT_FILE"
    
    if [[ $SCORE -ge 90 ]]; then
        echo -e "Status: ${GREEN}SECURE${NC}" | tee -a "$REPORT_FILE"
    elif [[ $SCORE -ge 70 ]]; then
        echo -e "Status: ${YELLOW}ACCEPTABLE${NC}" | tee -a "$REPORT_FILE"
    else
        echo -e "Status: ${RED}NEEDS ATTENTION${NC}" | tee -a "$REPORT_FILE"
    fi
fi

echo "" | tee -a "$REPORT_FILE"
echo "Report saved to: $REPORT_FILE" | tee -a "$REPORT_FILE"

# Exit with error code if there are failures
if [[ $FAILED_CHECKS -gt 0 ]]; then
    exit 1
fi
