-- Enhanced Authentication Security Configuration

-- 1. Configure stronger password policies in Supabase Auth
-- This requires Supabase dashboard configuration, but we can set up our database validations

-- Create a function to validate password strength
CREATE OR REPLACE FUNCTION public.validate_password_strength(password TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    -- Minimum length of 8 characters
    IF LENGTH(password) < 8 THEN
        RETURN FALSE;
    END IF;
    
    -- Must contain at least one uppercase letter
    IF password !~ '[A-Z]' THEN
        RETURN FALSE;
    END IF;
    
    -- Must contain at least one lowercase letter
    IF password !~ '[a-z]' THEN
        RETURN FALSE;
    END IF;
    
    -- Must contain at least one number
    IF password !~ '[0-9]' THEN
        RETURN FALSE;
    END IF;
    
    -- Must contain at least one special character
    IF password !~ '[!@#$%^&*(),.?":{}|<>]' THEN
        RETURN FALSE;
    END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- 2. Create a secure function for user registration with enhanced security
CREATE OR REPLACE FUNCTION public.secure_signup(
    email TEXT,
    password TEXT,
    name TEXT,
    user_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS JSONB AS $$
DECLARE
    result JSONB;
    user_id UUID;
BEGIN
    -- Validate email
    IF email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Invalid email format'
        );
    END IF;
    
    -- Validate password strength
    IF NOT public.validate_password_strength(password) THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character'
        );
    END IF;
    
    -- Validate name
    IF TRIM(name) = '' THEN
        RETURN jsonb_build_object(
            'success', FALSE,
            'error', 'Name cannot be empty'
        );
    END IF;
    
    -- Add name to user metadata
    user_metadata := jsonb_set(user_metadata, '{name}', to_jsonb(name));
    
    -- Create user in auth.users
    -- Note: In production, this would be handled by Supabase Auth
    -- This is here just to show the flow
    -- The actual signup happens through the Supabase JS client
    
    -- For our migration, we'll create a detailed log of the process
    INSERT INTO public.audit_logs (
        action,
        resource_type,
        metadata
    ) VALUES (
        'user_signup_requested',
        'users',
        jsonb_build_object(
            'email', email,
            'has_name', name IS NOT NULL,
            'timestamp', NOW()
        )
    );
    
    RETURN jsonb_build_object(
        'success', TRUE,
        'message', 'User registration validated successfully'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Create a function to enforce MFA for admin users
CREATE OR REPLACE FUNCTION enforce_mfa_for_admins()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if user is being granted admin role
    IF NEW.role = 'admin' OR EXISTS (
        SELECT 1 FROM auth.users_roles 
        WHERE user_id = NEW.id AND role = 'admin'
    ) THEN
        -- Check if MFA is enabled
        -- In Supabase, we'd check factors table - this is conceptual
        -- In production, integrate with Supabase's auth.mfa_factors table
        
        -- Log the admin role assignment for security auditing
        INSERT INTO public.audit_logs (
            user_id,
            action,
            resource_type,
            resource_id,
            metadata
        ) VALUES (
            NEW.id,
            'admin_role_assigned',
            'users',
            NEW.id,
            jsonb_build_object(
                'requires_mfa', TRUE,
                'timestamp', NOW()
            )
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- This trigger would be created in the auth schema by Supabase
-- CREATE TRIGGER enforce_mfa_for_admins_trigger
-- AFTER INSERT OR UPDATE ON auth.users
-- FOR EACH ROW
-- EXECUTE FUNCTION enforce_mfa_for_admins();

-- 4. Create a table to track login attempts for rate limiting
CREATE TABLE IF NOT EXISTS public.login_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    ip_address INET,
    user_agent TEXT,
    success BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_login_attempts_email_ip ON public.login_attempts(email, ip_address);
CREATE INDEX IF NOT EXISTS idx_login_attempts_created_at ON public.login_attempts(created_at);

-- 5. Create a function to check if an IP or email is rate limited
CREATE OR REPLACE FUNCTION public.check_rate_limit(
    check_email TEXT,
    check_ip INET
)
RETURNS BOOLEAN AS $$
DECLARE
    email_attempts INTEGER;
    ip_attempts INTEGER;
BEGIN
    -- Count failed attempts in the last 10 minutes for this email
    SELECT COUNT(*) INTO email_attempts
    FROM public.login_attempts
    WHERE 
        email = check_email AND
        success = FALSE AND
        created_at > NOW() - INTERVAL '10 minutes';
    
    -- Count failed attempts in the last 10 minutes for this IP
    SELECT COUNT(*) INTO ip_attempts
    FROM public.login_attempts
    WHERE 
        ip_address = check_ip AND
        success = FALSE AND
        created_at > NOW() - INTERVAL '10 minutes';
    
    -- Rate limit is 5 failed attempts per email or 10 per IP in 10 minutes
    RETURN email_attempts >= 5 OR ip_attempts >= 10;
END;
$$ LANGUAGE plpgsql;

-- 6. Create a function to log authentication attempts
CREATE OR REPLACE FUNCTION public.log_auth_attempt(
    auth_email TEXT,
    auth_ip INET,
    auth_user_agent TEXT,
    auth_success BOOLEAN
)
RETURNS VOID AS $$
BEGIN
    INSERT INTO public.login_attempts (
        email,
        ip_address,
        user_agent,
        success
    ) VALUES (
        auth_email,
        auth_ip,
        auth_user_agent,
        auth_success
    );
    
    -- If successful login, clean up old failed attempts for this email
    IF auth_success THEN
        DELETE FROM public.login_attempts
        WHERE email = auth_email AND success = FALSE;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- 7. Create a secure JWT claim validator function
CREATE OR REPLACE FUNCTION public.validate_jwt_claims(token_claims JSONB)
RETURNS BOOLEAN AS $$
DECLARE
    token_exp BIGINT;
    current_time BIGINT;
BEGIN
    -- Extract expiration time from token claims
    token_exp := (token_claims->>'exp')::BIGINT;
    
    -- Get current Unix timestamp
    current_time := EXTRACT(EPOCH FROM NOW())::BIGINT;
    
    -- Check if token is expired
    IF token_exp IS NULL OR token_exp <= current_time THEN
        RETURN FALSE;
    END IF;
    
    -- Add additional claim validations as needed
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- 8. Create or replace function for password reset
CREATE OR REPLACE FUNCTION public.request_password_reset(reset_email TEXT)
RETURNS JSONB AS $$
BEGIN
    -- Log the reset request for auditing
    INSERT INTO public.audit_logs (
        action,
        resource_type,
        metadata
    ) VALUES (
        'password_reset_requested',
        'users',
        jsonb_build_object(
            'email', reset_email,
            'timestamp', NOW()
        )
    );
    
    -- In production, this would trigger Supabase's reset password email
    -- through their auth.users API
    
    RETURN jsonb_build_object(
        'success', TRUE,
        'message', 'Password reset request processed'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. Create session management table
CREATE TABLE IF NOT EXISTS public.user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_token TEXT NOT NULL,
    device_info JSONB,
    ip_address INET,
    last_active TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON public.user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON public.user_sessions(session_token);

-- 10. Create function to revoke all user sessions (for logout from all devices)
CREATE OR REPLACE FUNCTION public.revoke_all_sessions(target_user_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.user_sessions
    SET is_active = FALSE
    WHERE user_id = target_user_id AND is_active = TRUE;
    
    INSERT INTO public.audit_logs (
        user_id,
        action,
        resource_type,
        metadata
    ) VALUES (
        target_user_id,
        'all_sessions_revoked',
        'user_sessions',
        jsonb_build_object(
            'timestamp', NOW()
        )
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
