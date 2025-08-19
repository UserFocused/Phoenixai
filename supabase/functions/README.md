# Supabase Edge Functions

## Overview
This directory contains Deno-based Edge Functions that run on Supabase's infrastructure. These are **separate** from the main React application and have their own build/deployment process.

## Architecture Separation

```
├── / (root)                    # React App (Node.js/TypeScript)
│   ├── src/                    # React components
│   ├── components/             # UI components
│   ├── package.json           # React dependencies
│   └── tsconfig.json          # React TypeScript config
│
└── supabase/functions/         # Edge Functions (Deno)
    ├── server/                # Main API functions
    ├── stripe-webhook/        # Stripe integration
    └── README.md              # This file
```

## Development Workflow

### React App (Main Development)
```bash
npm run dev          # Start React dev server
npm run build        # Build React app
npm run type-check   # Type check React code
```

### Edge Functions (Separate Process)
```bash
# Install Supabase CLI first
npm install -g supabase

# Deploy functions
supabase functions deploy server
supabase functions deploy stripe-webhook

# Or deploy all functions
supabase functions deploy
```

## Why This Separation?

1. **Different Runtimes**: React app uses Node.js, Edge Functions use Deno
2. **Different Module Systems**: Different import/export syntax
3. **Different Deployment**: React app deploys to Vercel/Netlify, Edge Functions deploy to Supabase
4. **Different Dependencies**: Different package managers and dependency systems

## Common Issues & Solutions

### ❌ "Cannot find module 'npm:hono'"
- **Cause**: Deno-specific imports in Node.js build
- **Solution**: Edge Functions are excluded from main TypeScript build

### ❌ "Cannot find name 'Deno'"
- **Cause**: Deno global not available in Node.js
- **Solution**: Edge Functions run in Deno environment, not Node.js

### ✅ Build Success
- Main React app builds successfully
- Edge Functions deploy separately via Supabase CLI
- No interference between environments

## Best Practices

1. **Keep concerns separated**: Don't mix React and Edge Function code
2. **Use appropriate tools**: React dev tools for frontend, Supabase CLI for functions
3. **Deploy independently**: React app and Edge Functions have different deployment cycles
4. **Test separately**: Test React app locally, test Edge Functions in Supabase dashboard

## Next Steps

1. Focus on React app development for MVP
2. Deploy Edge Functions when backend functionality is needed
3. Use Supabase dashboard to test Edge Functions
4. Consider Edge Functions as "backend-as-a-service" rather than part of frontend build
