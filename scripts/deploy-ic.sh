#!/bin/bash

# Teacher's Command Center - Mainnet ICP Deployment Script
# Usage: ./scripts/deploy-ic.sh

set -e

echo "🚀 Teacher's Command Center - Mainnet Deployment"
echo "================================================="

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check dependencies
echo -e "${BLUE}Checking dependencies...${NC}"

if ! command -v dfx &> /dev/null; then
    echo "❌ dfx not found."
    exit 1
fi

# Verify identity
echo -e "${BLUE}Current identity:${NC}"
dfx identity whoami
echo ""

read -p "Continue with this identity? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Aborted."
    exit 1
fi

# Check cycles balance
echo -e "${BLUE}Checking cycles balance...${NC}"
dfx wallet balance

echo ""
read -p "Continue with deployment? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Aborted."
    exit 1
fi

# Deploy backend canisters
echo -e "${BLUE}Deploying to IC mainnet...${NC}"

echo "  → memory_store"
dfx deploy memory_store --network ic

echo "  → caffeine_ai (interface)"
dfx deploy caffeine_ai --network ic

echo "  → agent_orchestrator"
dfx deploy agent_orchestrator --network ic

echo "  → teacher_token"
dfx deploy teacher_token --network ic

echo "  → governance"
dfx deploy governance --network ic

echo "  → governance_receipts"
dfx deploy governance_receipts --network ic

echo "  → funding_pool"
dfx deploy funding_pool --network ic

# Build frontend
echo -e "${BLUE}Building frontend...${NC}"
cd apps/web

# Create production env
cat > .env.production << EOF
NEXT_PUBLIC_DFX_NETWORK=ic
NEXT_PUBLIC_AGENT_CANISTER_ID=$(dfx canister id agent_orchestrator --network ic)
NEXT_PUBLIC_MEMORY_CANISTER_ID=$(dfx canister id memory_store --network ic)
NEXT_PUBLIC_GOVERNANCE_CANISTER_ID=$(dfx canister id governance --network ic)
NEXT_PUBLIC_TOKEN_CANISTER_ID=$(dfx canister id teacher_token --network ic)
NEXT_PUBLIC_II_CANISTER_ID=rdmx6-jaaaa-aaaaa-aaadq-cai
NEXT_PUBLIC_CAFFEINE_AI_CANISTER_ID=$(dfx canister id caffeine_ai --network ic)
EOF

# Build static export
npm run build 2>/dev/null || npx next build

cd ../..

# Deploy frontend
echo -e "${BLUE}Deploying frontend...${NC}"
dfx deploy frontend --network ic

# Get canister IDs
echo ""
echo -e "${GREEN}✅ Mainnet Deployment Complete!${NC}"
echo "================================================"
echo ""
echo -e "${YELLOW}Canister IDs (save these!):${NC}"
echo "  Frontend:        $(dfx canister id frontend --network ic)"
echo "  Agent:           $(dfx canister id agent_orchestrator --network ic)"
echo "  Memory Store:    $(dfx canister id memory_store --network ic)"
echo "  Governance:      $(dfx canister id governance --network ic)"
echo "  Teacher Token:   $(dfx canister id teacher_token --network ic)"
echo ""
echo -e "${YELLOW}URLs:${NC}"
echo "  Frontend:        https://$(dfx canister id frontend --network ic).ic0.app"
echo ""
echo "🎉 Your Teacher's Command Center is LIVE on the Internet Computer!"
