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

interface ReferralClaimRequest {
  referralCode: string
}

serve(async (req) => {
  // CORS handling
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  
  try {
    // Get authorization header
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

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Verify user
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid token' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Parse request body
    const { referralCode }: ReferralClaimRequest = await req.json()
    
    if (!referralCode) {
      return new Response(
        JSON.stringify({ success: false, error: 'Referral code is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Get current user data
    const { data: currentUser, error: currentUserError } = await supabase
      .from('users')
      .select('id, email, referred_by, points')
      .eq('id', user.id)
      .single()

    if (currentUserError) {
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to fetch user data' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Check if user already has a referrer
    if (currentUser.referred_by) {
      return new Response(
        JSON.stringify({ success: false, error: 'User already has a referrer' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Find referrer by referral code
    const { data: referrer, error: referrerError } = await supabase
      .from('users')
      .select('id, email, points')
      .eq('referral_code', referralCode)
      .single()

    if (referrerError || !referrer) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid referral code' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Prevent self-referral
    if (referrer.id === currentUser.id) {
      return new Response(
        JSON.stringify({ success: false, error: 'Cannot refer yourself' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Check if referral already exists
    const { data: existingReferral, error: existingReferralError } = await supabase
      .from('referrals')
      .select('id')
      .eq('referrer_id', referrer.id)
      .eq('referred_id', currentUser.id)
      .single()

    if (!existingReferralError && existingReferral) {
      return new Response(
        JSON.stringify({ success: false, error: 'Referral already exists' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Award points (50 points for referrer, 25 points for referred user)
    const referrerPoints = 50
    const referredPoints = 25

    // Update referrer's points
    const { error: referrerUpdateError } = await supabase
      .from('users')
      .update({ points: supabase.sql`points + ${referrerPoints}` })
      .eq('id', referrer.id)

    if (referrerUpdateError) {
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to update referrer points' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Update referred user's points and set referrer
    const { error: referredUpdateError } = await supabase
      .from('users')
      .update({ 
        points: supabase.sql`points + ${referredPoints}`,
        referred_by: referrer.id
      })
      .eq('id', currentUser.id)

    if (referredUpdateError) {
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to update user points' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Create referral record
    const { error: referralCreateError } = await supabase
      .from('referrals')
      .insert({
        referrer_id: referrer.id,
        referred_id: currentUser.id,
        status: 'completed',
        points_awarded: referrerPoints
      })

    if (referralCreateError) {
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to create referral record' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Award badges
    const { error: referrerBadgeError } = await supabase
      .from('rewards')
      .insert({
        user_id: referrer.id,
        badge_type: 'referral',
        badge_name: 'First Referral',
        badge_description: 'Successfully referred your first user',
        points_awarded: 0 // Points already awarded above
      })

    const { error: referredBadgeError } = await supabase
      .from('rewards')
      .insert({
        user_id: currentUser.id,
        badge_type: 'referral',
        badge_name: 'Referred User',
        badge_description: 'Joined through a referral',
        points_awarded: 0 // Points already awarded above
      })

    // Update leaderboard ranks
    await supabase.rpc('update_leaderboard_ranks')

    // Log audit events
    await supabase
      .from('audit_logs')
      .insert([
        {
          user_id: referrer.id,
          action: 'referral_completed',
          resource_type: 'referrals',
          metadata: {
            referred_user_id: currentUser.id,
            referred_user_email: currentUser.email,
            points_awarded: referrerPoints
          }
        },
        {
          user_id: currentUser.id,
          action: 'referral_claimed',
          resource_type: 'referrals',
          metadata: {
            referrer_id: referrer.id,
            referrer_email: referrer.email,
            points_awarded: referredPoints
          }
        }
      ])

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Referral claimed successfully!',
        points_awarded: referredPoints,
        referrer: {
          id: referrer.id,
          email: referrer.email
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Referral claim function error:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
