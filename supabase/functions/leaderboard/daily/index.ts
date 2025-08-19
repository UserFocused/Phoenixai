import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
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

serve(async (req) => {
  // CORS handling
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  
  try {
    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Update leaderboard ranks first
    const { error: rankUpdateError } = await supabase.rpc('update_leaderboard_ranks')
    
    if (rankUpdateError) {
      console.error('Failed to update leaderboard ranks:', rankUpdateError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to update leaderboard ranks' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Create daily snapshot
    const { error: snapshotError } = await supabase.rpc('create_daily_leaderboard_snapshot')
    
    if (snapshotError) {
      console.error('Failed to create daily snapshot:', snapshotError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to create daily snapshot' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Get current leaderboard data
    const { data: leaderboardData, error: leaderboardError } = await supabase
      .from('leaderboards')
      .select(`
        points,
        rank,
        users (
          id,
          email,
          name,
          referral_code
        )
      `)
      .order('rank', { ascending: true })
      .limit(100)

    if (leaderboardError) {
      console.error('Failed to fetch leaderboard data:', leaderboardError)
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to fetch leaderboard data' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Log audit event
    await supabase
      .from('audit_logs')
      .insert({
        user_id: null, // System action
        action: 'leaderboard_daily_refresh',
        resource_type: 'leaderboards',
        metadata: {
          snapshot_date: new Date().toISOString().split('T')[0],
          total_users: leaderboardData.length
        }
      })

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Daily leaderboard refreshed successfully',
        data: {
          snapshot_date: new Date().toISOString().split('T')[0],
          total_users: leaderboardData.length,
          leaderboard: leaderboardData
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Daily leaderboard function error:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
