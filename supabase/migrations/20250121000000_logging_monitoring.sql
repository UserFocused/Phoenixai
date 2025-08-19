-- Enhanced Logging and Monitoring System

-- 1. Create detailed logging tables

-- System Events Log
CREATE TABLE IF NOT EXISTS public.system_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'info',
    message TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_system_events_type ON public.system_events(event_type);
CREATE INDEX IF NOT EXISTS idx_system_events_severity ON public.system_events(severity);
CREATE INDEX IF NOT EXISTS idx_system_events_created_at ON public.system_events(created_at);

-- Performance Metrics Table
CREATE TABLE IF NOT EXISTS public.performance_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_name TEXT NOT NULL,
    metric_value DOUBLE PRECISION NOT NULL,
    metric_unit TEXT,
    component TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_performance_metrics_name ON public.performance_metrics(metric_name);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_component ON public.performance_metrics(component);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_created_at ON public.performance_metrics(created_at);

-- API Request Logs
CREATE TABLE IF NOT EXISTS public.api_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL,
    status_code INTEGER,
    response_time INTEGER, -- in milliseconds
    ip_address INET,
    user_agent TEXT,
    request_body JSONB,
    response_body JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_api_logs_user_id ON public.api_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_api_logs_endpoint ON public.api_logs(endpoint);
CREATE INDEX IF NOT EXISTS idx_api_logs_status_code ON public.api_logs(status_code);
CREATE INDEX IF NOT EXISTS idx_api_logs_created_at ON public.api_logs(created_at);

-- Security Events Log
CREATE TABLE IF NOT EXISTS public.security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL,
    description TEXT NOT NULL,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_security_events_user_id ON public.security_events(user_id);
CREATE INDEX IF NOT EXISTS idx_security_events_type ON public.security_events(event_type);
CREATE INDEX IF NOT EXISTS idx_security_events_severity ON public.security_events(severity);
CREATE INDEX IF NOT EXISTS idx_security_events_created_at ON public.security_events(created_at);

-- Feature Usage Analytics
CREATE TABLE IF NOT EXISTS public.feature_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    feature_name TEXT NOT NULL,
    usage_count INTEGER NOT NULL DEFAULT 1,
    last_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    first_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata JSONB,
    UNIQUE (user_id, feature_name)
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_feature_usage_user_id ON public.feature_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_feature_usage_feature_name ON public.feature_usage(feature_name);
CREATE INDEX IF NOT EXISTS idx_feature_usage_last_used ON public.feature_usage(last_used_at);

-- 2. Create logging functions

-- Function to log system events
CREATE OR REPLACE FUNCTION public.log_system_event(
    event_type TEXT,
    message TEXT,
    severity TEXT DEFAULT 'info',
    metadata JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    event_id UUID;
BEGIN
    INSERT INTO public.system_events (
        event_type,
        message,
        severity,
        metadata
    ) VALUES (
        event_type,
        message,
        severity,
        metadata
    ) RETURNING id INTO event_id;
    
    RETURN event_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record performance metrics
CREATE OR REPLACE FUNCTION public.record_performance_metric(
    metric_name TEXT,
    metric_value DOUBLE PRECISION,
    component TEXT,
    metric_unit TEXT DEFAULT NULL,
    metadata JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    metric_id UUID;
BEGIN
    INSERT INTO public.performance_metrics (
        metric_name,
        metric_value,
        component,
        metric_unit,
        metadata
    ) VALUES (
        metric_name,
        metric_value,
        component,
        metric_unit,
        metadata
    ) RETURNING id INTO metric_id;
    
    RETURN metric_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log API requests
CREATE OR REPLACE FUNCTION public.log_api_request(
    p_endpoint TEXT,
    p_method TEXT,
    p_status_code INTEGER,
    p_response_time INTEGER,
    p_request_body JSONB DEFAULT NULL,
    p_response_body JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    log_id UUID;
BEGIN
    INSERT INTO public.api_logs (
        user_id,
        endpoint,
        method,
        status_code,
        response_time,
        ip_address,
        user_agent,
        request_body,
        response_body
    ) VALUES (
        auth.uid(),
        p_endpoint,
        p_method,
        p_status_code,
        p_response_time,
        inet_client_addr(),
        current_setting('request.headers')::jsonb->>'user-agent',
        p_request_body,
        p_response_body
    ) RETURNING id INTO log_id;
    
    RETURN log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log security events
CREATE OR REPLACE FUNCTION public.log_security_event(
    event_type TEXT,
    description TEXT,
    severity TEXT DEFAULT 'medium',
    metadata JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    event_id UUID;
BEGIN
    INSERT INTO public.security_events (
        user_id,
        event_type,
        severity,
        description,
        ip_address,
        user_agent,
        metadata
    ) VALUES (
        auth.uid(),
        event_type,
        severity,
        description,
        inet_client_addr(),
        current_setting('request.headers', true)::jsonb->>'user-agent',
        metadata
    ) RETURNING id INTO event_id;
    
    RETURN event_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to track feature usage
CREATE OR REPLACE FUNCTION public.track_feature_usage(
    feature_name TEXT,
    metadata JSONB DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
    curr_user_id UUID := auth.uid();
BEGIN
    -- If no user is logged in, do nothing
    IF curr_user_id IS NULL THEN
        RETURN;
    END IF;

    -- Insert or update feature usage
    INSERT INTO public.feature_usage (
        user_id,
        feature_name,
        metadata
    ) VALUES (
        curr_user_id,
        feature_name,
        metadata
    )
    ON CONFLICT (user_id, feature_name) DO UPDATE SET
        usage_count = public.feature_usage.usage_count + 1,
        last_used_at = NOW(),
        metadata = COALESCE(EXCLUDED.metadata, public.feature_usage.metadata);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Create triggers for automatic monitoring

-- Trigger to log failed login attempts
CREATE OR REPLACE FUNCTION public.log_failed_login()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.success = FALSE THEN
        PERFORM public.log_security_event(
            'failed_login_attempt',
            'Failed login attempt for email: ' || NEW.email,
            'medium',
            jsonb_build_object(
                'email', NEW.email,
                'ip_address', NEW.ip_address,
                'user_agent', NEW.user_agent
            )
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger on login_attempts table
CREATE TRIGGER log_failed_login_trigger
AFTER INSERT ON public.login_attempts
FOR EACH ROW
EXECUTE FUNCTION public.log_failed_login();

-- Trigger to monitor excessive API usage
CREATE OR REPLACE FUNCTION public.monitor_api_usage()
RETURNS TRIGGER AS $$
DECLARE
    minute_count INTEGER;
    hour_count INTEGER;
BEGIN
    -- Count requests in the last minute from this IP
    SELECT COUNT(*) INTO minute_count
    FROM public.api_logs
    WHERE 
        ip_address = NEW.ip_address AND 
        created_at > NOW() - INTERVAL '1 minute';
    
    -- Count requests in the last hour from this IP
    SELECT COUNT(*) INTO hour_count
    FROM public.api_logs
    WHERE 
        ip_address = NEW.ip_address AND 
        created_at > NOW() - INTERVAL '1 hour';
    
    -- Log potential abuse (more than 60 requests per minute or 1000 per hour)
    IF minute_count > 60 OR hour_count > 1000 THEN
        PERFORM public.log_security_event(
            'api_rate_limit_exceeded',
            'Excessive API usage detected',
            'high',
            jsonb_build_object(
                'ip_address', NEW.ip_address,
                'requests_per_minute', minute_count,
                'requests_per_hour', hour_count
            )
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger on api_logs table
CREATE TRIGGER monitor_api_usage_trigger
AFTER INSERT ON public.api_logs
FOR EACH ROW
EXECUTE FUNCTION public.monitor_api_usage();

-- 4. Create views for monitoring dashboards

-- Error summary view
CREATE OR REPLACE VIEW public.error_summary_view AS
SELECT
    date_trunc('hour', created_at) AS time_bucket,
    severity,
    COUNT(*) AS error_count
FROM public.system_events
WHERE severity IN ('error', 'critical')
GROUP BY time_bucket, severity
ORDER BY time_bucket DESC, severity;

-- Performance metrics summary view
CREATE OR REPLACE VIEW public.performance_summary_view AS
SELECT
    component,
    metric_name,
    date_trunc('hour', created_at) AS time_bucket,
    AVG(metric_value) AS avg_value,
    MAX(metric_value) AS max_value,
    MIN(metric_value) AS min_value
FROM public.performance_metrics
GROUP BY component, metric_name, time_bucket
ORDER BY component, metric_name, time_bucket DESC;

-- API performance view
CREATE OR REPLACE VIEW public.api_performance_view AS
SELECT
    endpoint,
    method,
    date_trunc('hour', created_at) AS time_bucket,
    COUNT(*) AS request_count,
    AVG(response_time) AS avg_response_time,
    MAX(response_time) AS max_response_time,
    MIN(response_time) AS min_response_time,
    SUM(CASE WHEN status_code >= 200 AND status_code < 300 THEN 1 ELSE 0 END) AS success_count,
    SUM(CASE WHEN status_code >= 400 AND status_code < 500 THEN 1 ELSE 0 END) AS client_error_count,
    SUM(CASE WHEN status_code >= 500 THEN 1 ELSE 0 END) AS server_error_count
FROM public.api_logs
GROUP BY endpoint, method, time_bucket
ORDER BY time_bucket DESC, endpoint, method;

-- Feature popularity view
CREATE OR REPLACE VIEW public.feature_popularity_view AS
SELECT
    feature_name,
    COUNT(DISTINCT user_id) AS unique_users,
    SUM(usage_count) AS total_usage,
    AVG(usage_count) AS avg_usage_per_user
FROM public.feature_usage
GROUP BY feature_name
ORDER BY unique_users DESC;

-- Security incidents view
CREATE OR REPLACE VIEW public.security_incidents_view AS
SELECT
    date_trunc('day', created_at) AS day,
    event_type,
    severity,
    COUNT(*) AS incident_count
FROM public.security_events
GROUP BY day, event_type, severity
ORDER BY day DESC, severity DESC;

-- 5. Create functions for alerting

-- Function to check for critical errors
CREATE OR REPLACE FUNCTION public.check_critical_errors(
    look_back_minutes INTEGER DEFAULT 5
)
RETURNS TABLE (
    event_id UUID,
    event_type TEXT,
    message TEXT,
    created_at TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        id,
        system_events.event_type,
        system_events.message,
        system_events.created_at
    FROM public.system_events
    WHERE 
        severity = 'critical' AND
        created_at > NOW() - (look_back_minutes || ' minutes')::INTERVAL
    ORDER BY created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Function to check for security incidents
CREATE OR REPLACE FUNCTION public.check_security_incidents(
    look_back_minutes INTEGER DEFAULT 5,
    min_severity TEXT DEFAULT 'high'
)
RETURNS TABLE (
    event_id UUID,
    event_type TEXT,
    description TEXT,
    severity TEXT,
    created_at TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        id,
        security_events.event_type,
        security_events.description,
        security_events.severity,
        security_events.created_at
    FROM public.security_events
    WHERE 
        severity = min_severity AND
        created_at > NOW() - (look_back_minutes || ' minutes')::INTERVAL
    ORDER BY created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- Function to check for performance issues
CREATE OR REPLACE FUNCTION public.check_performance_issues(
    threshold_multiplier DOUBLE PRECISION DEFAULT 2.0,
    look_back_minutes INTEGER DEFAULT 30
)
RETURNS TABLE (
    metric_id UUID,
    component TEXT,
    metric_name TEXT,
    metric_value DOUBLE PRECISION,
    average_value DOUBLE PRECISION,
    deviation_percent DOUBLE PRECISION,
    created_at TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    WITH metric_averages AS (
        SELECT
            component,
            metric_name,
            AVG(metric_value) AS avg_value
        FROM public.performance_metrics
        WHERE created_at > NOW() - (look_back_minutes * 3 || ' minutes')::INTERVAL
        GROUP BY component, metric_name
    )
    SELECT
        m.id,
        m.component,
        m.metric_name,
        m.metric_value,
        a.avg_value,
        (m.metric_value - a.avg_value) / a.avg_value * 100 AS deviation_percent,
        m.created_at
    FROM public.performance_metrics m
    JOIN metric_averages a ON m.component = a.component AND m.metric_name = a.metric_name
    WHERE 
        m.created_at > NOW() - (look_back_minutes || ' minutes')::INTERVAL AND
        (
            m.metric_value > a.avg_value * threshold_multiplier OR
            m.metric_value < a.avg_value / threshold_multiplier
        )
    ORDER BY deviation_percent DESC;
END;
$$ LANGUAGE plpgsql;

-- 6. Grant proper permissions to roles

-- Grant service role access to logging tables
GRANT SELECT, INSERT ON public.system_events TO service_role;
GRANT SELECT, INSERT ON public.performance_metrics TO service_role;
GRANT SELECT, INSERT ON public.api_logs TO service_role;
GRANT SELECT, INSERT ON public.security_events TO service_role;
GRANT SELECT, INSERT ON public.feature_usage TO service_role;

-- Grant authenticated role access to track feature usage
GRANT EXECUTE ON FUNCTION public.track_feature_usage TO authenticated;

-- 7. Set up RLS for logging tables

-- RLS for system_events
ALTER TABLE public.system_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view system events" ON public.system_events
FOR SELECT USING (public.is_admin());

CREATE POLICY "Service role can manage system events" ON public.system_events
FOR ALL USING (auth.role() = 'service_role');

-- RLS for performance_metrics
ALTER TABLE public.performance_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view performance metrics" ON public.performance_metrics
FOR SELECT USING (public.is_admin());

CREATE POLICY "Service role can manage performance metrics" ON public.performance_metrics
FOR ALL USING (auth.role() = 'service_role');

-- RLS for api_logs
ALTER TABLE public.api_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own API logs" ON public.api_logs
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all API logs" ON public.api_logs
FOR SELECT USING (public.is_admin());

CREATE POLICY "Service role can manage API logs" ON public.api_logs
FOR ALL USING (auth.role() = 'service_role');

-- RLS for security_events
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own security events" ON public.security_events
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all security events" ON public.security_events
FOR SELECT USING (public.is_admin());

CREATE POLICY "Service role can manage security events" ON public.security_events
FOR ALL USING (auth.role() = 'service_role');

-- RLS for feature_usage
ALTER TABLE public.feature_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own feature usage" ON public.feature_usage
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all feature usage" ON public.feature_usage
FOR SELECT USING (public.is_admin());

CREATE POLICY "Service role can manage feature usage" ON public.feature_usage
FOR ALL USING (auth.role() = 'service_role');

-- 8. Create Edge Function to sync logs with external monitoring services
-- Note: This would be implemented in the actual Edge Function code, not in SQL
-- Here we just create the migration for the configuration table

CREATE TABLE IF NOT EXISTS public.monitoring_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_name TEXT NOT NULL UNIQUE,
    api_key TEXT NOT NULL,
    endpoint_url TEXT NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create trigger for updated_at
CREATE TRIGGER set_monitoring_config_updated_at
BEFORE UPDATE ON public.monitoring_config
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- Only admins and service role can access monitoring config
ALTER TABLE public.monitoring_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage monitoring config" ON public.monitoring_config
FOR ALL USING (public.is_admin());

CREATE POLICY "Service role can manage monitoring config" ON public.monitoring_config
FOR ALL USING (auth.role() = 'service_role');
