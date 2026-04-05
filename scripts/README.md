# Teacher's Chair - DevOps Scripts

This directory contains deployment, monitoring, and maintenance scripts for the Teacher's Chair platform.

## 📋 Available Scripts

### 🚀 Deployment

| Script | Purpose | Usage |
|--------|---------|-------|
| `deploy-with-rollback.sh` | Deploy with automatic rollback capability | `./scripts/deploy-with-rollback.sh [local\|staging\|ic]` |
| `deploy-local.sh` | Quick local deployment | `./scripts/deploy-local.sh` |
| `deploy-ic.sh` | Production deployment (legacy) | `./scripts/deploy-ic.sh` |

### 🔍 Monitoring & Health

| Script | Purpose | Usage |
|--------|---------|-------|
| `health-check.sh` | Comprehensive health check | `./scripts/health-check.sh [local\|ic]` |
| `test-canisters.sh` | Run canister integration tests | `./scripts/test-canisters.sh [local\|ic]` |

### 💾 Backup & Recovery

| Script | Purpose | Usage |
|--------|---------|-------|
| `backup-canisters.sh` | Create canister snapshots | `./scripts/backup-canisters.sh [local\|ic]` |

### 🔒 Security

| Script | Purpose | Usage |
|--------|---------|-------|
| `security-audit.sh` | Run security audit | `./scripts/security-audit.sh` |

## 🚀 Quick Start

### Deploy to Production (with safety)

```bash
# 1. Run pre-deployment checks
pnpm test:ci

# 2. Run security audit
pnpm security:audit

# 3. Deploy with automatic rollback
pnpm canister:deploy:ic
# Or directly:
./scripts/deploy-with-rollback.sh ic
```

### Check System Health

```bash
# Check production health
pnpm health:check

# Check local deployment health
pnpm health:check:local
```

### Create Backup

```bash
# Backup production canisters
./scripts/backup-canisters.sh ic

# Backups are stored in ./backups/
ls -la ./backups/
```

## 📊 Deployment Features

### Deploy with Rollback

The `deploy-with-rollback.sh` script provides:

1. **Pre-deployment validation**
   - Prerequisites check (dfx, node, pnpm)
   - Type checking
   - Linting
   - Unit tests

2. **Cycles balance check**
   - Verifies sufficient cycles for deployment
   - Warns if balance is low

3. **Automatic snapshots**
   - Creates canister snapshots before deployment
   - Enables quick rollback if needed

4. **Smoke tests**
   - Verifies deployment success
   - Checks canister responsiveness

5. **Automatic rollback**
   - Restores snapshots on deployment failure
   - Minimizes downtime

### Health Check Features

The `health-check.sh` script checks:

- Canister existence and status
- Cycles balance (wallet and individual canisters)
- Frontend accessibility
- API responsiveness
- Storage stats
- Agent configuration

## 🔧 Configuration

### Environment Variables

Create `.env.local` with:

```bash
# DFX Identity for CI/CD
DFX_IDENTITY_PEM="-----BEGIN EC PRIVATE KEY-----\n...\n-----END EC PRIVATE KEY-----"
```

### GitHub Actions Secrets

For CI/CD pipeline, set these secrets:

- `DFX_IDENTITY_PEM_STAGING` - Staging deployment identity
- `DFX_IDENTITY_PEM_PRODUCTION` - Production deployment identity

## 📝 Script Reference

### deploy-with-rollback.sh

```bash
./scripts/deploy-with-rollback.sh [environment]

Environments:
  local    - Local DFX replica
  staging  - Staging environment
  ic       - Internet Computer mainnet (production)

Options:
  -h, --help    Show help message

Examples:
  ./scripts/deploy-with-rollback.sh local
  ./scripts/deploy-with-rollback.sh ic
```

### health-check.sh

```bash
./scripts/health-check.sh [environment]

Outputs:
  - Health score (percentage)
  - Individual check results
  - Recommendations

Exit codes:
  0 - All checks passed
  1 - One or more checks failed
```

### security-audit.sh

```bash
./scripts/security-audit.sh

Checks:
  - Dependency vulnerabilities
  - Secret detection
  - Environment variable security
  - TypeScript strict mode
  - ESLint security rules
  - CSP headers
  - Input validation
  - HTTPS enforcement
  - Rate limiting
  - Known vulnerable dependencies

Outputs:
  - Security score
  - Detailed report in logs/security_audit_*.log
```

## 🔄 CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci-cd.yml`) runs:

1. **Code Quality** - Lint, type-check, format
2. **Unit Tests** - Jest/Vitest tests
3. **Canister Tests** - DFX local deployment tests
4. **Build** - Production build
5. **E2E Tests** - Playwright tests
6. **Security Audit** - Dependency and code scanning
7. **Deploy to Staging** - Auto-deploy on `develop` branch
8. **Deploy to Production** - Auto-deploy on `main` branch (with approval)

## 🚨 Troubleshooting

### Deployment Fails

1. Check cycles balance:
   ```bash
   dfx wallet balance --network ic
   ```

2. Verify identity:
   ```bash
   dfx identity whoami
   dfx identity get-principal
   ```

3. Check logs:
   ```bash
   cat logs/deploy_*.log
   ```

### Health Check Failures

1. Run individual checks:
   ```bash
   dfx canister status --all --network ic
   ```

2. Test specific canister:
   ```bash
   dfx canister call agent_orchestrator getStats --network ic
   ```

### Rollback

If automatic rollback fails, manually restore:

```bash
# List available snapshots
dfx canister snapshot list agent_orchestrator --network ic

# Restore specific snapshot
dfx canister snapshot load agent_orchestrator <snapshot-id> --network ic
```

## 📚 Additional Resources

- [Internet Computer Docs](https://internetcomputer.org/docs)
- [DFX CLI Reference](https://internetcomputer.org/docs/current/developer-docs/setup/cli-reference)
- [Canister Snapshots](https://internetcomputer.org/docs/current/developer-docs/setup/snapshots)
