import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, teller-signature',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // For GET requests (direct browser access), return success
  if (req.method === 'GET') {
    return new Response(JSON.stringify({ 
      message: 'Teller webhook endpoint is active',
      status: 'ready'
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }

  // For POST requests, check if it's a webhook (has Teller-Signature header)
  const tellerSignature = req.headers.get('Teller-Signature')
  
  // If no Teller signature, this might be a test or invalid request
  if (!tellerSignature) {
    // Return a more helpful error for debugging
    return new Response(JSON.stringify({ 
      error: 'Missing Teller-Signature header',
      message: 'This endpoint expects Teller webhook requests with proper signature headers',
      status: 'webhook_required'
    }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }

  try {
    // Get webhook body
    const body = await req.text()
    
    // Check if it's a test webhook (no signature verification needed)
    let webhookData
    try {
      webhookData = JSON.parse(body)
    } catch (e) {
      return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // For test webhooks, return success immediately
    if (webhookData.type === 'webhook.test') {
      console.log('Test webhook received successfully')
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Test webhook received',
        type: 'test'
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Parse signature header
    const signatureData = parseTellerSignature(tellerSignature)
    if (!signatureData) {
      console.error('Invalid signature format')
      return new Response(JSON.stringify({ error: 'Invalid signature format' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Verify timestamp (prevent replay attacks)
    const timestamp = parseInt(signatureData.timestamp)
    const now = Math.floor(Date.now() / 1000)
    if (now - timestamp > 180) { // 3 minutes
      console.error('Webhook timestamp too old')
      return new Response(JSON.stringify({ error: 'Timestamp too old' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Verify signature
    const signingSecret = Deno.env.get('TELLER_WEBHOOK_SECRET')
    if (!signingSecret) {
      console.error('Missing TELLER_WEBHOOK_SECRET')
      return new Response(JSON.stringify({ error: 'Webhook secret not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const isValidSignature = await verifyTellerSignature(
      signatureData.timestamp,
      body,
      signingSecret,
      signatureData.signatures
    )

    if (!isValidSignature) {
      console.error('Invalid webhook signature')
      return new Response(JSON.stringify({ error: 'Invalid signature' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    console.log('Received Teller webhook:', webhookData.type, webhookData.id)

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Process webhook based on type
    switch (webhookData.type) {
      case 'enrollment.disconnected':
        await handleEnrollmentDisconnected(supabase, webhookData)
        break
      case 'transactions.processed':
        await handleTransactionsProcessed(supabase, webhookData)
        break
      case 'account.number_verification.processed':
        await handleAccountVerificationProcessed(supabase, webhookData)
        break
      default:
        console.warn('Unknown webhook type:', webhookData.type)
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Webhook processing error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})

function parseTellerSignature(signatureHeader: string) {
  try {
    const parts = signatureHeader.split(',')
    const timestamp = parts.find(p => p.startsWith('t='))?.split('=')[1]
    const signatures = parts.filter(p => p.startsWith('v1=')).map(p => p.split('=')[1])
    
    if (!timestamp || signatures.length === 0) {
      return null
    }
    
    return { timestamp, signatures }
  } catch (error) {
    console.error('Error parsing signature:', error)
    return null
  }
}

async function verifyTellerSignature(timestamp: string, body: string, secret: string, expectedSignatures: string[]): Promise<boolean> {
  try {
    const signedMessage = `${timestamp}.${body}`
    const encoder = new TextEncoder()
    const key = encoder.encode(secret)
    const message = encoder.encode(signedMessage)
    
    // Calculate HMAC-SHA256
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      key,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )
    
    const signature = await crypto.subtle.sign('HMAC', cryptoKey, message)
    const signatureHex = Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
    
    return expectedSignatures.includes(signatureHex)
  } catch (error) {
    console.error('Error verifying signature:', error)
    return false
  }
}

async function handleEnrollmentDisconnected(supabase: any, webhookData: any) {
  const { enrollment_id, reason } = webhookData.payload
  
  if (!enrollment_id) {
    console.error('Missing enrollment_id in disconnected webhook')
    return
  }

  try {
    // Update connected account status
    const { error } = await supabase
      .from('connected_accounts')
      .update({
        status: 'disconnected',
        disconnected_reason: reason,
        disconnected_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('teller_enrollment_id', enrollment_id)

    if (error) {
      console.error('Error updating connected account:', error)
      return
    }

    // Get user info for notification
    const { data: accountData } = await supabase
      .from('connected_accounts')
      .select('created_by, account_name')
      .eq('teller_enrollment_id', enrollment_id)
      .single()

    if (accountData) {
      // Create notification for user
      await supabase.from('notifications').insert({
        user_email: accountData.created_by,
        type: 'account_disconnected',
        title: 'Bank Account Disconnected',
        message: `Your ${accountData.account_name} account has been disconnected. Please reconnect it to continue using our services.`,
        data: {
          enrollment_id,
          reason,
          account_name: accountData.account_name
        },
        created_at: new Date().toISOString()
      })

      console.log(`Enrollment ${enrollment_id} disconnected: ${reason}`)
    }
  } catch (error) {
    console.error('Error handling enrollment disconnection:', error)
  }
}

async function handleTransactionsProcessed(supabase: any, webhookData: any) {
  const { transactions } = webhookData.payload
  
  if (!transactions || transactions.length === 0) {
    return
  }

  try {
    // Update transactions with new categorization data
    for (const transaction of transactions) {
      const { error } = await supabase
        .from('transactions')
        .update({
          category: transaction.category,
          subcategory: transaction.subcategory,
          merchant_name: transaction.merchant_name,
          updated_at: new Date().toISOString()
        })
        .eq('teller_transaction_id', transaction.id)

      if (error) {
        console.error('Error updating transaction:', error)
      }
    }

    console.log(`Processed ${transactions.length} transactions`)
  } catch (error) {
    console.error('Error handling transactions processed:', error)
  }
}

async function handleAccountVerificationProcessed(supabase: any, webhookData: any) {
  const { account_id, status } = webhookData.payload
  
  if (!account_id) {
    console.error('Missing account_id in verification webhook')
    return
  }

  try {
    // Update account verification status
    const { error } = await supabase
      .from('connected_accounts')
      .update({
        verification_status: status,
        verified_at: status === 'completed' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString()
      })
      .eq('teller_account_id', account_id)

    if (error) {
      console.error('Error updating account verification:', error)
      return
    }

    console.log(`Account ${account_id} verification status: ${status}`)
  } catch (error) {
    console.error('Error handling account verification:', error)
  }
}
