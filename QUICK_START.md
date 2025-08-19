# 🚀 Quick Start: Netlify + Supabase Deployment

Get your Phoenix Wealth Builder app deployed in 10 minutes!

## ⚡ Super Quick Setup

### 1. Prerequisites (2 minutes)
- [ ] GitHub repository with your code
- [ ] Netlify account: [netlify.com](https://netlify.com) (free)
- [ ] Supabase account: [supabase.com](https://supabase.com) (free)

### 2. Automated Deployment (5 minutes)

```bash
# Run the deployment script
./scripts/deploy.sh
```

The script will:
- ✅ Check dependencies
- ✅ Build your app
- ✅ Deploy to Supabase (backend)
- ✅ Deploy to Netlify (frontend)

### 3. Manual Setup (3 minutes)

If you prefer manual setup:

#### Supabase Backend
```bash
# Install Supabase CLI
npm install -g supabase

# Login and deploy
supabase login
supabase db push
supabase functions deploy
```

#### Netlify Frontend
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login and deploy
netlify login
netlify deploy --prod --dir=dist
```

## 🔧 Essential Configuration

### Environment Variables

**In Netlify Dashboard:**
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_STRIPE_PUBLIC_KEY=pk_test_your-key
VITE_TELLER_APP_ID=your-teller-app-id
VITE_OPENAI_API_KEY=your-openai-key
```

**In Supabase Dashboard:**
```env
STRIPE_SECRET_KEY=sk_test_your-key
STRIPE_WEBHOOK_SECRET=whsec_your-secret
TELLER_WEBHOOK_SECRET=your-teller-webhook-secret
OPENAI_API_KEY=your-openai-key
```

### CORS Settings

In Supabase Dashboard → Settings → API:
Add your Netlify domain to allowed origins:
- `https://your-site-name.netlify.app`

## 🧪 Test Your Deployment

1. **Frontend**: Visit your Netlify URL
2. **Backend**: Test Edge Functions
3. **Auth**: Try user registration/login
4. **Features**: Test AI interactions, payments, etc.

## 📚 Full Documentation

For detailed instructions, see:
- [NETLIFY_SUPABASE_SETUP.md](./NETLIFY_SUPABASE_SETUP.md) - Complete setup guide
- [PRODUCTION_SETUP.md](./PRODUCTION_SETUP.md) - Production checklist

## 🆘 Need Help?

- **Build Issues**: Run `npm run build` to see errors
- **Deployment Issues**: Check the detailed setup guide
- **CORS Errors**: Verify domain in Supabase CORS settings
- **Environment Variables**: Ensure all variables are set correctly

---

Your Phoenix Wealth Builder app is now live! 🎉
