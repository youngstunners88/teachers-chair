#!/bin/bash

# Teacher's Command Center - Local ICP Deployment Script
# Usage: ./scripts/deploy-local.sh

set -e

echo "🚀 Teacher's Command Center - Local Deployment"
echo "================================================"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check dependencies
echo -e "${BLUE}Checking dependencies...${NC}"

if ! command -v dfx &> /dev/null; then
    echo "❌ dfx not found. Install from: https://internetcomputer.org/docs/current/developer-docs/setup/install/"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found."
    exit 1
fi

echo -e "${GREEN}✓ Dependencies OK${NC}"

# Start dfx if not running
echo -e "${BLUE}Starting dfx...${NC}"
if ! dfx ping &> /dev/null; then
    dfx start --clean --background
    echo -e "${GREEN}✓ dfx started${NC}"
else
    echo -e "${GREEN}✓ dfx already running${NC}"
fi

# Create canisters
echo -e "${BLUE}Creating canisters...${NC}"
dfx canister create --all

# Deploy backend canisters first
echo -e "${BLUE}Deploying backend canisters...${NC}"

echo "  → memory_store"
dfx deploy memory_store

echo "  → caffeine_ai (interface)"
dfx deploy caffeine_ai

echo "  → agent_orchestrator"
dfx deploy agent_orchestrator

echo "  → teacher_token"
dfx deploy teacher_token

echo "  → governance"
dfx deploy governance

echo "  → governance_receipts"
dfx deploy governance_receipts

echo "  → funding_pool"
dfx deploy funding_pool

echo "  → internet_identity"
dfx deploy internet_identity

# Build frontend
echo -e "${BLUE}Building frontend...${NC}"
cd apps/web

# Create production env
cat > .env.production << EOF
NEXT_PUBLIC_DFX_NETWORK=local
NEXT_PUBLIC_AGENT_CANISTER_ID=$(dfx canister id agent_orchestrator)
NEXT_PUBLIC_MEMORY_CANISTER_ID=$(dfx canister id memory_store)
NEXT_PUBLIC_GOVERNANCE_CANISTER_ID=$(dfx canister id governance)
NEXT_PUBLIC_TOKEN_CANISTER_ID=$(dfx canister id teacher_token)
NEXT_PUBLIC_II_CANISTER_ID=$(dfx canister id internet_identity)
NEXT_PUBLIC_CAFFEINE_AI_CANISTER_ID=$(dfx canister id caffeine_ai)
EOF

# Build static export
npm run build 2>/dev/null || npx next build

cd ../..

# Deploy frontend
echo -e "${BLUE}Deploying frontend...${NC}"
dfx deploy frontend

# Get canister IDs
echo ""
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo "================================================"
echo ""
echo -e "${YELLOW}Canister IDs:${NC}"
echo "  Frontend:        $(dfx canister id frontend)"
echo "  Agent:           $(dfx canister id agent_orchestrator)"
echo "  Memory Store:    $(dfx canister id memory_store)"
echo "  Governance:      $(dfx canister id governance)"
echo "  Teacher Token:   $(dfx canister id teacher_token)"
echo "  Internet Identity: $(dfx canister id internet_identity)"
echo ""
echo -e "${YELLOW}URLs:${NC}"
echo "  Frontend:        http://$(dfx canister id frontend).localhost:8000"
echo "  Internet Identity: http://$(dfx canister id internet_identity).localhost:8000"
echo ""
echo "🎉 Your Teacher's Command Center is ready!"
echo ""
echo "To stop: dfx stop"
