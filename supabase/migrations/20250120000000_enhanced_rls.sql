-- Enhanced Row Level Security (RLS) Configuration

-- Create an enum for access levels
CREATE TYPE public.access_level AS ENUM ('read', 'write', 'admin');

-- Create a table to store user roles and permissions
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'user',
    permissions JSONB DEFAULT '{"access_level": "read"}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id)
);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);

-- Create trigger to update timestamp
CREATE TRIGGER set_user_roles_updated_at
BEFORE UPDATE ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Create function to check if a user has a specific permission
CREATE OR REPLACE FUNCTION public.has_permission(
    check_user_id UUID,
    permission access_level
)
RETURNS BOOLEAN AS $$
DECLARE
    user_permission TEXT;
BEGIN
    -- Get user's access level
    SELECT permissions->>'access_level' INTO user_permission
    FROM public.user_roles
    WHERE user_id = check_user_id;
    
    -- Default to 'read' if no permission is found
    IF user_permission IS NULL THEN
        user_permission := 'read';
    END IF;
    
    -- Check permission hierarchy
    CASE permission
        WHEN 'read' THEN
            RETURN TRUE; -- All levels can read
        WHEN 'write' THEN
            RETURN user_permission IN ('write', 'admin');
        WHEN 'admin' THEN
            RETURN user_permission = 'admin';
        ELSE
            RETURN FALSE;
    END CASE;
END;
$$ LANGUAGE plpgsql;

-- Create function to get current user's role
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
DECLARE
    user_role TEXT;
BEGIN
    SELECT role INTO user_role
    FROM public.user_roles
    WHERE user_id = auth.uid();
    
    RETURN COALESCE(user_role, 'user');
END;
$$ LANGUAGE plpgsql;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN public.get_user_role() = 'admin';
END;
$$ LANGUAGE plpgsql;

-- Create function to check if user owns a resource
CREATE OR REPLACE FUNCTION public.owns_resource(resource_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- True if record belongs to user or user is admin
    RETURN resource_user_id = auth.uid() OR public.is_admin();
END;
$$ LANGUAGE plpgsql;

-- Drop and recreate existing RLS policies with enhanced security

-- 1. Enhanced RLS for users table
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Users can view referred users" ON public.users;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.users
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.users
FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update all profiles" ON public.users
FOR UPDATE USING (public.is_admin());

CREATE POLICY "Users can view referred users" ON public.users
FOR SELECT USING (auth.uid() = referred_by);

-- 2. Enhanced RLS for ai_interactions table
ALTER TABLE public.ai_interactions DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view own AI interactions" ON public.ai_interactions;
DROP POLICY IF EXISTS "Users can create own AI interactions" ON public.ai_interactions;

ALTER TABLE public.ai_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own AI interactions" ON public.ai_interactions
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own AI interactions" ON public.ai_interactions
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all AI interactions" ON public.ai_interactions
FOR SELECT USING (public.is_admin());

-- 3. Enhanced RLS for financial_profiles table
ALTER TABLE public.financial_profiles DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own financial profile" ON public.financial_profiles;
DROP POLICY IF EXISTS "Users can update their own financial profile" ON public.financial_profiles;
DROP POLICY IF EXISTS "Users can insert their own financial profile" ON public.financial_profiles;

ALTER TABLE public.financial_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own financial profile" ON public.financial_profiles
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own financial profile" ON public.financial_profiles
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own financial profile" ON public.financial_profiles
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all financial profiles" ON public.financial_profiles
FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update all financial profiles" ON public.financial_profiles
FOR UPDATE USING (public.is_admin());

-- 4. Enhanced RLS for transactions table
ALTER TABLE public.transactions DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own transactions" ON public.transactions;

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own transactions" ON public.transactions
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own transactions" ON public.transactions
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own transactions" ON public.transactions
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own transactions" ON public.transactions
FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all transactions" ON public.transactions
FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can update all transactions" ON public.transactions
FOR ALL USING (public.is_admin());

-- 5. Enhanced RLS for goals table
ALTER TABLE public.goals DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own goals" ON public.goals;
DROP POLICY IF EXISTS "Users can update their own goals" ON public.goals;
DROP POLICY IF EXISTS "Users can insert their own goals" ON public.goals;

ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own goals" ON public.goals
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals" ON public.goals
FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own goals" ON public.goals
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own goals" ON public.goals
FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all goals" ON public.goals
FOR SELECT USING (public.is_admin());

CREATE POLICY "Admins can manage all goals" ON public.goals
FOR ALL USING (public.is_admin());

-- 6. Enhanced RLS for stripe_subscriptions table
ALTER TABLE public.stripe_subscriptions DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view own subscription" ON public.stripe_subscriptions;

ALTER TABLE public.stripe_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscription" ON public.stripe_subscriptions
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all subscriptions" ON public.stripe_subscriptions
FOR SELECT USING (public.is_admin());

CREATE POLICY "Service role can manage subscriptions" ON public.stripe_subscriptions
FOR ALL USING (auth.role() = 'service_role');

-- 7. Enhanced RLS for audit_logs table
ALTER TABLE public.audit_logs DISABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role can manage audit logs" ON public.audit_logs;

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own audit logs" ON public.audit_logs
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all audit logs" ON public.audit_logs
FOR SELECT USING (public.is_admin());

CREATE POLICY "Service role can manage audit logs" ON public.audit_logs
FOR ALL USING (auth.role() = 'service_role');

-- 8. Create a view that only shows non-sensitive user data
CREATE OR REPLACE VIEW public.safe_users_view AS
SELECT
    id,
    email,
    name,
    referral_code,
    points,
    subscription_status,
    created_at
FROM public.users
WHERE 
    auth.uid() = id 
    OR auth.role() = 'authenticated' AND subscription_status = 'premium'
    OR public.is_admin();

-- 9. Create a function to securely check if a user can access a feature
CREATE OR REPLACE FUNCTION public.can_access_feature(feature_name TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    user_subscription TEXT;
    feature_requires TEXT;
BEGIN
    -- Get user's subscription status
    SELECT subscription_status INTO user_subscription
    FROM public.users
    WHERE id = auth.uid();
    
    -- Define feature requirements
    CASE feature_name
        WHEN 'ai_chat' THEN
            -- All users can access basic AI chat
            RETURN TRUE;
        WHEN 'advanced_ai' THEN
            -- Only premium users can access advanced AI features
            RETURN user_subscription = 'premium';
        WHEN 'expert_sessions' THEN
            -- Only premium users can access expert sessions
            RETURN user_subscription = 'premium';
        WHEN 'financial_reports' THEN
            -- Only premium users can access detailed reports
            RETURN user_subscription = 'premium';
        ELSE
            -- Default to false for unknown features
            RETURN FALSE;
    END CASE;
END;
$$ LANGUAGE plpgsql;

-- 10. Create a function to track resource access attempts for auditing
CREATE OR REPLACE FUNCTION public.track_resource_access()
RETURNS TRIGGER AS $$
BEGIN
    -- Log access attempt to audit log
    INSERT INTO public.audit_logs (
        user_id,
        action,
        resource_type,
        resource_id,
        metadata
    ) VALUES (
        auth.uid(),
        'resource_access',
        TG_TABLE_NAME,
        NEW.id,
        jsonb_build_object(
            'accessed_at', NOW(),
            'operation', TG_OP
        )
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to track access to sensitive tables
-- Uncomment in production if detailed audit logging is required
/*
CREATE TRIGGER track_financial_profiles_access
AFTER SELECT OR UPDATE OR DELETE ON public.financial_profiles
FOR EACH ROW
EXECUTE FUNCTION public.track_resource_access();

CREATE TRIGGER track_transactions_access
AFTER SELECT OR UPDATE OR DELETE ON public.transactions
FOR EACH ROW
EXECUTE FUNCTION public.track_resource_access();
*/
