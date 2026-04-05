#!/bin/bash
#
# Module Health Check Script
# 
# Validates module boundaries, checks for dependency violations,
# and reports on code organization health.
#
# Usage:
#   ./scripts/module-health-check.sh          # Full health check
#   ./scripts/module-health-check.sh --fix    # Auto-fix where possible
#   ./scripts/module-health-check.sh --json   # Output JSON for CI
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
APPS_WEB_DIR="$PROJECT_ROOT/apps/web"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Flags
FIX_MODE=false
JSON_MODE=false
VERBOSE=false

# Results
ERRORS=()
WARNINGS=()
INFOS=()

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --fix)
      FIX_MODE=true
      shift
      ;;
    --json)
      JSON_MODE=true
      shift
      ;;
    --verbose)
      VERBOSE=true
      shift
      ;;
    -h|--help)
      echo "Module Health Check Script"
      echo ""
      echo "Usage: $0 [OPTIONS]"
      echo ""
      echo "Options:"
      echo "  --fix       Auto-fix issues where possible"
      echo "  --json      Output results as JSON"
      echo "  --verbose   Show detailed output"
      echo "  -h, --help  Show this help"
      exit 0
      ;;
    *)
      echo "Unknown option: $1"
      exit 1
      ;;
  esac
done

# =============================================================================
# UTILITY FUNCTIONS
# =============================================================================

log_error() {
  if [ "$JSON_MODE" = false ]; then
    echo -e "${RED}✗ $1${NC}"
  fi
  ERRORS+=("$1")
}

log_warning() {
  if [ "$JSON_MODE" = false ]; then
    echo -e "${YELLOW}⚠ $1${NC}"
  fi
  WARNINGS+=("$1")
}

log_info() {
  if [ "$JSON_MODE" = false ] && [ "$VERBOSE" = true ]; then
    echo -e "${BLUE}ℹ $1${NC}"
  fi
  INFOS+=("$1")
}

log_success() {
  if [ "$JSON_MODE" = false ]; then
    echo -e "${GREEN}✓ $1${NC}"
  fi
}

# =============================================================================
# CHECK FUNCTIONS
# =============================================================================

check_barrel_exports() {
  log_info "Checking barrel exports..."
  
  local missing=()
  
  # Check main lib index
  if [ ! -f "$APPS_WEB_DIR/lib/index.ts" ]; then
    missing+=("lib/index.ts")
  fi
  
  # Check domain layer
  if [ ! -f "$APPS_WEB_DIR/lib/domain/index.ts" ]; then
    missing+=("lib/domain/index.ts")
  fi
  
  # Check application layer
  if [ ! -f "$APPS_WEB_DIR/lib/application/index.ts" ]; then
    missing+=("lib/application/index.ts")
  fi
  
  # Check infrastructure layer
  if [ ! -f "$APPS_WEB_DIR/lib/infrastructure/index.ts" ]; then
    missing+=("lib/infrastructure/index.ts")
  fi
  
  # Check features
  for feature_dir in "$APPS_WEB_DIR/lib/features"/*; do
    if [ -d "$feature_dir" ]; then
      feature_name=$(basename "$feature_dir")
      if [ ! -f "$feature_dir/index.ts" ]; then
        missing+=("lib/features/$feature_name/index.ts")
      fi
    fi
  done
  
  if [ ${#missing[@]} -eq 0 ]; then
    log_success "All barrel exports present"
  else
    for item in "${missing[@]}"; do
      log_warning "Missing barrel export: $item"
    done
  fi
}

check_layer_dependencies() {
  log_info "Checking Clean Architecture layer dependencies..."
  
  local violations=()
  
  # Check domain layer doesn't import from infrastructure
  if grep -r "from.*infrastructure" "$APPS_WEB_DIR/lib/domain" --include="*.ts" 2>/dev/null; then
    violations+=("Domain layer imports from Infrastructure")
  fi
  
  # Check domain layer doesn't import from application
  if grep -r "from.*application" "$APPS_WEB_DIR/lib/domain" --include="*.ts" 2>/dev/null; then
    violations+=("Domain layer imports from Application")
  fi
  
  # Check application layer doesn't import from infrastructure
  if grep -r "from.*infrastructure" "$APPS_WEB_DIR/lib/application" --include="*.ts" 2>/dev/null; then
    violations+=("Application layer imports from Infrastructure")
  fi
  
  if [ ${#violations[@]} -eq 0 ]; then
    log_success "Layer dependencies valid"
  else
    for violation in "${violations[@]}"; do
      log_error "Layer violation: $violation"
    done
  fi
}

check_direct_icp_usage() {
  log_info "Checking for direct ICP usage in components..."
  
  local violations=()
  
  # Components should use repositories, not direct ICP calls
  while IFS= read -r file; do
    if grep -q "icpAgentClient\|AgentCanister\|MemoryCanister" "$file" 2>/dev/null; then
      violations+=("$file")
    fi
  done < <(find "$APPS_WEB_DIR/components" -name "*.tsx" 2>/dev/null)
  
  if [ ${#violations[@]} -eq 0 ]; then
    log_success "No direct ICP usage in components"
  else
    for file in "${violations[@]}"; do
      log_warning "Direct ICP usage in component: $file"
    done
  fi
}

check_circular_dependencies() {
  log_info "Checking for circular dependencies..."
  
  cd "$PROJECT_ROOT"
  
  if command -v madge &> /dev/null; then
    local circular
    circular=$(madge --circular --extensions ts,tsx "$APPS_WEB_DIR" 2>/dev/null || echo "")
    
    if [ -z "$circular" ]; then
      log_success "No circular dependencies detected"
    else
      log_error "Circular dependencies found:"
      echo "$circular"
    fi
  else
    log_info "madge not installed, skipping circular dependency check"
    log_info "Install with: npm install -g madge"
  fi
}

check_feature_isolation() {
  log_info "Checking feature isolation..."
  
  local violations=()
  
  # Features should not import from other features
  for feature_dir in "$APPS_WEB_DIR/lib/features"/*; do
    if [ -d "$feature_dir" ]; then
      feature_name=$(basename "$feature_dir")
      
      # Check if this feature imports from other features
      for other_dir in "$APPS_WEB_DIR/lib/features"/*; do
        if [ -d "$other_dir" ]; then
          other_name=$(basename "$other_dir")
          if [ "$feature_name" != "$other_name" ]; then
            if grep -r "from.*features/$other_name" "$feature_dir" --include="*.ts" 2>/dev/null; then
              violations+=("$feature_name imports from $other_name")
            fi
          fi
        fi
      done
    fi
  done
  
  if [ ${#violations[@]} -eq 0 ]; then
    log_success "Feature isolation maintained"
  else
    for violation in "${violations[@]}"; do
      log_warning "Feature coupling: $violation"
    done
  fi
}

check_lazy_loading() {
  log_info "Checking lazy loading configuration..."
  
  if [ ! -f "$APPS_WEB_DIR/lib/lazy-features.ts" ]; then
    log_warning "Missing lazy-features.ts configuration"
  else
    log_success "Lazy loading configuration present"
  fi
  
  # Check for heavy imports that should be lazy
  local heavy_imports=("@radix-ui/react-dialog" "@radix-ui/react-dropdown-menu" "three")
  
  for import in "${heavy_imports[@]}"; do
    if grep -r "import.*from.*$import" "$APPS_WEB_DIR/components" --include="*.tsx" 2>/dev/null | grep -v "dynamic" > /dev/null; then
      log_warning "Potential heavy import: $import (consider lazy loading)"
    fi
  done
}

check_test_coverage() {
  log_info "Checking test coverage..."
  
  cd "$PROJECT_ROOT"
  
  if [ -f "vitest.config.ts" ] || [ -f "vitest.config.mts" ]; then
    # Run coverage check if available
    if pnpm vitest run --coverage 2>/dev/null | grep -q "ERROR"; then
      log_warning "Test coverage check failed"
    else
      log_success "Test coverage check passed"
    fi
  else
    log_info "No vitest config found, skipping coverage check"
  fi
}

check_typescript_errors() {
  log_info "Checking TypeScript errors..."
  
  cd "$APPS_WEB_DIR"
  
  if pnpm tsc --noEmit 2>&1 | grep -q "error TS"; then
    log_error "TypeScript errors found"
    if [ "$VERBOSE" = true ]; then
      pnpm tsc --noEmit
    fi
  else
    log_success "No TypeScript errors"
  fi
}

# =============================================================================
# FIX FUNCTIONS
# =============================================================================

fix_missing_barrels() {
  log_info "Attempting to fix missing barrel exports..."
  
  # This would auto-generate barrel exports
  # For now, just report
  log_info "Auto-generation not implemented yet"
}

# =============================================================================
# REPORTING
# =============================================================================

print_summary() {
  if [ "$JSON_MODE" = true ]; then
    # Output JSON
    cat <<EOF
{
  "timestamp": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "status": "$([ ${#ERRORS[@]} -eq 0 ] && echo "pass" || echo "fail")",
  "summary": {
    "errors": ${#ERRORS[@]},
    "warnings": ${#WARNINGS[@]},
    "infos": ${#INFOS[@]}
  },
  "errors": [$(printf '"%s",' "${ERRORS[@]}" | sed 's/,$//')],
  "warnings": [$(printf '"%s",' "${WARNINGS[@]}" | sed 's/,$//')],
  "infos": [$(printf '"%s",' "${INFOS[@]}" | sed 's/,$//')]
}
EOF
  else
    echo ""
    echo "=========================================="
    echo "         MODULE HEALTH SUMMARY"
    echo "=========================================="
    echo ""
    echo -e "Errors:   ${#ERRORS[@]}"
    echo -e "Warnings: ${#WARNINGS[@]}"
    echo -e "Infos:    ${#INFOS[@]}"
    echo ""
    
    if [ ${#ERRORS[@]} -eq 0 ]; then
      echo -e "${GREEN}✓ Module health check passed!${NC}"
      exit 0
    else
      echo -e "${RED}✗ Module health check failed!${NC}"
      echo "Run with --fix to auto-fix where possible"
      exit 1
    fi
  fi
}

# =============================================================================
# MAIN
# =============================================================================

main() {
  if [ "$JSON_MODE" = false ]; then
    echo "=========================================="
    echo "     MODULE HEALTH CHECK"
    echo "=========================================="
    echo ""
  fi
  
  check_barrel_exports
  check_layer_dependencies
  check_direct_icp_usage
  check_feature_isolation
  check_lazy_loading
  check_circular_dependencies
  check_typescript_errors
  
  if [ "$FIX_MODE" = true ]; then
    fix_missing_barrels
  fi
  
  print_summary
}

main "$@"
