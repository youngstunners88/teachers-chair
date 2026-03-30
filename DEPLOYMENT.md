# 🚀 Deployment Guide - Teacher's Command Center v7

## Phase 1: Launch (Days 1-5)

### Day 1: Setup & Foundation

#### 1.1 Clone & Install
```bash
git clone https://github.com/yourusername/teachers-command-center.git
cd teachers-command-center
pnpm install
```

#### 1.2 Environment Variables
Create `.env.local`:
```bash
# App
NEXT_PUBLIC_APP_URL=https://teachers-command-center.vercel.app
NEXT_PUBLIC_ENVIRONMENT=production

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# ClassIn (Primary Live Provider)
CLASSIN_API_KEY=your-classin-key
CLASSIN_API_SECRET=your-classin-secret

# paricall.org (Optional Privacy Provider)
PARICALL_API_KEY=your-paricall-key

# Content Plugins
CANVA_API_KEY=your-canva-key
SKOOL_API_KEY=your-skool-key
TWINKL_API_KEY=your-twinkl-key
PINTEREST_ACCESS_TOKEN=your-pinterest-token

# Feature Flags (Phase 1 only)
NEXT_PUBLIC_ENABLE_PHASE2=false
```

#### 1.3 Supabase Setup
```bash
# Run migrations
psql $SUPABASE_DB_URL -f supabase/policies.sql

# Seed demo data
node scripts/seed-demo.js
```

### Day 2: Vercel Deployment

#### 2.1 Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

#### 2.2 Configure Environment in Vercel
- Add all env vars from `.env.local`
- Set `NEXT_PUBLIC_ENVIRONMENT=production`

### Day 3: Plugin Configuration

#### 3.1 ClassIn Setup
1. Sign up at [classin.com](https://www.classin.com)
2. Get API credentials from developer portal
3. Configure webhook URL: `https://your-app.com/api/webhooks/classin`

#### 3.2 Canva Connect
1. Create app at [Canva Developers](https://www.canva.com/developers/)
2. Add redirect URI: `https://your-app.com/api/auth/callback/canva`
3. Copy API key to env

#### 3.3 Twinkl Integration
1. Apply for partner API at [Twinkl](https://www.twinkl.co.uk)
2. Configure search endpoint
3. Test import functionality

#### 3.4 Pinterest API
1. Create app at [Pinterest Developers](https://developers.pinterest.com/)
2. Enable v5 API access
3. Add OAuth redirect: `https://your-app.com/api/auth/callback/pinterest`

### Day 4: Testing

#### 4.1 Core Features Test
- [ ] Teacher signup/login
- [ ] Create live class (ClassIn)
- [ ] Go Live button + social share
- [ ] Import from Twinkl
- [ ] Pin to Pinterest
- [ ] Canva design embed
- [ ] Skool community sync

#### 4.2 Mobile Testing
- [ ] PWA install works
- [ ] Responsive on phone
- [ ] Touch-friendly interface

#### 4.3 Performance
- [ ] Lighthouse score > 90
- [ ] Load time < 3s
- [ ] All images optimized

### Day 5: Launch

#### 5.1 Beta Teachers
Invite 5-10 teachers:
- Reddit: r/Teachers, r/education
- Facebook: Teaching groups
- Teachers Pay Teachers community

#### 5.2 Onboarding Flow
5 screens max:
1. Welcome + value prop
2. Connect live class provider
3. Import from Twinkl (optional)
4. Pin first resource (optional)
5. "Go Live Now" CTA

#### 5.3 Analytics Setup
- Vercel Analytics
- Custom events: "Go Live clicked", "Twinkl import", "Social share"

---

## Phase 2: ICP Integration (After Traction)

### Prerequisites
- 100+ active teachers
- dfx installed
- ICP wallet with cycles

### Local Development
```bash
# Start local replica
dfx start --clean

# Deploy canisters
dfx deploy funding_pool
dfx deploy governance
dfx deploy governance_receipts

# Configure ckUSDC test token
dfx canister call funding_pool setup_ckusdc
```

### Production Deploy
```bash
# Deploy to ICP mainnet
dfx deploy --network ic funding_pool
dfx deploy --network ic governance
dfx deploy --network ic governance_receipts

# Get canister IDs
dfx canister --network ic id funding_pool
```

### Enable Phase 2 in App
```bash
# Update env
NEXT_PUBLIC_ENABLE_PHASE2=true

# Redeploy
vercel --prod
```

---

## 📊 Monitoring

### Key Metrics
- Daily Active Teachers
- Live Classes Hosted
- Content Items Created
- Social Shares
- Plugin Usage (by type)

### Alerts
- Error rate > 1%
- API latency > 2s
- Failed live class starts

---

## 🆘 Troubleshooting

### ClassIn API Errors
- Check API key/secret
- Verify webhook URL is accessible
- Check rate limits

### Plugin Connection Issues
- Verify OAuth credentials
- Check redirect URIs match exactly
- Review API scopes

### Database Issues
- Check RLS policies
- Verify connection string
- Monitor connection pool

---

## 🎉 Success Metrics

### Phase 1 Success
- 100+ teachers signed up
- 50+ live classes hosted
- 200+ content items created

### Phase 2 Success
- 10+ funding pools created
- $1,000+ total donations
- 5+ proposals passed

---

Ready to launch? Let's build something teachers actually want! 🚀
