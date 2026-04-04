# GitHub Repository Guide

This folder contains GitHub-specific configurations for Teacher's Chair.

## 📁 Structure

```
.github/
├── workflows/           # CI/CD automation
│   ├── ci.yml          # Continuous Integration
│   ├── deploy-staging.yml
│   ├── deploy-production.yml
│   └── security.yml    # Security audits
│
├── ISSUE_TEMPLATE/      # Issue templates
│   ├── bug_report.md
│   ├── feature_request.md
│   └── config.yml
│
├── PULL_REQUEST_TEMPLATE.md
└── README.md           # This file
```

## 🔧 Workflows

### CI (ci.yml)
Runs on every PR:
- ESLint checks
- TypeScript type checking
- Unit tests with coverage
- Build verification
- Motoko syntax check

### Deploy Staging (deploy-staging.yml)
Deploys to staging on push to `develop`:
- Deploys canisters to staging network
- Builds frontend
- Updates staging environment
- Slack notification

### Deploy Production (deploy-production.yml)
Deploys to mainnet on version tag:
- Runs full test suite
- Deploys to IC mainnet
- Creates Sentry release
- Slack notifications

### Security (security.yml)
Runs on schedule and PRs:
- npm audit
- Secret scanning (TruffleHog)
- Motoko security checks

## 📝 Templates

### Bug Report
Standardized bug reports with:
- Environment details
- Reproduction steps
- Screenshots
- Auth method check

### Feature Request
Structured feature requests with:
- Problem statement
- Proposed solution
- SA-specific impact assessment

### Pull Request
PR template with:
- Change type
- Testing checklist
- SA teacher impact
- Review requirements

## 🚀 Usage

### Setting Up Workflows

1. **Add secrets** to GitHub repository:
   ```
   Settings → Secrets and variables → Actions
   ```

2. **Required secrets:**
   - `DFX_IDENTITY` - Base64 encoded identity for staging
   - `DFX_IDENTITY_PROD` - Base64 encoded identity for production
   - `SLACK_WEBHOOK_URL` - For deployment notifications
   - `SENTRY_AUTH_TOKEN` - Error tracking

3. **Environment protection:**
   - Configure `staging` environment
   - Configure `production` environment with reviewers

## 🔐 Security

- All deployments require approval
- Secrets are encrypted
- Security scans run automatically
- No hardcoded credentials

## 📊 Monitoring

View workflow runs:
```
Actions tab → Select workflow
```

## 🆘 Support

For workflow issues:
1. Check Actions logs
2. Verify secrets are set
3. Test locally first: `act -j lint`

---

*This folder is maintained by the Teacher's Chair core team.*
