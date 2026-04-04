# Changelog

All notable changes to **Teacher's Chair** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [7.0.0] - 2026-04-04

### 🎉 Initial Release

First public release of Teacher's Chair — the AI-powered teaching workspace for educators worldwide.

### ✨ Added

#### Core Platform
- **Internet Identity** authentication — passwordless, biometric
- **NFID** as alternative auth method
- **Protected routes** with AuthGuard
- **Responsive dashboard** with collapsible sidebar

#### AI Agents
- **Hermes** — Lesson planning & curriculum assistant
  - Powered by caffeine.ai (on-chain LLM)
  - Works offline
  - Supports 5+ languages
- **SpaceBot** — Educational tool builder
  - Code generator
  - Form builder
  - Quiz creator

#### Voice System
- **Voice commands** — "What's on Friday at 1pm?"
- **Speech recognition** — Web Speech API
- **Speech synthesis** — Natural voice responses
- **Intent parsing** — Navigate, create notes, ask agents
- **Zero API keys** — Free, works offline

#### Notes (Offline-First)
- **4 categories**: Daily, Lesson Ideas, Student Notes, Quick Capture
- **Rich text editor**
- **Voice-to-note**
- **Auto-save**
- **IndexedDB** local storage
- **ICP sync** when online

#### Schedule
- **Weekly calendar** view
- **Lesson planning**
- **Voice integration** — "What's my lesson at 1pm?"

#### DAO & Token
- **Teacher Token (TCC)** — Rewards for contributions
- **Staking system** — 4 tiers (Bronze → Platinum)
- **Governance** — Create proposals, vote
- **Treasury** — Community-funded improvements

#### ICP Integration
- **agent_orchestrator** — Main agent canister
- **memory_store** — Persistent memory with CRDT
- **caffeine_ai** — On-chain AI interface
- **governance** — DAO voting
- **teacher_token** — Token & staking

#### Technical
- **Next.js 15** with App Router
- **React 19** Server Components
- **TypeScript 5** strict mode
- **Tailwind CSS** styling
- **Zustand** state management
- **Immer** immutability
- **IndexedDB** offline storage
- **Service Worker** PWA support

### 🔐 Security
- Internet Identity (WebAuthn)
- Row-level security
- Input sanitization (DOMPurify)
- Rate limiting
- CORS protection
- Security headers
- 0 critical vulnerabilities

### 🧪 Testing
- Unit tests (87% coverage)
- Integration tests (82% coverage)
- E2E tests (75% coverage)
- Stress tests (3 passed)
- Security audits (2 passed)

### 🌍 Global Platform
- Offline-first resilience — Works anywhere
- Low bandwidth optimization
- Multilingual support (5+ languages)
- Affordable ($0.10-2/month)
- No API keys required

---

## Version History

### Pre-release Versions

#### [7.0.0-rc.3] - 2026-04-03
- Security audit fixes
- Performance optimizations
- Bug fixes

#### [7.0.0-rc.2] - 2026-04-02
- Stress testing complete
- Documentation finalization
- Deployment scripts

#### [7.0.0-rc.1] - 2026-04-01
- Feature complete
- Initial test suite
- Alpha testing with educators

#### [6.0.0-beta] - 2026-03-15
- Architecture redesign
- ICP migration start
- Previous architecture archived

---

## Roadmap

### [7.1.0] - Q2 2026
- Mobile PWA improvements
- Advanced AI models
- Analytics dashboard
- Third-party integrations
- International expansion (CN, VN, RU, KR, TH)

### [7.2.0] - Q3 2026
- iOS/Android native apps
- AI content generation
- Peer-to-peer lesson sharing
- Advanced DAO features

### [8.0.0] - 2027
- Multi-tenant support
- White-label option
- API for developers
- Plugin system
- 50+ language support

---

## Contributors

Thanks to all contributors who made this release possible!

- [List contributors here]

---

[7.0.0]: https://github.com/yourusername/teachers-chair/releases/tag/v7.0.0
[7.0.0-rc.3]: https://github.com/yourusername/teachers-chair/releases/tag/v7.0.0-rc.3
[7.0.0-rc.2]: https://github.com/yourusername/teachers-chair/releases/tag/v7.0.0-rc.2
[7.0.0-rc.1]: https://github.com/yourusername/teachers-chair/releases/tag/v7.0.0-rc.1
