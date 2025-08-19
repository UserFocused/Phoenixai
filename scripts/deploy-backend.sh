#!/bin/bash

echo "🚀 Deploying Phoenix Wealth Builder Backend..."

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "Installing Supabase CLI..."
    npm install -g supabase
fi

# Deploy database schema
echo "Deploying database schema..."
supabase db push

# Deploy Edge Functions
echo "Deploying Edge Functions..."
supabase functions deploy

echo "✅ Backend deployment complete!"
