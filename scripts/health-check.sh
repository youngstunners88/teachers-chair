#!/bin/bash

# Teacher's Chair - Health Check & Monitoring Script
# Usage: ./scripts/health-check.sh [environment]

set -e

ENVIRONMENT="${1:-ic}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Health check results
declare -A CHECK_RESULTS
declare -A CHECK_MESSAGES
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0

# Logging
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[⚠]${NC} $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
}

# Record check result
record_check() {
    local name="$1"
    local status="$2"
    local message="$3"
    
    CHECK_RESULTS[$name]="$status"
    CHECK_MESSAGES[$name]="$message"
    ((TOTAL_CHECKS++))
    
    if [[ "$status" == "PASS" ]]; then
        ((PASSED_CHECKS++))
        log_success "$name: $message"
    elif [[ "$status" == "WARN" ]]; then
        log_warn "$name: $message"
    else
        ((FAILED_CHECKS++))
        log_error "$name: $message"
    fi
}

# Check prerequisites
prerequisites_check() {
    log_info "Checking prerequisites..."
    
    if ! command -v dfx &> /dev/null; then
        record_check "DFX CLI" "FAIL" "Not installed"
        return 1
    fi
    record_check "DFX CLI" "PASS" "$(dfx --version)"
    
    if ! command -v curl &> /dev/null; then
        record_check "curl" "FAIL" "Not installed"
    else
        record_check "curl" "PASS" "Installed"
    fi
}

# Check canister existence
canister_exists_check() {
    local canister="$1"
    
    if dfx canister info "$canister" --network "$ENVIRONMENT" &>/dev/null; then
        local id=$(dfx canister id "$canister" --network "$ENVIRONMENT" 2>/dev/null)
        record_check "Canister: $canister" "PASS" "$id"
        return 0
    else
        record_check "Canister: $canister" "FAIL" "Not found or not deployed"
        return 1
    fi
}

# Check canister health via query call
canister_health_check() {
    local canister="$1"
    local method="$2"
    
    if ! canister_exists_check "$canister"; then
        return 1
    fi
    
    log_info "  → Checking $canister health..."
    
    local result
    if result=$(dfx canister call "$canister" "$method" --network "$ENVIRONMENT" 2>&1); then
        record_check "$canister health" "PASS" "Responding to $method"
        return 0
    else
        record_check "$canister health" "FAIL" "Not responding: $result"
        return 1
    fi
}

# Check cycles balance
cycles_balance_check() {
    log_info "Checking cycles balance..."
    
    if [[ "$ENVIRONMENT" != "ic" ]]; then
        record_check "Cycles Balance" "PASS" "N/A for $ENVIRONMENT"
        return 0
    fi
    
    local balance
    if balance=$(dfx wallet balance --network ic 2>/dev/null); then
        local balance_num=$(echo "$balance" | grep -oE '[0-9]+(\.[0-9]+)?' | head -1 || echo "0")
        local balance_t=$(echo "scale=2; $balance_num / 1000000000000" | bc 2>/dev/null || echo "$balance_num")
        
        if (( $(echo "$balance_num < 1000000000000" | bc -l 2>/dev/null || echo "0") )); then
            record_check "Cycles Balance" "FAIL" "Critically low: ${balance_t}T (need > 1T)"
        elif (( $(echo "$balance_num < 5000000000000" | bc -l 2>/dev/null || echo "0") )); then
            record_check "Cycles Balance" "WARN" "Low: ${balance_t}T (recommend > 5T)"
        else
            record_check "Cycles Balance" "PASS" "${balance_t}T"
        fi
    else
        record_check "Cycles Balance" "FAIL" "Unable to query"
    fi
}

# Check individual canister cycles
canister_cycles_check() {
    local canister="$1"
    
    if [[ "$ENVIRONMENT" != "ic" ]]; then
        return 0
    fi
    
    log_info "  → Checking $canister cycles..."
    
    local status
    if status=$(dfx canister status "$canister" --network ic 2>&1); then
        local balance=$(echo "$status" | grep "Balance:" | grep -oE '[0-9_]+' | tr -d '_' || echo "0")
        local balance_t=$(echo "scale=4; $balance / 1000000000000" | bc 2>/dev/null || echo "$balance")
        
        if (( $(echo "$balance < 100000000000" | bc -l 2>/dev/null || echo "0") )); then
            record_check "$canister cycles" "FAIL" "Critically low: ${balance_t}T"
        elif (( $(echo "$balance < 500000000000" | bc -l 2>/dev/null || echo "0") )); then
            record_check "$canister cycles" "WARN" "Low: ${balance_t}T"
        else
            record_check "$canister cycles" "PASS" "${balance_t}T"
        fi
    else
        record_check "$canister cycles" "FAIL" "Unable to query"
    fi
}

# Check frontend accessibility
frontend_check() {
    log_info "Checking frontend accessibility..."
    
    local frontend_id
    if ! frontend_id=$(dfx canister id frontend --network "$ENVIRONMENT" 2>/dev/null); then
        record_check "Frontend" "FAIL" "Canister not found"
        return 1
    fi
    
    local url
    if [[ "$ENVIRONMENT" == "ic" ]]; then
        url="https://${frontend_id}.ic0.app"
    else
        url="http://${frontend_id}.localhost:8000"
    fi
    
    log_info "  → Testing $url..."
    
    local http_code
    http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 30 "$url" 2>/dev/null || echo "000")
    
    case "$http_code" in
        "200")
            record_check "Frontend HTTP" "PASS" "200 OK at $url"
            ;;
        "301"|"302")
            record_check "Frontend HTTP" "PASS" "Redirect ($http_code) at $url"
            ;;
        "000")
            record_check "Frontend HTTP" "WARN" "Timeout or connection failed"
            ;;
        *)
            record_check "Frontend HTTP" "FAIL" "HTTP $http_code at $url"
            ;;
    esac
}

# Check memory store specific metrics
memory_store_check() {
    log_info "Checking memory store metrics..."
    
    if dfx canister info memory_store --network "$ENVIRONMENT" &>/dev/null; then
        local stats
        if stats=$(dfx canister call memory_store getStorageStats --network "$ENVIRONMENT" 2>&1); then
            # Parse stats (format: record { totalSessions = N; totalMessages = N; ... })
            local sessions=$(echo "$stats" | grep -o 'totalSessions = [0-9]*' | grep -o '[0-9]*' || echo "0")
            local messages=$(echo "$stats" | grep -o 'totalMessages = [0-9]*' | grep -o '[0-9]*' || echo "0")
            
            record_check "Memory Store Stats" "PASS" "$sessions sessions, $messages messages"
        else
            record_check "Memory Store Stats" "FAIL" "Unable to query"
        fi
    fi
}

# Check agent orchestrator
agent_orchestrator_check() {
    log_info "Checking agent orchestrator..."
    
    if dfx canister info agent_orchestrator --network "$ENVIRONMENT" &>/dev/null; then
        local stats
        if stats=$(dfx canister call agent_orchestrator getStats --network "$ENVIRONMENT" 2>&1); then
            local requests=$(echo "$stats" | grep -o 'totalRequests = [0-9]*' | grep -o '[0-9]*' || echo "0")
            local tokens=$(echo "$stats" | grep -o 'totalTokensUsed = [0-9]*' | grep -o '[0-9]*' || echo "0")
            local agents=$(echo "$stats" | grep -o 'activeAgents = [0-9]*' | grep -o '[0-9]*' || echo "0")
            
            record_check "Agent Stats" "PASS" "$requests requests, $tokens tokens, $agents agents"
        else
            record_check "Agent Stats" "FAIL" "Unable to query"
        fi
        
        # Check configured agents
        local agents_list
        if agents_list=$(dfx canister call agent_orchestrator getAllAgents --network "$ENVIRONMENT" 2>&1); then
            local agent_count=$(echo "$agents_list" | grep -o 'agentId' | wc -l || echo "0")
            record_check "Configured Agents" "PASS" "$agent_count agents found"
        fi
    fi
}

# Check governance system
governance_check() {
    log_info "Checking governance system..."
    
    if dfx canister info governance --network "$ENVIRONMENT" &>/dev/null; then
        local canister_id
        canister_id=$(dfx canister id governance --network "$ENVIRONMENT" 2>/dev/null)
        record_check "Governance" "PASS" "Deployed at $canister_id"
    fi
}

# Check token system
token_check() {
    log_info "Checking token system..."
    
    if dfx canister info teacher_token --network "$ENVIRONMENT" &>/dev/null; then
        local canister_id
        canister_id=$(dfx canister id teacher_token --network "$ENVIRONMENT" 2>/dev/null)
        record_check "Teacher Token" "PASS" "Deployed at $canister_id"
    fi
}

# Check identity
check_identity() {
    log_info "Checking identity..."
    
    local identity
    identity=$(dfx identity whoami 2>/dev/null || echo "unknown")
    record_check "Current Identity" "PASS" "$identity"
    
    local principal
    principal=$(dfx identity get-principal 2>/dev/null || echo "unknown")
    log_info "  Principal: $principal"
}

# Generate health report
generate_report() {
    echo ""
    echo "╔═══════════════════════════════════════════════════════════════╗"
    echo "║                    HEALTH CHECK REPORT                        ║"
    echo "╚═══════════════════════════════════════════════════════════════╝"
    echo ""
    echo "Environment: $ENVIRONMENT"
    echo "Timestamp: $(date)"
    echo ""
    echo "Summary:"
    echo "  Total Checks: $TOTAL_CHECKS"
    echo -e "  ${GREEN}Passed: $PASSED_CHECKS${NC}"
    if [[ $FAILED_CHECKS -gt 0 ]]; then
        echo -e "  ${RED}Failed: $FAILED_CHECKS${NC}"
    fi
    
    # Calculate health score
    if [[ $TOTAL_CHECKS -gt 0 ]]; then
        local score=$((PASSED_CHECKS * 100 / TOTAL_CHECKS))
        echo ""
        echo "Health Score: $score%"
        
        if [[ $score -ge 90 ]]; then
            echo -e "Status: ${GREEN}HEALTHY${NC}"
        elif [[ $score -ge 70 ]]; then
            echo -e "Status: ${YELLOW}DEGRADED${NC}"
        else
            echo -e "Status: ${RED}UNHEALTHY${NC}"
        fi
    fi
    
    echo ""
    echo "Detailed Results:"
    echo "────────────────────────────────────────────────────────────────"
    
    for check in "${!CHECK_RESULTS[@]}"; do
        local status="${CHECK_RESULTS[$check]}"
        local message="${CHECK_MESSAGES[$check]}"
        
        case "$status" in
            "PASS")
                printf "  ${GREEN}✓${NC} %-30s %s\n" "$check" "$message"
                ;;
            "WARN")
                printf "  ${YELLOW}⚠${NC} %-30s %s\n" "$check" "$message"
                ;;
            "FAIL")
                printf "  ${RED}✗${NC} %-30s %s\n" "$check" "$message"
                ;;
        esac
    done
    
    echo ""
    
    if [[ $FAILED_CHECKS -eq 0 ]]; then
        echo -e "${GREEN}🎉 All systems operational!${NC}"
    else
        echo -e "${YELLOW}⚠️  Some checks failed. Review the issues above.${NC}"
        exit 1
    fi
}

# Main function
main() {
    echo "╔═══════════════════════════════════════════════════════════════╗"
    echo "║            🎓 Teacher's Chair Health Check                    ║"
    echo "╚═══════════════════════════════════════════════════════════════╝"
    echo ""
    
    check_identity
    prerequisites_check
    
    echo ""
    log_info "Running canister health checks..."
    
    canister_exists_check "agent_orchestrator"
    canister_exists_check "memory_store"
    canister_exists_check "governance"
    canister_exists_check "teacher_token"
    canister_exists_check "caffeine_ai"
    canister_exists_check "frontend"
    
    echo ""
    log_info "Running detailed health checks..."
    
    cycles_balance_check
    agent_orchestrator_check
    memory_store_check
    governance_check
    token_check
    
    # Check cycles for critical canisters
    if [[ "$ENVIRONMENT" == "ic" ]]; then
        echo ""
        log_info "Checking individual canister cycles..."
        canister_cycles_check "agent_orchestrator"
        canister_cycles_check "memory_store"
        canister_cycles_check "governance"
    fi
    
    echo ""
    frontend_check
    
    generate_report
}

# Run main
main
