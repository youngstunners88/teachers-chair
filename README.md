# 🎓 Teacher's Command Center v7

> The all-in-one hub teachers actually want — live classes, instant designs from Canva/Twinkl/Pinterest, Skool sync, one-click social sharing, and real funding for your classroom.

---

## ✨ Features

### Phase 1 (Live Now)
- 🎥 **Live Studio**: ClassIn integration (primary) + paricall.org (privacy toggle)
- 🎨 **Content Plugins**: Canva, Skool, Twinkl, Pinterest
- 📱 **Social Sharing**: One-click share to X, Facebook, Instagram, TikTok, LinkedIn
- 🔴 **Go Live Button**: Starts ClassIn + auto-copies shareable link
- 📊 **Command Dashboard**: All your teaching tools in one place

### Phase 2 (Coming Soon)
- 💰 **ckUSDC Funding Pools**: Community-funded classroom resources
- 🏛️ **On-Chain Governance**: Transparent spending decisions
- 🎫 **Governance Receipts**: ICRC-7 NFT voting tokens

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- pnpm
- Supabase account
- (Optional) ICP dfx for Phase 2

### Install
```bash
git clone https://github.com/yourusername/teachers-command-center.git
cd teachers-command-center
pnpm install
```

### Environment Setup
```bash
cp .env.example .env.local
# Edit .env.local with your credentials
```

### Run Development
```bash
pnpm dev
```

### Build for Production
```bash
pnpm build
```

---

## 📁 Project Structure

```
teacher-command-center/
├── apps/
│   └── web/              # Next.js 15 + Tailwind + shadcn/ui
│       ├── app/
│       │   ├── (marketing)/   # Landing pages
│       │   ├── (auth)/        # Login/signup
│       │   ├── (dashboard)/   # Teacher dashboard
│       │   └── api/           # API routes
│       ├── components/     # UI components
│       └── lib/            # Utilities
├── packages/
│   └── shared/           # Shared types & constants
├── supabase/             # Database migrations & policies
├── canisters/            # ICP canisters (Phase 2)
│   ├── funding_pool/
│   ├── governance/
│   └── governance_receipts/
└── scripts/              # Deployment & seed scripts
```

---

## 🔌 Integrations

### Live Classes
- **ClassIn**: Primary provider (REST API + SDK + LTI)
- **paricall.org**: Privacy-focused alternative

### Content Plugins
- **Canva**: Design integration
- **Skool**: Community sync
- **Twinkl**: Educational resources search/import
- **Pinterest**: Pin lessons & resources

### Social Sharing
- Native Web Share API
- Pre-filled links for all major platforms
- Auto-copy "Go Live" links

---

## 🎨 Design System

### Colors
- **Background**: `#F8F5EF` (warm off-white)
- **Primary Accent**: `#D9A441` (gold)
- **Secondary**: Calm green/blue tones
- **Text**: Dark charcoal for readability

### Typography
- **Headings**: Inter or system-ui
- **Body**: Inter or system-ui
- **Warm, empowering, zero crypto jargon**

---

## 🚀 Deployment

### Phase 1 (Days 1-5)
1. **Vercel**: Deploy Next.js app
2. **Supabase**: Set up database + auth
3. **Configure**: ClassIn, Canva, Skool, Twinkl, Pinterest APIs
4. **Test**: PWA, teacher onboarding, all plugins
5. **Launch**: Share with teacher communities

### Phase 2 (After Traction)
1. **ICP**: Deploy canisters locally
2. **ckUSDC**: Configure token canister
3. **Internet Identity**: Auth integration
4. **Governance**: Enable on-chain voting

---

## 🤝 Contributing

This is an open project for educators. Contributions welcome!

---

## 📜 License

MIT License - Free for teachers everywhere.

---

Built with ❤️ for teachers who deserve better tools.
