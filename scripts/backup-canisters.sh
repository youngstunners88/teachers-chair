#!/bin/bash

# Teacher's Chair - Canister Backup Script
# Usage: ./scripts/backup-canisters.sh [environment]

set -e

ENVIRONMENT="${1:-ic}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="$PROJECT_ROOT/backups/$TIMESTAMP"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[⚠]${NC} $1"
}

error() {
    echo -e "${RED}[✗]${NC} $1"
}

# Create backup directory
mkdir -p "$BACKUP_DIR"

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                   🎓 Canister Backup                          ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
log "Environment: $ENVIRONMENT"
log "Backup directory: $BACKUP_DIR"
log "Timestamp: $(date)"
echo ""

# Check dfx
if ! command -v dfx &> /dev/null; then
    error "dfx not found"
    exit 1
fi

# Canisters to backup
CANISTERS=("agent_orchestrator" "memory_store" "governance" "teacher_token")

# Create snapshots
log "Creating canister snapshots..."

for canister in "${CANISTERS[@]}"; do
    log "  → Backing up $canister..."
    
    # Check if canister exists
    if ! dfx canister info "$canister" --network "$ENVIRONMENT" &>/dev/null; then
        warn "  Canister $canister not found, skipping"
        continue
    fi
    
    # Create snapshot
    snapshot_result=$(dfx canister snapshot create "$canister" --network "$ENVIRONMENT" 2>&1) || {
        error "  Failed to create snapshot for $canister"
        continue
    }
    
    # Extract snapshot ID
    snapshot_id=$(echo "$snapshot_result" | grep -oE '[a-f0-9-]{36}' | head -1)
    
    if [[ -n "$snapshot_id" ]]; then
        echo "$snapshot_id" > "$BACKUP_DIR/${canister}_snapshot.txt"
        success "  Snapshot created: $snapshot_id"
        
        # Export canister metadata
        dfx canister info "$canister" --network "$ENVIRONMENT" > "$BACKUP_DIR/${canister}_info.txt" 2>&1 || true
    else
        error "  Could not extract snapshot ID"
    fi
done

# Backup canister IDs
log "Backing up canister IDs..."
dfx canister id --all --network "$ENVIRONMENT" > "$BACKUP_DIR/canister_ids.txt" 2>&1 || true

# Backup dfx.json
cp "$PROJECT_ROOT/dfx.json" "$BACKUP_DIR/dfx.json.backup"

# Create backup manifest
cat > "$BACKUP_DIR/manifest.txt" << EOF
Teacher's Chair Backup Manifest
================================
Timestamp: $(date)
Environment: $ENVIRONMENT
Canisters Backed Up:
EOF

for canister in "${CANISTERS[@]}"; do
    if [[ -f "$BACKUP_DIR/${canister}_snapshot.txt" ]]; then
        snapshot_id=$(cat "$BACKUP_DIR/${canister}_snapshot.txt")
        echo "  - $canister: $snapshot_id" >> "$BACKUP_DIR/manifest.txt"
    fi
done

# Create latest symlink
ln -sfn "$BACKUP_DIR" "$PROJECT_ROOT/backups/latest"

success "Backup completed: $BACKUP_DIR"
echo ""
log "To restore from this backup:"
log "  ./scripts/restore-canisters.sh $TIMESTAMP"
