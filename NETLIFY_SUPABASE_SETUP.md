# Phoenix Wealth Builder - Netlify + Supabase Deployment Guide

This guide will help you deploy your Phoenix Wealth Builder application with:
- **Frontend**: Netlify (React/Vite app)
- **Backend**: Supabase (Database, Auth, Edge Functions)

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Netlify       │    │   Supabase      │    │   External      │
│   (Frontend)    │◄──►│   (Backend)     │◄──►│   Services      │
│                 │    │                 │    │                 │
│ • React App     │    │ • PostgreSQL    │    │ • Stripe        │
│ • Static Files  │    │ • Auth          │    │ • Teller        │
│ • CDN           │    │ • Edge Functions│    │ • OpenAI        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

- [ ] GitHub repository with your code
- [ ] Netlify account (free)
- [ ] Supabase account (free tier)
- [ ] Environment variables ready

## 🚀 Step 1: Supabase Backend Setup

### 1.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `phoenix-wealth-builder`
   - **Database Password**: Generate a strong password
   - **Region**: Choose closest to your users
5. Click "Create new project"

### 1.2 Deploy Database Schema

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Link your project (replace with your project ref)
supabase link --project-ref YOUR_PROJECT_REF

# Deploy the database schema
supabase db push
```

### 1.3 Deploy Edge Functions

```bash
# Deploy all Edge Functions
supabase functions deploy

# Or deploy individually:
supabase functions deploy ai
supabase functions deploy stripe-webhook
supabase functions deploy teller-webhook
supabase functions deploy referrals/claim
supabase functions deploy leaderboard/daily
supabase functions deploy monitoring
```

### 1.4 Get Supabase Credentials

1. Go to your Supabase project dashboard
2. Navigate to Settings → API
3. Copy these values:
   - **Project URL**: `https://your-project-ref.supabase.co`
   - **Anon Key**: `your-anon-key`
   - **Service Role Key**: `your-service-role-key` (keep secret!)

## 🚀 Step 2: Netlify Frontend Setup

### 2.1 Prepare for Deployment

Create a `netlify.toml` file in your project root:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

### 2.2 Deploy to Netlify

#### Option A: Deploy via Netlify UI (Recommended)

1. Go to [netlify.com](https://netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Connect your GitHub account
4. Select your repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
6. Click "Deploy site"

#### Option B: Deploy via Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize and deploy
netlify init
netlify deploy --prod
```

### 2.3 Configure Environment Variables

In your Netlify dashboard:

1. Go to Site settings → Environment variables
2. Add these variables:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Stripe Configuration
VITE_STRIPE_PUBLIC_KEY=pk_test_your-stripe-public-key

# Teller Configuration
VITE_TELLER_APP_ID=your-teller-app-id
VITE_TELLER_ENV=sandbox

# AI Configuration
VITE_OPENAI_API_KEY=your-openai-api-key
```

## 🔧 Step 3: Configure CORS and Security

### 3.1 Supabase CORS Settings

1. Go to your Supabase dashboard
2. Navigate to Settings → API
3. Add your Netlify domain to allowed origins:
   - `https://your-site-name.netlify.app`
   - `https://your-custom-domain.com` (if using custom domain)

### 3.2 Edge Functions CORS

Your Edge Functions already have CORS configured, but verify in each function:

```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*', // Or your specific domain
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
```

## 🔗 Step 4: Connect External Services

### 4.1 Stripe Webhook Configuration

1. Go to your Stripe dashboard
2. Navigate to Developers → Webhooks
3. Add endpoint: `https://your-project-ref.supabase.co/functions/v1/stripe-webhook`
4. Select events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
5. Copy the webhook secret

### 4.2 Teller Webhook Configuration

1. Go to your Teller dashboard
2. Navigate to Webhooks
3. Add endpoint: `https://your-project-ref.supabase.co/functions/v1/teller-webhook`
4. Select events: `enrollment.connected`, `enrollment.disconnected`, `transactions.processed`
5. Copy the webhook secret

### 4.2 Update Supabase Environment Variables

In your Supabase dashboard:

1. Go to Settings → Edge Functions
2. Add these environment variables:

```env
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret
TELLER_WEBHOOK_SECRET=your-teller-webhook-secret
OPENAI_API_KEY=your-openai-api-key
```

## 🧪 Step 5: Testing Your Deployment

### 5.1 Test Frontend

1. Visit your Netlify URL
2. Test user registration/login
3. Verify navigation works
4. Check responsive design

### 5.2 Test Backend

1. Test Edge Functions:
   ```bash
   curl -X POST https://your-project-ref.supabase.co/functions/v1/ai \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"prompt": "Hello, AI!"}'
   ```

2. Test database connections
3. Verify authentication flow

### 5.3 Test External Integrations

1. Test Stripe payment flow
2. Test Teller bank connection
3. Test AI interactions

## 📊 Step 6: Monitoring and Analytics

### 6.1 Netlify Analytics

1. Enable Netlify Analytics in your dashboard
2. Monitor site performance
3. Track user behavior

### 6.2 Supabase Monitoring

1. Monitor database performance
2. Check Edge Function logs
3. Set up alerts for errors

### 6.3 Custom Monitoring

Your app includes monitoring functions. Deploy them:

```bash
supabase functions deploy monitoring
```

## 🔄 Step 7: Continuous Deployment

### 7.1 Automatic Deployments

Both Netlify and Supabase support automatic deployments:

- **Netlify**: Deploys on every push to main branch
- **Supabase**: Edge Functions can be auto-deployed with GitHub Actions

### 7.2 GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: nwtgck/actions-netlify@v2
        with:
          publish-dir: './dist'
          production-branch: main
          github-token: ${{ secrets.GITHUB_TOKEN }}
          deploy-message: "Deploy from GitHub Actions"

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: supabase/setup-cli@v1
      - run: |
          supabase functions deploy ai
          supabase functions deploy stripe-webhook
          supabase functions deploy teller-webhook
          supabase functions deploy referrals/claim
          supabase functions deploy leaderboard/daily
          supabase functions deploy monitoring
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
```

## 🚨 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check Supabase CORS settings
   - Verify domain in allowed origins

2. **Environment Variables**
   - Ensure all variables are set in Netlify
   - Check variable names (must start with `VITE_` for client-side)

3. **Build Failures**
   - Check Node.js version compatibility
   - Verify all dependencies are installed

4. **Edge Function Errors**
   - Check Supabase function logs
   - Verify environment variables in Supabase

### Debug Commands

```bash
# Test build locally
npm run build

# Test Edge Functions locally
supabase functions serve

# Check deployment status
netlify status
supabase status
```

## 📈 Performance Optimization

### 6.1 Frontend Optimization

1. Enable Netlify's asset optimization
2. Use code splitting for large bundles
3. Optimize images and assets

### 6.2 Backend Optimization

1. Monitor database query performance
2. Use Edge Function caching
3. Optimize API response times

## 🔒 Security Best Practices

1. **Environment Variables**: Never commit secrets to Git
2. **CORS**: Restrict origins to your domains only
3. **Authentication**: Use Supabase Auth with proper policies
4. **Database**: Enable Row Level Security (RLS)
5. **Monitoring**: Set up alerts for security events

## 📞 Support

- **Netlify**: [docs.netlify.com](https://docs.netlify.com)
- **Supabase**: [supabase.com/docs](https://supabase.com/docs)
- **Project Issues**: Create an issue in your repository

---

Your Phoenix Wealth Builder app is now deployed with a scalable, production-ready architecture! 🚀
