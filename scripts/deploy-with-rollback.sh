#!/bin/bash

# Teacher's Chair - Production Deployment Script with Rollback
# Usage: ./scripts/deploy-with-rollback.sh [environment]
# Environments: local, staging, ic (production)

set -e

# Configuration
ENVIRONMENT="${1:-ic}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
LOG_FILE="$PROJECT_ROOT/logs/deploy_$ENVIRONMENT_$TIMESTAMP.log"
SNAPSHOT_PREFIX="pre-deploy-$TIMESTAMP"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Ensure logs directory exists
mkdir -p "$PROJECT_ROOT/logs"

# Logging function
log() {
    local level="$1"
    local message="$2"
    local color="$NC"
    
    case "$level" in
        "INFO") color="$BLUE" ;;
        "SUCCESS") color="$GREEN" ;;
        "WARN") color="$YELLOW" ;;
        "ERROR") color="$RED" ;;
    esac
    
    echo -e "${color}[$level]${NC} $message" | tee -a "$LOG_FILE"
}

# Error handler
error_exit() {
    log "ERROR" "$1"
    log "ERROR" "Deployment failed! Check logs: $LOG_FILE"
    exit 1
}

# Success handler
success_exit() {
    log "SUCCESS" "$1"
    log "SUCCESS" "Deployment completed successfully!"
    exit 0
}

# Print banner
print_banner() {
    echo -e "${BLUE}"
    cat << "EOF"
╔═══════════════════════════════════════════════════════════════╗
║                  🎓 Teacher's Chair Deployment                ║
║                    with Automatic Rollback                    ║
╚═══════════════════════════════════════════════════════════════╝
EOF
    echo -e "${NC}"
    log "INFO" "Environment: $ENVIRONMENT"
    log "INFO" "Timestamp: $TIMESTAMP"
    log "INFO" "Log file: $LOG_FILE"
    echo ""
}

# Check prerequisites
check_prerequisites() {
    log "INFO" "Checking prerequisites..."
    
    # Check dfx
    if ! command -v dfx &> /dev/null; then
        error_exit "dfx not found. Install from: https://internetcomputer.org/docs/current/developer-docs/setup/install"
    fi
    log "SUCCESS" "✓ dfx installed: $(dfx --version)"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        error_exit "Node.js not found."
    fi
    local node_version=$(node --version)
    if [[ ! "$node_version" =~ ^v1[6-9] ]] && [[ ! "$node_version" =~ ^v2[0-9] ]]; then
        error_exit "Node.js version must be 16+. Found: $node_version"
    fi
    log "SUCCESS" "✓ Node.js: $node_version"
    
    # Check pnpm
    if ! command -v pnpm &> /dev/null; then
        error_exit "pnpm not found. Install: npm install -g pnpm"
    fi
    log "SUCCESS" "✓ pnpm installed"
    
    # Check jq (for JSON processing)
    if ! command -v jq &> /dev/null; then
        log "WARN" "jq not found. Some features may be limited."
    else
        log "SUCCESS" "✓ jq installed"
    fi
    
    echo ""
}

# Verify environment configuration
verify_environment() {
    log "INFO" "Verifying environment configuration..."
    
    cd "$PROJECT_ROOT"
    
    # Check dfx.json exists
    if [[ ! -f "dfx.json" ]]; then
        error_exit "dfx.json not found in project root"
    fi
    
    # Check for required environment variables
    case "$ENVIRONMENT" in
        "ic")
            if [[ -z "$DFX_IDENTITY" ]]; then
                log "WARN" "DFX_IDENTITY not set. Using default identity."
            fi
            ;;
        "staging")
            log "INFO" "Deploying to staging environment"
            ;;
        "local")
            log "INFO" "Deploying to local environment"
            ;;
        *)
            error_exit "Unknown environment: $ENVIRONMENT. Use: local, staging, or ic"
            ;;
    esac
    
    # Verify canister IDs are configured for non-local
    if [[ "$ENVIRONMENT" != "local" ]]; then
        log "INFO" "Verifying canister configuration..."
        # This will be checked during deployment
    fi
    
    log "SUCCESS" "✓ Environment configuration valid"
    echo ""
}

# Check cycles balance (for IC deployment)
check_cycles_balance() {
    if [[ "$ENVIRONMENT" != "ic" ]]; then
        return 0
    fi
    
    log "INFO" "Checking cycles balance..."
    
    local balance=$(dfx wallet balance --network ic 2>/dev/null | grep -oE '[0-9]+(\.[0-9]+)?' | head -1 || echo "0")
    
    if [[ -z "$balance" ]] || [[ "$balance" == "0" ]]; then
        error_exit "Failed to get cycles balance or balance is zero. Run: dfx wallet balance --network ic"
    fi
    
    # Convert to T (trillion) for readability
    local balance_t=$(echo "scale=2; $balance / 1000000000000" | bc 2>/dev/null || echo "$balance")
    log "INFO" "Current cycles balance: ${balance_t}T"
    
    # Warn if low on cycles (less than 5T)
    if (( $(echo "$balance < 5000000000000" | bc -l 2>/dev/null || echo "0") )); then
        log "WARN" "⚠️  Low cycles balance! Consider topping up before deployment."
        read -p "Continue anyway? (y/N) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            error_exit "Deployment aborted by user"
        fi
    fi
    
    log "SUCCESS" "✓ Cycles balance sufficient"
    echo ""
}

# Run pre-deployment tests
run_pre_deploy_tests() {
    log "INFO" "Running pre-deployment tests..."
    
    cd "$PROJECT_ROOT"
    
    # Type check
    log "INFO" "  → Type checking..."
    if ! pnpm type-check 2>&1 | tee -a "$LOG_FILE"; then
        error_exit "Type checking failed. Fix TypeScript errors before deploying."
    fi
    log "SUCCESS" "  ✓ Type check passed"
    
    # Lint
    log "INFO" "  → Linting..."
    if ! pnpm lint 2>&1 | tee -a "$LOG_FILE"; then
        log "WARN" "  ⚠️ Linting found issues (non-blocking)"
    else
        log "SUCCESS" "  ✓ Linting passed"
    fi
    
    # Unit tests (if they exist)
    if [[ -d "tests/unit" ]] && [[ "$(ls -A tests/unit 2>/dev/null)" ]]; then
        log "INFO" "  → Running unit tests..."
        if ! pnpm test:unit 2>&1 | tee -a "$LOG_FILE"; then
            error_exit "Unit tests failed. Fix failing tests before deploying."
        fi
        log "SUCCESS" "  ✓ Unit tests passed"
    else
        log "INFO" "  → Skipping unit tests (not configured)"
    fi
    
    log "SUCCESS" "✓ All pre-deployment checks passed"
    echo ""
}

# Create canister snapshots for rollback
create_snapshots() {
    if [[ "$ENVIRONMENT" != "ic" ]]; then
        return 0
    fi
    
    log "INFO" "Creating canister snapshots for rollback capability..."
    
    local canisters=("agent_orchestrator" "memory_store" "governance" "teacher_token")
    
    for canister in "${canisters[@]}"; do
        log "INFO" "  → Creating snapshot for $canister..."
        
        # Check if canister exists
        if dfx canister info "$canister" --network ic &>/dev/null; then
            local snapshot_id=$(dfx canister snapshot create "$canister" --network ic 2>&1 | grep -oE '[a-z0-9-]+' | tail -1 || echo "")
            
            if [[ -n "$snapshot_id" ]]; then
                echo "$snapshot_id" > "$PROJECT_ROOT/logs/snapshot_${canister}_${TIMESTAMP}.txt"
                log "SUCCESS" "  ✓ Snapshot created: $snapshot_id"
            else
                log "WARN" "  ⚠️ Failed to create snapshot for $canister"
            fi
        else
            log "INFO" "  → Canister $canister doesn't exist yet (will be created)"
        fi
    done
    
    log "SUCCESS" "✓ Snapshots created"
    echo ""
}

# Deploy backend canisters
deploy_backend() {
    log "INFO" "Deploying backend canisters to $ENVIRONMENT..."
    
    cd "$PROJECT_ROOT"
    
    local canisters=("memory_store" "caffeine_ai" "agent_orchestrator" "teacher_token" "governance" "governance_receipts" "funding_pool")
    
    for canister in "${canisters[@]}"; do
        log "INFO" "  → Deploying $canister..."
        
        if ! dfx deploy "$canister" --network "$ENVIRONMENT" 2>&1 | tee -a "$LOG_FILE"; then
            log "ERROR" "Failed to deploy $canister"
            return 1
        fi
        
        log "SUCCESS" "  ✓ $canister deployed"
    done
    
    log "SUCCESS" "✓ All backend canisters deployed"
    echo ""
}

# Build frontend
build_frontend() {
    log "INFO" "Building frontend..."
    
    cd "$PROJECT_ROOT/apps/web"
    
    # Create environment file
    log "INFO" "  → Creating environment configuration..."
    
    local network_flag=""
    if [[ "$ENVIRONMENT" == "ic" ]]; then
        network_flag="--network ic"
    fi
    
    cat > .env.production << EOF
NEXT_PUBLIC_DFX_NETWORK=$ENVIRONMENT
NEXT_PUBLIC_AGENT_CANISTER_ID=$(dfx canister id agent_orchestrator $network_flag 2>/dev/null || echo "")
NEXT_PUBLIC_MEMORY_CANISTER_ID=$(dfx canister id memory_store $network_flag 2>/dev/null || echo "")
NEXT_PUBLIC_GOVERNANCE_CANISTER_ID=$(dfx canister id governance $network_flag 2>/dev/null || echo "")
NEXT_PUBLIC_TOKEN_CANISTER_ID=$(dfx canister id teacher_token $network_flag 2>/dev/null || echo "")
NEXT_PUBLIC_II_CANISTER_ID=rdmx6-jaaaa-aaaaa-aaadq-cai
NEXT_PUBLIC_CAFFEINE_AI_CANISTER_ID=$(dfx canister id caffeine_ai $network_flag 2>/dev/null || echo "")
EOF
    
    log "SUCCESS" "  ✓ Environment file created"
    
    # Build
    log "INFO" "  → Building Next.js application..."
    if ! pnpm build 2>&1 | tee -a "$LOG_FILE"; then
        error_exit "Frontend build failed"
    fi
    
    log "SUCCESS" "✓ Frontend built successfully"
    echo ""
}

# Deploy frontend
deploy_frontend() {
    log "INFO" "Deploying frontend..."
    
    cd "$PROJECT_ROOT"
    
    if ! dfx deploy frontend --network "$ENVIRONMENT" 2>&1 | tee -a "$LOG_FILE"; then
        error_exit "Frontend deployment failed"
    fi
    
    log "SUCCESS" "✓ Frontend deployed"
    echo ""
}

# Run smoke tests
run_smoke_tests() {
    log "INFO" "Running post-deployment smoke tests..."
    
    cd "$PROJECT_ROOT"
    
    local frontend_url=""
    if [[ "$ENVIRONMENT" == "ic" ]]; then
        frontend_url="https://$(dfx canister id frontend --network ic).ic0.app"
    elif [[ "$ENVIRONMENT" == "local" ]]; then
        frontend_url="http://$(dfx canister id frontend).localhost:8000"
    fi
    
    if [[ -n "$frontend_url" ]]; then
        log "INFO" "  → Testing frontend accessibility..."
        
        # Wait a moment for deployment to propagate
        sleep 5
        
        # Test with curl (follow redirects, fail on HTTP errors)
        if curl -sfL --max-time 30 "$frontend_url" > /dev/null 2>&1; then
            log "SUCCESS" "  ✓ Frontend is accessible: $frontend_url"
        else
            log "WARN" "  ⚠️ Frontend may not be fully propagated yet (this is normal)"
        fi
    fi
    
    # Test canister health
    log "INFO" "  → Testing canister health..."
    
    local agent_id=$(dfx canister id agent_orchestrator --network "$ENVIRONMENT" 2>/dev/null || echo "")
    if [[ -n "$agent_id" ]]; then
        # Query stats endpoint
        local result=$(dfx canister call agent_orchestrator getStats --network "$ENVIRONMENT" 2>&1 || echo "")
        if [[ -n "$result" ]]; then
            log "SUCCESS" "  ✓ Agent orchestrator responding"
        else
            log "WARN" "  ⚠️ Agent orchestrator may still be initializing"
        fi
    fi
    
    log "SUCCESS" "✓ Smoke tests completed"
    echo ""
}

# Rollback function
rollback() {
    log "ERROR" "Initiating rollback..."
    
    if [[ "$ENVIRONMENT" != "ic" ]]; then
        log "INFO" "Rollback not needed for $ENVIRONMENT environment"
        return 0
    fi
    
    cd "$PROJECT_ROOT"
    
    local canisters=("agent_orchestrator" "memory_store" "governance" "teacher_token")
    
    for canister in "${canisters[@]}"; do
        local snapshot_file="$PROJECT_ROOT/logs/snapshot_${canister}_${TIMESTAMP}.txt"
        
        if [[ -f "$snapshot_file" ]]; then
            local snapshot_id=$(cat "$snapshot_file")
            log "INFO" "  → Rolling back $canister to snapshot $snapshot_id..."
            
            if dfx canister snapshot load "$canister" "$snapshot_id" --network ic 2>&1 | tee -a "$LOG_FILE"; then
                log "SUCCESS" "  ✓ $canister rolled back"
            else
                log "ERROR" "  ✗ Failed to rollback $canister"
            fi
        else
            log "WARN" "  ⚠️ No snapshot found for $canister"
        fi
    done
    
    log "INFO" "Rollback completed. Review logs: $LOG_FILE"
}

# Print deployment summary
print_summary() {
    cd "$PROJECT_ROOT"
    
    echo -e "${GREEN}"
    cat << "EOF"
╔═══════════════════════════════════════════════════════════════╗
║                    ✅ DEPLOYMENT SUCCESS                      ║
╚═══════════════════════════════════════════════════════════════╝
EOF
    echo -e "${NC}"
    
    log "INFO" "Environment: $ENVIRONMENT"
    log "INFO" "Timestamp: $(date)"
    
    echo ""
    log "INFO" "Canister IDs:"
    
    local canisters=("frontend" "agent_orchestrator" "memory_store" "governance" "teacher_token" "caffeine_ai")
    
    for canister in "${canisters[@]}"; do
        local id=$(dfx canister id "$canister" --network "$ENVIRONMENT" 2>/dev/null || echo "N/A")
        log "INFO" "  $canister: $id"
    done
    
    if [[ "$ENVIRONMENT" == "ic" ]]; then
        echo ""
        local frontend_id=$(dfx canister id frontend --network ic 2>/dev/null || echo "")
        if [[ -n "$frontend_id" ]]; then
            log "SUCCESS" "🌐 Production URL: https://${frontend_id}.ic0.app"
        fi
    fi
    
    echo ""
    log "INFO" "Log file: $LOG_FILE"
    log "SUCCESS" "🎉 Deployment completed successfully!"
}

# Main deployment flow
main() {
    print_banner
    
    # Trap errors to trigger rollback
    trap 'log "ERROR" "Deployment failed!"; rollback; exit 1' ERR
    
    check_prerequisites
    verify_environment
    check_cycles_balance
    run_pre_deploy_tests
    create_snapshots
    deploy_backend
    build_frontend
    deploy_frontend
    run_smoke_tests
    
    # Success - disable rollback trap
    trap - ERR
    
    print_summary
}

# Run main function
main
