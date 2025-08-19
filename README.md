# Phoenix Wealth Builder - SaaS MVP

A production-ready SaaS MVP for financial wellness with AI insights, built following SPEC-001 architecture.

## 🚀 Features

- **AI-Powered Financial Advice**: GPT-4 integration with quota management
- **Referral System**: Gamified user acquisition with points and badges
- **Leaderboard**: Competitive ranking system with daily snapshots
- **Mobile-First UI**: Built with Base44 and Tailwind CSS
- **Supabase Backend**: Real-time database with Row Level Security
- **Stripe Integration**: Test-mode payment processing
- **Audit Logging**: Comprehensive activity tracking

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Base44 + Tailwind CSS + shadcn/ui
- **Backend**: Supabase (Database, Auth, Edge Functions)
- **AI**: OpenAI GPT-4-turbo
- **Payments**: Stripe (test mode)
- **Deployment**: Vercel/Netlify (static hosting)

### Database Schema
- `users`: User profiles with referral codes and quotas
- `ai_interactions`: AI conversation history with caching
- `ai_prompt_cache`: Response caching to reduce API calls
- `referrals`: Referral tracking and rewards
- `rewards`: Badges and achievements
- `leaderboards`: Current rankings
- `leaderboard_daily`: Daily snapshots
- `audit_logs`: System activity tracking
- `stripe_subscriptions`: Payment status

## 📋 Prerequisites

- Node.js 18+
- Supabase account
- OpenAI API key
- Stripe account (for test mode)

## 🛠️ Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd phoenix-wealth-builder
npm install
```

### 2. Environment Configuration

Copy the example environment file:
```bash
cp env.example .env.local
```

Fill in your environment variables:
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key

# Stripe Configuration (for test mode)
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
```

### 3. Supabase Setup

1. Create a new Supabase project
2. Run the database migration:
   ```bash
   # Copy the migration file to your Supabase project
   # Or use the Supabase CLI:
   supabase db push
   ```
3. Deploy Edge Functions:
   ```bash
   supabase functions deploy ai
   supabase functions deploy referrals/claim
   supabase functions deploy leaderboard/daily
   supabase functions deploy stripe/webhook
   ```

### 4. Development

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 5. Build for Production

```bash
npm run build
```

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Netlify

1. Connect your GitHub repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Configure environment variables

## 📊 Pilot KPIs

| KPI | Target | Purpose |
|-----|--------|---------|
| DAU | 20-30 by day 30 | Engagement |
| WAU | 100 by week 4 | Stickiness |
| Referral Rate | ≥25% | Virality |
| Retention (Day 7) | ≥30% | Ongoing use |
| AI Calls/User | 2-3 free, 6-8 paid | Cost balance |
| Trial→Paid Conversion | ≥5% | Monetization intent |
| Cost/User | ≤$0.05/day | Infra control |
| Leaderboard Participation | ≥50% | Gamification appeal |

## 🔧 Configuration

### AI Quota Limits
- Free tier: 3 AI interactions/day
- Premium tier: 10 AI interactions/day
- Caching reduces duplicate API calls

### Referral Rewards
- Referrer: 50 points per successful referral
- Referred user: 25 points for using referral code

### Leaderboard Updates
- Daily snapshots at midnight UTC
- Real-time rank updates on point changes

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## 📝 API Endpoints

### Edge Functions
- `POST /functions/v1/ai` - AI interactions with quota enforcement
- `POST /functions/v1/referrals/claim` - Claim referral codes
- `POST /functions/v1/leaderboard/daily` - Daily leaderboard refresh
- `POST /functions/v1/stripe/webhook` - Stripe payment events

### Database Tables
All tables have Row Level Security (RLS) policies for data protection.

## 🔒 Security

- JWT authentication with Supabase Auth
- Row Level Security (RLS) on all tables
- Input validation and sanitization
- Rate limiting on Edge Functions
- Audit logging for all user actions

## 📈 Monitoring

- Supabase dashboard for database metrics
- Edge Function logs in Supabase dashboard
- Audit logs for user activity tracking
- Stripe dashboard for payment monitoring

## 🐛 Troubleshooting

### Common Issues

1. **Build Errors**: Run `npm run build` to see detailed errors
2. **Database Connection**: Verify Supabase URL and keys
3. **AI Quota**: Check OpenAI API key and quota limits
4. **Edge Functions**: Verify function deployment and environment variables

### Support

For issues related to:
- Supabase: Check Supabase documentation
- OpenAI: Verify API key and quota
- Stripe: Check webhook configuration
- Build: Check Node.js version and dependencies

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support, email support@phoenixwealthbuilder.com or create an issue in the repository.
