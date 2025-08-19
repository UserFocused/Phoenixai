-- Create AI interactions table
CREATE TABLE IF NOT EXISTS public.ai_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  prompt_hash TEXT NOT NULL,
  tokens_used INTEGER NOT NULL DEFAULT 0,
  model_used TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Add index for faster lookup
  CONSTRAINT user_prompt_idx UNIQUE (user_id, prompt_hash)
);

-- Enable RLS
ALTER TABLE public.ai_interactions ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view only their own interactions
CREATE POLICY "Users can view their own AI interactions"
ON public.ai_interactions
FOR SELECT
USING (auth.uid() = user_id);

-- Create AI prompt cache table
CREATE TABLE IF NOT EXISTS public.ai_prompt_cache (
  prompt_hash TEXT PRIMARY KEY,
  response TEXT NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add AI-related columns to users table if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'daily_ai_quota_used') THEN
    ALTER TABLE public.users ADD COLUMN daily_ai_quota_used INTEGER NOT NULL DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'last_ai_reset_date') THEN
    ALTER TABLE public.users ADD COLUMN last_ai_reset_date DATE;
  END IF;
END$$;

-- Create financial_profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.financial_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  income DECIMAL(12,2),
  monthly_expenses DECIMAL(12,2),
  savings DECIMAL(12,2),
  debt DECIMAL(12,2),
  credit_score INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT user_profile_unique UNIQUE (user_id)
);

-- Enable RLS on financial_profiles
ALTER TABLE public.financial_profiles ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view only their own financial profile
CREATE POLICY "Users can view their own financial profile"
ON public.financial_profiles
FOR SELECT
USING (auth.uid() = user_id);

-- Create policy for users to update their own financial profile
CREATE POLICY "Users can update their own financial profile"
ON public.financial_profiles
FOR UPDATE
USING (auth.uid() = user_id);

-- Create policy for users to insert their own financial profile
CREATE POLICY "Users can insert their own financial profile"
ON public.financial_profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create goals table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  target_amount DECIMAL(12,2) NOT NULL,
  current_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'in_progress',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on goals
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view only their own goals
CREATE POLICY "Users can view their own goals"
ON public.goals
FOR SELECT
USING (auth.uid() = user_id);

-- Create policy for users to update their own goals
CREATE POLICY "Users can update their own goals"
ON public.goals
FOR UPDATE
USING (auth.uid() = user_id);

-- Create policy for users to insert their own goals
CREATE POLICY "Users can insert their own goals"
ON public.goals
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create transactions table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id TEXT,
  date DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  description TEXT NOT NULL,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on transactions
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view only their own transactions
CREATE POLICY "Users can view their own transactions"
ON public.transactions
FOR SELECT
USING (auth.uid() = user_id);
