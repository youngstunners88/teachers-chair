# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| 7.x     | ✅ Full support |
| 6.x     | 🐛 Bug fixes only |
| < 6.0   | ❌ No support |

## Reporting a Vulnerability

We take security seriously. If you discover a security vulnerability, please follow these steps:

### 1. Do NOT Open a Public Issue

Security issues should not be reported in public GitHub issues, as this could expose the vulnerability to malicious actors.

### 2. Email Security Team

Send details to **security@teacherschair.io** with:

- **Subject:** `[SECURITY] Brief description`
- **Description:** Detailed explanation of the vulnerability
- **Steps to reproduce:** Clear instructions
- **Impact:** What could be compromised?
- **Suggested fix:** If you have one
- **Your contact:** For follow-up questions

### 3. Expect a Response

| Timeframe | Action |
|-----------|--------|
| 24 hours | Acknowledgment of receipt |
| 72 hours | Initial assessment |
| 7 days | Fix plan communicated |
| 30 days | Fix deployed (typical) |

### 4. Disclosure Policy

We follow responsible disclosure:
1. You report privately
2. We investigate and fix
3. We credit you in the security advisory (if desired)
4. Public disclosure after fix is deployed

## Security Measures

### Authentication
- Internet Identity (WebAuthn) — passwordless
- NFID as alternative
- No passwords stored
- Anonymous principals per app

### Data Protection
- End-to-end encryption for sensitive data
- Row-level security in Supabase
- Canister access control
- No PII in logs

### Canister Security
- Input validation on all endpoints
- Cycles draining protection
- Rate limiting
- Upgrade safety patterns

### Infrastructure
- HTTPS enforced
- Security headers (CSP, HSTS, etc.)
- Dependency scanning
- Automated security updates

## Known Limitations

1. **Voice recognition** requires internet (Web Speech API limitation)
2. **Initial sync** may expose metadata (timing attacks possible)
3. **Local storage** vulnerable to XSS if browser compromised

## Security Audits

| Date | Auditor | Scope | Result |
|------|---------|-------|--------|
| 2026-04-04 | Internal | Full codebase | 95/100 |
| 2026-04-04 | Internal | ICP canisters | 95/100 |

## Security Best Practices for Users

1. **Use Internet Identity** — More secure than email/password
2. **Enable biometric auth** — Face ID / Touch ID
3. **Keep browser updated** — Security patches
4. **Log out on shared devices**
5. **Verify canister IDs** — Check before connecting

## Bug Bounty

We offer rewards for security findings:

| Severity | Reward |
|----------|--------|
| Critical | 500 TCC + Hall of Fame |
| High | 250 TCC + Hall of Fame |
| Medium | 100 TCC |
| Low | 50 TCC |

*TCC = Teacher Token (platform governance token)*

## Contact

- **Security Email:** security@teacherschair.io
- **PGP Key:** [Download](https://teacherschair.io/pgp-key.txt)
- **Response Time:** 24 hours

---

Thank you for helping keep Teacher's Chair secure for educators everywhere! 🛡️
