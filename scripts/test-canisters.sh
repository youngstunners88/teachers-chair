#!/bin/bash

# Teacher's Chair - Canister Test Script
# Runs integration tests against deployed canisters

set -e

ENVIRONMENT="${1:-local}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() {
    echo -e "${BLUE}[TEST]${NC} $1"
}

pass() {
    echo -e "${GREEN}[PASS]${NC} $1"
}

fail() {
    echo -e "${RED}[FAIL]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

# Counters
TESTS_PASSED=0
TESTS_FAILED=0

# Test helper
run_test() {
    local test_name="$1"
    local test_command="$2"
    
    log "Running: $test_name"
    
    if eval "$test_command" > /dev/null 2>&1; then
        pass "$test_name"
        ((TESTS_PASSED++))
        return 0
    else
        fail "$test_name"
        ((TESTS_FAILED++))
        return 1
    fi
}

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║              🧪 Teacher's Chair Canister Tests                ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
log "Environment: $ENVIRONMENT"
log "Timestamp: $(date)"
echo ""

cd "$PROJECT_ROOT"

# Check dfx
if ! command -v dfx &> /dev/null; then
    fail "dfx not found"
    exit 1
fi

# ─────────────────────────────────────────────────────────────
# TEST SUITE 1: Canister Existence
# ─────────────────────────────────────────────────────────────
echo ""
log "=== Test Suite 1: Canister Existence ==="

CANISTERS=("agent_orchestrator" "memory_store" "governance" "teacher_token" "caffeine_ai")

for canister in "${CANISTERS[@]}"; do
    run_test "Canister exists: $canister" "dfx canister info $canister --network $ENVIRONMENT"
done

# ─────────────────────────────────────────────────────────────
# TEST SUITE 2: Agent Orchestrator
# ─────────────────────────────────────────────────────────────
echo ""
log "=== Test Suite 2: Agent Orchestrator ==="

run_test "Get all agents" "dfx canister call agent_orchestrator getAllAgents --network $ENVIRONMENT"

run_test "Get agent config: hermes" "dfx canister call agent_orchestrator getAgentConfig '(\"hermes\")' --network $ENVIRONMENT"

run_test "Get agent config: spacebot" "dfx canister call agent_orchestrator getAgentConfig '(\"spacebot\")' --network $ENVIRONMENT"

run_test "Get stats" "dfx canister call agent_orchestrator getStats --network $ENVIRONMENT"

# ─────────────────────────────────────────────────────────────
# TEST SUITE 3: Memory Store
# ─────────────────────────────────────────────────────────────
echo ""
log "=== Test Suite 3: Memory Store ==="

run_test "Get storage stats" "dfx canister call memory_store getStorageStats --network $ENVIRONMENT"

# ─────────────────────────────────────────────────────────────
# TEST SUITE 4: Query Performance
# ─────────────────────────────────────────────────────────────
echo ""
log "=== Test Suite 4: Query Performance ==="

log "Testing query response times..."

# Test agent query performance
START_TIME=$(date +%s%N)
dfx canister call agent_orchestrator getStats --network $ENVIRONMENT > /dev/null 2>&1
END_TIME=$(date +%s%N)
QUERY_TIME=$(( (END_TIME - START_TIME) / 1000000 ))  # Convert to ms

if [[ $QUERY_TIME -lt 1000 ]]; then
    pass "Agent query responded in ${QUERY_TIME}ms"
else
    warn "Agent query slow: ${QUERY_TIME}ms"
fi

# Test memory query performance
START_TIME=$(date +%s%N)
dfx canister call memory_store getStorageStats --network $ENVIRONMENT > /dev/null 2>&1
END_TIME=$(date +%s%N)
QUERY_TIME=$(( (END_TIME - START_TIME) / 1000000 ))

if [[ $QUERY_TIME -lt 1000 ]]; then
    pass "Memory query responded in ${QUERY_TIME}ms"
else
    warn "Memory query slow: ${QUERY_TIME}ms"
fi

# ─────────────────────────────────────────────────────────────
# TEST SUITE 5: Canister Health
# ─────────────────────────────────────────────────────────────
echo ""
log "=== Test Suite 5: Canister Health ==="

# Check canister status and cycles
for canister in "${CANISTERS[@]}"; do
    STATUS=$(dfx canister status "$canister" --network "$ENVIRONMENT" 2>&1 || true)
    
    if echo "$STATUS" | grep -q "Running"; then
        pass "$canister is running"
    else
        fail "$canister status check failed"
    fi
    
    # Check memory usage (if available)
    if echo "$STATUS" | grep -q "Memory"; then
        MEMORY=$(echo "$STATUS" | grep "Memory" | grep -oE '[0-9]+' | head -1 || echo "0")
        if [[ -n "$MEMORY" && "$MEMORY" -gt 0 ]]; then
            log "$canister memory: ${MEMORY} bytes"
        fi
    fi
done

# ─────────────────────────────────────────────────────────────
# SUMMARY
# ─────────────────────────────────────────────────────────────
echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                    TEST SUMMARY                               ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "Tests Passed: $TESTS_PASSED"
echo "Tests Failed: $TESTS_FAILED"
echo ""

if [[ $TESTS_FAILED -eq 0 ]]; then
    echo -e "${GREEN}✅ All canister tests passed!${NC}"
    exit 0
else
    echo -e "${RED}❌ Some tests failed.${NC}"
    exit 1
fi
