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

interface StripeEvent {
  id: string
  type: string
  data: {
    object: any
  }
}

function verifyStripeSignature(payload: string, signature: string, secret: string): boolean {
  try {
    const [timestamp, sig] = signature.split(',')
    const signedPayload = timestamp + ',' + sig
    
    // Create HMAC using Deno's crypto
    const encoder = new TextEncoder()
    const key = encoder.encode(secret)
    const data = encoder.encode(payload)
    
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      key,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    
    const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, data)
    const expectedSignature = 'v0=' + Array.from(new Uint8Array(signatureBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
    
    return signedPayload === expectedSignature
  } catch (error) {
    console.error('Error verifying Stripe signature:', error)
    return false
  }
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

    // Get Stripe signature for verification
    const signature = req.headers.get('stripe-signature')
    const body = await req.text()
    
    // Verify Stripe signature
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
    if (!webhookSecret) {
      throw new Error('STRIPE_WEBHOOK_SECRET not configured')
    }
    
    if (!signature || !(await verifyStripeSignature(body, signature, webhookSecret))) {
      console.error('Invalid Stripe signature')
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid signature' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }
    
    // Parse the event
    const event: StripeEvent = JSON.parse(body)
    
    console.log('Processing Stripe event:', event.type)

    // Handle different event types
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(supabase, event.data.object)
        break
        
      case 'customer.subscription.deleted':
        await handleSubscriptionCancellation(supabase, event.data.object)
        break
        
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(supabase, event.data.object)
        break
        
      case 'invoice.payment_failed':
        await handlePaymentFailed(supabase, event.data.object)
        break
        
      case 'customer.created':
        await handleCustomerCreated(supabase, event.data.object)
        break
        
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(supabase, event.data.object)
        break
        
      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(supabase, event.data.object)
        break
        
      default:
        console.log('Unhandled event type:', event.type)
    }

    // Log audit event
    await supabase
      .from('audit_logs')
      .insert({
        user_id: null, // System action
        action: 'stripe_webhook_processed',
        resource_type: 'stripe_subscriptions',
        metadata: {
          event_id: event.id,
          event_type: event.type,
          processed_at: new Date().toISOString()
        }
      })

    return new Response(
      JSON.stringify({ success: true, message: 'Webhook processed successfully' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Stripe webhook function error:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})

async function handleSubscriptionUpdate(supabase: any, subscription: any) {
  try {
    const customerId = subscription.customer
    const subscriptionId = subscription.id
    const status = subscription.status === 'active' ? 'premium' : 'free'
    
    // Find user by Stripe customer ID
    const { data: user, error: userError } = await supabase
      .from('stripe_subscriptions')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (userError || !user) {
      console.error('User not found for customer:', customerId)
      return
    }

    // Update user subscription status
    const { error: updateError } = await supabase
      .from('users')
      .update({ 
        subscription_status: status,
        is_paid: status === 'premium'
      })
      .eq('id', user.user_id)

    if (updateError) {
      console.error('Error updating user subscription status:', updateError)
      return
    }

    // Update or create subscription record
    const { error: upsertError } = await supabase
      .from('stripe_subscriptions')
      .upsert({
        user_id: user.user_id,
        stripe_customer_id: customerId,
        stripe_subscription_id: subscriptionId,
        status: status,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString()
      })

    if (upsertError) {
      console.error('Error upserting subscription record:', upsertError)
      return
    }

    // Update leaderboard points
    await updateLeaderboardPoints(supabase, user.user_id)

    console.log('Subscription updated for user:', user.user_id, 'Status:', status)
  } catch (error) {
    console.error('Error handling subscription update:', error)
  }
}

async function handleSubscriptionCancellation(supabase: any, subscription: any) {
  try {
    const customerId = subscription.customer
    
    // Find user by Stripe customer ID
    const { data: user, error: userError } = await supabase
      .from('stripe_subscriptions')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (userError || !user) {
      console.error('User not found for customer:', customerId)
      return
    }

    // Update user subscription status
    await supabase
      .from('users')
      .update({ 
        subscription_status: 'cancelled',
        is_paid: false
      })
      .eq('id', user.user_id)

    // Update subscription record
    const { error: updateError } = await supabase
      .from('stripe_subscriptions')
      .update({
        status: 'cancelled'
      })
      .eq('user_id', user.user_id)

    if (updateError) {
      console.error('Error updating subscription record:', updateError)
      return
    }

    // Update leaderboard points
    await updateLeaderboardPoints(supabase, user.user_id)

    console.log('Subscription cancelled for user:', user.user_id)
  } catch (error) {
    console.error('Error handling subscription cancellation:', error)
  }
}

async function handlePaymentSucceeded(supabase: any, invoice: any) {
  try {
    const customerId = invoice.customer
    const amount = invoice.amount_paid
    
    // Find user by Stripe customer ID
    const { data: user, error: userError } = await supabase
      .from('stripe_subscriptions')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (userError || !user) {
      console.error('User not found for customer:', customerId)
      return
    }

    // Calculate points based on payment amount (1 point per dollar)
    const pointsToAward = Math.floor(amount / 100) // Convert cents to dollars

    // Award points for successful payment
    const { error: pointsError } = await supabase
      .from('users')
      .update({ points: supabase.sql`points + ${pointsToAward}` })
      .eq('id', user.user_id)

    if (pointsError) {
      console.error('Error awarding points:', pointsError)
      return
    }

    // Award payment badge (only if this is their first payment)
    const { data: existingBadge } = await supabase
      .from('rewards')
      .select('id')
      .eq('user_id', user.user_id)
      .eq('badge_name', 'Payment Success')
      .single()

    if (!existingBadge) {
      await supabase
        .from('rewards')
        .insert({
          user_id: user.user_id,
          badge_type: 'achievement',
          badge_name: 'Payment Success',
          badge_description: 'Successfully completed a payment',
          points_awarded: pointsToAward
        })
    }

    // Update leaderboard
    await updateLeaderboardPoints(supabase, user.user_id)

    console.log('Payment succeeded for user:', user.user_id, 'Amount:', amount, 'Points awarded:', pointsToAward)
  } catch (error) {
    console.error('Error handling payment success:', error)
  }
}

async function handlePaymentFailed(supabase: any, invoice: any) {
  try {
    const customerId = invoice.customer
    
    // Find user by Stripe customer ID
    const { data: user, error: userError } = await supabase
      .from('stripe_subscriptions')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (userError || !user) {
      console.error('User not found for customer:', customerId)
      return
    }

    // Update user subscription status to free
    await supabase
      .from('users')
      .update({ 
        subscription_status: 'free',
        is_paid: false
      })
      .eq('id', user.user_id)

    console.log('Payment failed for user:', user.user_id)
  } catch (error) {
    console.error('Error handling payment failure:', error)
  }
}

async function handleCustomerCreated(supabase: any, customer: any) {
  try {
    console.log('Customer created:', customer.id)
    // This event is mainly for logging - the actual user-subscription link happens when they make a payment
  } catch (error) {
    console.error('Error handling customer creation:', error)
  }
}

async function handlePaymentIntentSucceeded(supabase: any, paymentIntent: any) {
  try {
    const customerId = paymentIntent.customer
    const amount = paymentIntent.amount
    
    // Find user by Stripe customer ID
    const { data: user, error: userError } = await supabase
      .from('stripe_subscriptions')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (userError || !user) {
      console.error('User not found for customer:', customerId)
      return
    }

    // Calculate points based on payment amount (1 point per dollar)
    const pointsToAward = Math.floor(amount / 100)

    // Award points for successful payment
    const { error: pointsError } = await supabase
      .from('users')
      .update({ points: supabase.sql`points + ${pointsToAward}` })
      .eq('id', user.user_id)

    if (pointsError) {
      console.error('Error awarding points:', pointsError)
      return
    }

    // Update leaderboard
    await updateLeaderboardPoints(supabase, user.user_id)

    console.log('Payment intent succeeded for user:', user.user_id, 'Amount:', amount, 'Points awarded:', pointsToAward)
  } catch (error) {
    console.error('Error handling payment intent success:', error)
  }
}

async function handlePaymentIntentFailed(supabase: any, paymentIntent: any) {
  try {
    const customerId = paymentIntent.customer
    
    // Find user by Stripe customer ID
    const { data: user, error: userError } = await supabase
      .from('stripe_subscriptions')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (userError || !user) {
      console.error('User not found for customer:', customerId)
      return
    }

    console.log('Payment intent failed for user:', user.user_id)
  } catch (error) {
    console.error('Error handling payment intent failure:', error)
  }
}

async function updateLeaderboardPoints(supabase: any, userId: string) {
  try {
    // Get current user points
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('points')
      .eq('id', userId)
      .single()

    if (userError || !user) {
      console.error('Error getting user points:', userError)
      return
    }

    // Update leaderboard entry
    const { error: leaderboardError } = await supabase
      .from('leaderboards')
      .upsert({
        user_id: userId,
        points: user.points
      })

    if (leaderboardError) {
      console.error('Error updating leaderboard:', leaderboardError)
      return
    }

    // Update ranks
    await supabase.rpc('update_leaderboard_ranks')

    console.log('Leaderboard updated for user:', userId, 'Points:', user.points)
  } catch (error) {
    console.error('Error updating leaderboard points:', error)
  }
}
