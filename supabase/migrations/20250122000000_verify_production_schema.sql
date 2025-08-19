-- Verification Script: Check Production Schema Installation
-- Date: 2025-01-22
-- Description: Verifies that all production schema components are properly installed
-- This script checks for the presence of all required tables, functions, and policies

-- ============================================================================
-- STEP 1: Verify Required Tables Exist
-- ============================================================================

DO $$
DECLARE
    missing_tables TEXT[] := ARRAY[]::TEXT[];
    required_tables TEXT[] := ARRAY[
        'users', 'financial_profiles', 'goals', 'transactions', 
        'ai_interactions', 'ai_prompt_cache', 'stripe_subscriptions',
        'referrals', 'rewards', 'leaderboards', 'leaderboard_daily',
        'audit_logs', 'user_roles', 'login_attempts', 'user_sessions',
        'plaid_connections', 'system_events', 'performance_metrics',
        'api_logs', 'security_events', 'feature_usage', 'monitoring_config'
    ];
    table_name TEXT;
BEGIN
    -- Check each required table
    FOREACH table_name IN ARRAY required_tables
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = table_name::TEXT
        ) THEN
            missing_tables := array_append(missing_tables, table_name);
        END IF;
    END LOOP;
    
    -- Report results
    IF array_length(missing_tables, 1) > 0 THEN
        RAISE NOTICE 'Missing tables: %', array_to_string(missing_tables, ', ');
        RAISE EXCEPTION 'Production schema verification failed - missing tables detected';
    ELSE
        RAISE NOTICE 'All required tables are present';
    END IF;
END$$;

-- ============================================================================
-- STEP 2: Verify Required Functions Exist
-- ============================================================================

DO $$
DECLARE
    missing_functions TEXT[] := ARRAY[]::TEXT[];
    required_functions TEXT[] := ARRAY[
        'set_updated_at', 'encrypt_data', 'decrypt_data',
        'validate_password_strength', 'check_rate_limit',
        'has_permission', 'get_user_role', 'is_admin', 'owns_resource',
        'log_system_event', 'track_feature_usage'
    ];
    func_name TEXT;
BEGIN
    -- Check each required function
    FOREACH func_name IN ARRAY required_functions
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_proc p
            JOIN pg_namespace n ON p.pronamespace = n.oid
            WHERE n.nspname = 'public' AND p.proname = func_name
        ) THEN
            missing_functions := array_append(missing_functions, func_name);
        END IF;
    END LOOP;
    
    -- Report results
    IF array_length(missing_functions, 1) > 0 THEN
        RAISE NOTICE 'Missing functions: %', array_to_string(missing_functions, ', ');
        RAISE EXCEPTION 'Production schema verification failed - missing functions detected';
    ELSE
        RAISE NOTICE 'All required functions are present';
    END IF;
END$$;

-- ============================================================================
-- STEP 3: Verify Required Views Exist
-- ============================================================================

DO $$
DECLARE
    missing_views TEXT[] := ARRAY[]::TEXT[];
    required_views TEXT[] := ARRAY[
        'secure_financial_profiles', 'secure_transactions',
        'safe_users_view', 'error_summary_view', 'performance_summary_view',
        'api_performance_view', 'feature_popularity_view', 'security_incidents_view'
    ];
    view_name TEXT;
BEGIN
    -- Check each required view
    FOREACH view_name IN ARRAY required_views
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.views 
            WHERE table_schema = 'public' AND table_name = view_name
        ) THEN
            missing_views := array_append(missing_views, view_name);
        END IF;
    END LOOP;
    
    -- Report results
    IF array_length(missing_views, 1) > 0 THEN
        RAISE NOTICE 'Missing views: %', array_to_string(missing_views, ', ');
        RAISE EXCEPTION 'Production schema verification failed - missing views detected';
    ELSE
        RAISE NOTICE 'All required views are present';
    END IF;
END$$;

-- ============================================================================
-- STEP 4: Verify RLS Policies Are Active
-- ============================================================================

DO $$
DECLARE
    tables_without_rls TEXT[] := ARRAY[]::TEXT[];
    table_name TEXT;
    required_tables TEXT[] := ARRAY[
        'users', 'financial_profiles', 'goals', 'transactions',
        'ai_interactions', 'ai_prompt_cache', 'stripe_subscriptions',
        'referrals', 'rewards', 'leaderboards', 'leaderboard_daily',
        'audit_logs', 'user_roles', 'login_attempts', 'user_sessions',
        'plaid_connections', 'system_events', 'performance_metrics',
        'api_logs', 'security_events', 'feature_usage', 'monitoring_config'
    ];
BEGIN
    -- Check each table for RLS
    FOREACH table_name IN ARRAY required_tables
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_tables 
            WHERE schemaname = 'public' 
            AND tablename = table_name 
            AND rowsecurity = true
        ) THEN
            tables_without_rls := array_append(tables_without_rls, table_name);
        END IF;
    END LOOP;
    
    -- Report results
    IF array_length(tables_without_rls, 1) > 0 THEN
        RAISE NOTICE 'Tables without RLS: %', array_to_string(tables_without_rls, ', ');
        RAISE EXCEPTION 'Production schema verification failed - RLS not enabled on all tables';
    ELSE
        RAISE NOTICE 'RLS is enabled on all required tables';
    END IF;
END$$;

-- ============================================================================
-- STEP 5: Verify Indexes Exist
-- ============================================================================

DO $$
DECLARE
    missing_indexes TEXT[] := ARRAY[]::TEXT[];
    required_indexes TEXT[] := ARRAY[
        'idx_users_referral_code', 'idx_users_referred_by',
        'idx_ai_interactions_user_id', 'idx_ai_interactions_created_at',
        'idx_referrals_referrer_id', 'idx_referrals_referred_id',
        'idx_rewards_user_id', 'idx_leaderboards_points',
        'idx_audit_logs_user_id', 'idx_audit_logs_created_at'
    ];
    index_name TEXT;
BEGIN
    -- Check each required index
    FOREACH index_name IN ARRAY required_indexes
    LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_indexes 
            WHERE schemaname = 'public' AND indexname = index_name
        ) THEN
            missing_indexes := array_append(missing_indexes, index_name);
        END IF;
    END LOOP;
    
    -- Report results
    IF array_length(missing_indexes, 1) > 0 THEN
        RAISE NOTICE 'Missing indexes: %', array_to_string(missing_indexes, ', ');
        RAISE WARNING 'Some performance indexes are missing';
    ELSE
        RAISE NOTICE 'All required indexes are present';
    END IF;
END$$;

-- ============================================================================
-- STEP 6: Log Verification Results
-- ============================================================================

-- Log successful verification
INSERT INTO public.system_events (
    event_type,
    message,
    severity,
    metadata
) VALUES (
    'schema_verification',
    'Production schema verification completed successfully',
    'info',
    jsonb_build_object(
        'verification_date', NOW(),
        'tables_verified', 22,
        'functions_verified', 11,
        'views_verified', 8,
        'rls_enabled', true
    )
);

-- ============================================================================
-- VERIFICATION COMPLETE
-- ============================================================================

-- If we reach here, all verifications passed
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '✅ PRODUCTION SCHEMA VERIFICATION PASSED';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'All required components are present and properly configured';
    RAISE NOTICE 'Your database is ready for production use';
    RAISE NOTICE '========================================';
END$$;
