import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('NODE_ENV') === 'production' 
    ? Deno.env.get('FRONTEND_URL') || 'https://your-frontend-domain.vercel.app'
    : '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Define supported monitoring services
type MonitoringService = 'datadog' | 'newrelic' | 'sentry'

// Define alerting thresholds
const ALERT_THRESHOLDS = {
  apiErrorRate: 0.05, // 5% error rate
  responseTime: 1000, // 1000ms
  criticalErrorCount: 3, // 3 critical errors in 5 minutes
  securityIncidentCount: 1, // Any high severity security incident
}

serve(async (req) => {
  // CORS handling
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  
  try {
    // Get Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    // Parse request path and method
    const url = new URL(req.url)
    const pathParts = url.pathname.split('/')
    const action = pathParts[pathParts.length - 1]
    
    switch (action) {
      case 'check-alerts':
        return await handleCheckAlerts(req, supabase)
      case 'sync-metrics':
        return await handleSyncMetrics(req, supabase)
      case 'log-event':
        return await handleLogEvent(req, supabase)
      default:
        return new Response(
          JSON.stringify({ error: 'Invalid action' }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        )
    }
  } catch (error) {
    console.error('Monitoring function error:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})

// Check for alerts based on system metrics and logs
async function handleCheckAlerts(req: Request, supabase: any) {
  try {
    // Get authorization token
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'Authorization header required' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    // Check if this is a scheduled call or manual
    const isScheduled = req.headers.get('X-Scheduled-Function') === 'true'
    
    // Collect alerts
    const alerts = []
    
    // Check for critical errors
    const { data: criticalErrors } = await supabase.rpc('check_critical_errors', { look_back_minutes: 5 })
    if (criticalErrors && criticalErrors.length >= ALERT_THRESHOLDS.criticalErrorCount) {
      alerts.push({
        type: 'critical_errors',
        message: `${criticalErrors.length} critical errors detected in the last 5 minutes`,
        severity: 'high',
        errors: criticalErrors
      })
    }
    
    // Check for security incidents
    const { data: securityIncidents } = await supabase.rpc('check_security_incidents', { 
      look_back_minutes: 5,
      min_severity: 'high'
    })
    if (securityIncidents && securityIncidents.length >= ALERT_THRESHOLDS.securityIncidentCount) {
      alerts.push({
        type: 'security_incidents',
        message: `${securityIncidents.length} security incidents detected in the last 5 minutes`,
        severity: 'high',
        incidents: securityIncidents
      })
    }
    
    // Check for performance issues
    const { data: performanceIssues } = await supabase.rpc('check_performance_issues', { 
      threshold_multiplier: 2.0,
      look_back_minutes: 30
    })
    if (performanceIssues && performanceIssues.length > 0) {
      alerts.push({
        type: 'performance_issues',
        message: `${performanceIssues.length} performance issues detected`,
        severity: 'medium',
        issues: performanceIssues
      })
    }
    
    // Check API error rates
    const { data: apiStats } = await supabase
      .from('api_performance_view')
      .select('*')
      .order('time_bucket', { ascending: false })
      .limit(1)
    
    if (apiStats && apiStats.length > 0) {
      const stats = apiStats[0]
      const totalRequests = stats.request_count
      const errorRequests = stats.client_error_count + stats.server_error_count
      const errorRate = totalRequests > 0 ? errorRequests / totalRequests : 0
      
      if (errorRate >= ALERT_THRESHOLDS.apiErrorRate) {
        alerts.push({
          type: 'api_error_rate',
          message: `API error rate of ${(errorRate * 100).toFixed(2)}% exceeds threshold of ${ALERT_THRESHOLDS.apiErrorRate * 100}%`,
          severity: 'medium',
          stats: {
            totalRequests,
            errorRequests,
            errorRate
          }
        })
      }
    }
    
    // If alerts were found and this is a scheduled run, send notifications
    if (alerts.length > 0 && isScheduled) {
      await sendAlertNotifications(alerts, supabase)
    }
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        alerts,
        alertsFound: alerts.length > 0
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error checking alerts:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to check alerts' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
}

// Sync metrics with external monitoring services
async function handleSyncMetrics(req: Request, supabase: any) {
  try {
    // Get authorization token
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'Authorization header required' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    const { service } = await req.json() as { service: MonitoringService }
    
    if (!service) {
      return new Response(
        JSON.stringify({ success: false, error: 'Service parameter required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    // Get monitoring configuration
    const { data: config, error: configError } = await supabase
      .from('monitoring_config')
      .select('*')
      .eq('service_name', service)
      .eq('enabled', true)
      .single()
    
    if (configError || !config) {
      return new Response(
        JSON.stringify({ success: false, error: `Monitoring service ${service} not configured or disabled` }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    // Get metrics to sync
    const { data: metrics } = await supabase
      .from('performance_metrics')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)
    
    // Get system events to sync
    const { data: events } = await supabase
      .from('system_events')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
    
    // Create payload for external service
    const payload = {
      metrics: metrics || [],
      events: events || [],
      timestamp: new Date().toISOString(),
      environment: Deno.env.get('ENVIRONMENT') || 'production'
    }
    
    // Send to external monitoring service
    const syncResponse = await syncWithExternalService(service, config, payload)
    
    // Log the sync
    await supabase.rpc('log_system_event', {
      event_type: 'metrics_sync',
      message: `Metrics synced to ${service}`,
      severity: 'info',
      metadata: { syncedAt: new Date().toISOString(), itemCount: (metrics?.length || 0) + (events?.length || 0) }
    })
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        syncedMetricsCount: metrics?.length || 0,
        syncedEventsCount: events?.length || 0
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error syncing metrics:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to sync metrics' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
}

// Log an event from client-side
async function handleLogEvent(req: Request, supabase: any) {
  try {
    // Get authorization token
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'Authorization header required' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    const { event_type, message, severity = 'info', metadata } = await req.json() as { 
      event_type: string
      message: string
      severity?: string
      metadata?: Record<string, any>
    }
    
    if (!event_type || !message) {
      return new Response(
        JSON.stringify({ success: false, error: 'event_type and message are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    // Log the event
    const { data, error } = await supabase.rpc('log_system_event', {
      event_type,
      message,
      severity,
      metadata
    })
    
    if (error) {
      throw error
    }
    
    return new Response(
      JSON.stringify({ 
        success: true,
        event_id: data
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error logging event:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to log event' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
}

// Helper function to send alert notifications
async function sendAlertNotifications(alerts: any[], supabase: any) {
  try {
    // Log the alerts to the system events table
    for (const alert of alerts) {
      await supabase.rpc('log_system_event', {
        event_type: 'alert_triggered',
        message: alert.message,
        severity: alert.severity,
        metadata: alert
      })
    }
    
    // Get admin users to notify
    const { data: admins } = await supabase
      .from('user_roles')
      .select('user_id')
      .eq('role', 'admin')
    
    // If we have admin users and alerts, send notifications
    if (admins && admins.length > 0 && alerts.length > 0) {
      const highPriorityAlerts = alerts.filter(a => a.severity === 'high')
      
      // For high severity alerts, we would send notifications through configured channels
      // This is just a placeholder - in a real implementation, you'd integrate with email,
      // SMS, Slack, PagerDuty, etc.
      if (highPriorityAlerts.length > 0) {
        console.log('ALERT: High severity alerts detected:', highPriorityAlerts)
      }
    }
  } catch (error) {
    console.error('Error sending alert notifications:', error)
  }
}

// Helper function to sync with external monitoring services
async function syncWithExternalService(service: MonitoringService, config: any, payload: any) {
  try {
    // Format the payload based on the service
    let formattedPayload
    let apiKey = config.api_key
    let endpoint = config.endpoint_url
    
    switch (service) {
      case 'datadog':
        formattedPayload = formatForDatadog(payload)
        break
      case 'newrelic':
        formattedPayload = formatForNewRelic(payload)
        break
      case 'sentry':
        formattedPayload = formatForSentry(payload)
        break
      default:
        formattedPayload = payload
    }
    
    // Send the data to the service
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(formattedPayload)
    })
    
    return await response.json()
  } catch (error) {
    console.error(`Error syncing with ${service}:`, error)
    throw error
  }
}

// Helper functions to format metrics for different monitoring services
function formatForDatadog(payload: any) {
  // Transform for Datadog API format
  const series = payload.metrics.map((metric: any) => ({
    metric: `phoenix.${metric.metric_name.replace(/\s+/g, '_').toLowerCase()}`,
    points: [[Math.floor(new Date(metric.created_at).getTime() / 1000), metric.metric_value]],
    type: 'gauge',
    tags: [`component:${metric.component}`]
  }))
  
  return { series }
}

function formatForNewRelic(payload: any) {
  // Transform for New Relic API format
  return {
    events: [
      ...payload.metrics.map((metric: any) => ({
        eventType: 'PhoenixMetric',
        timestamp: new Date(metric.created_at).getTime(),
        metricName: metric.metric_name,
        metricValue: metric.metric_value,
        metricUnit: metric.metric_unit,
        component: metric.component
      })),
      ...payload.events.map((event: any) => ({
        eventType: 'PhoenixEvent',
        timestamp: new Date(event.created_at).getTime(),
        eventName: event.event_type,
        message: event.message,
        severity: event.severity
      }))
    ]
  }
}

function formatForSentry(payload: any) {
  // Transform for Sentry API format
  // Focus on error events for Sentry
  const errorEvents = payload.events
    .filter((event: any) => ['error', 'critical'].includes(event.severity))
    .map((event: any) => ({
      message: event.message,
      level: event.severity === 'critical' ? 'fatal' : 'error',
      tags: {
        eventType: event.event_type
      },
      extra: event.metadata,
      timestamp: new Date(event.created_at).getTime() / 1000
    }))
  
  return { events: errorEvents }
}
