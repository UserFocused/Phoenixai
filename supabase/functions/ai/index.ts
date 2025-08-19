import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { crypto } from 'https://deno.land/std@0.177.0/crypto/mod.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface AIRequest {
  prompt: string
  maxTokens?: number
  temperature?: number
  model?: string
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
    const { prompt, maxTokens = 1000, temperature = 0.7, model = 'gpt-4-turbo' }: AIRequest = await req.json()
    
    if (!prompt) {
      return new Response(
        JSON.stringify({ success: false, error: 'Prompt is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Check user quota
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('daily_ai_quota_used, last_ai_reset_date, subscription_status')
      .eq('id', user.id)
      .single()

    if (userError) {
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to fetch user data' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Reset quota if it's a new day
    const today = new Date().toISOString().split('T')[0]
    if (userData.last_ai_reset_date !== today) {
      await supabase
        .from('users')
        .update({ 
          daily_ai_quota_used: 0, 
          last_ai_reset_date: today 
        })
        .eq('id', user.id)
      
      userData.daily_ai_quota_used = 0
    }

    // Check quota limits
    const dailyLimit = userData.subscription_status === 'premium' ? 10 : 3
    if (userData.daily_ai_quota_used >= dailyLimit) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Daily quota exceeded',
          quota: {
            used: userData.daily_ai_quota_used,
            limit: dailyLimit,
            remaining: 0
          }
        }),
        { 
          status: 429, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Generate prompt hash for caching
    const encoder = new TextEncoder();
    const data = encoder.encode(prompt);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const promptHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    // Check cache first
    const { data: cacheData, error: cacheError } = await supabase
      .from('ai_prompt_cache')
      .select('response')
      .eq('prompt_hash', promptHash)
      .single()

    if (!cacheError && cacheData) {
      // Update hit count
      await supabase
        .from('ai_prompt_cache')
        .update({ hits: supabase.sql`hits + 1` })
        .eq('prompt_hash', promptHash)

      // Log interaction
      await supabase
        .from('ai_interactions')
        .insert({
          user_id: user.id,
          prompt,
          response: cacheData.response,
          prompt_hash: promptHash,
          tokens_used: 0, // Cached response
          model_used: model,
          status: 'completed'
        })

      // Update quota
      await supabase
        .from('users')
        .update({ daily_ai_quota_used: supabase.sql`daily_ai_quota_used + 1` })
        .eq('id', user.id)

      // Log audit
      await supabase
        .from('audit_logs')
        .insert({
          user_id: user.id,
          action: 'ai_interaction_cached',
          resource_type: 'ai_interactions',
          metadata: {
            prompt_hash: promptHash,
            model: model,
            cached: true
          }
        })

      return new Response(
        JSON.stringify({ 
          success: true, 
          response: cacheData.response,
          cached: true,
          quota: {
            used: userData.daily_ai_quota_used + 1,
            limit: dailyLimit,
            remaining: dailyLimit - (userData.daily_ai_quota_used + 1)
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Call OpenAI API
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiApiKey) {
      return new Response(
        JSON.stringify({ success: false, error: 'OpenAI API key not configured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful financial advisor assistant. Provide clear, actionable advice while being mindful of financial regulations and best practices.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: maxTokens,
        temperature,
      }),
    })

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json()
      return new Response(
        JSON.stringify({ success: false, error: `OpenAI API error: ${errorData.error?.message || 'Unknown error'}` }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    const openaiData = await openaiResponse.json()
    const aiResponse = openaiData.choices[0]?.message?.content || 'No response generated'
    const tokensUsed = openaiData.usage?.total_tokens || 0

    // Store in cache
    await supabase
      .from('ai_prompt_cache')
      .upsert({
        prompt_hash: promptHash,
        response: aiResponse,
        hits: 1
      })

    // Log interaction
    await supabase
      .from('ai_interactions')
      .insert({
        user_id: user.id,
        prompt,
        response: aiResponse,
        prompt_hash: promptHash,
        tokens_used: tokensUsed,
        model_used: model,
        status: 'completed'
      })

    // Update quota
    await supabase
      .from('users')
      .update({ daily_ai_quota_used: supabase.sql`daily_ai_quota_used + 1` })
      .eq('id', user.id)

    // Log audit
    await supabase
      .from('audit_logs')
      .insert({
        user_id: user.id,
        action: 'ai_interaction',
        resource_type: 'ai_interactions',
        metadata: {
          prompt_hash: promptHash,
          model: model,
          tokens_used: tokensUsed,
          cached: false
        }
      })

    return new Response(
      JSON.stringify({ 
        success: true, 
        response: aiResponse,
        cached: false,
        tokens_used: tokensUsed,
        quota: {
          used: userData.daily_ai_quota_used + 1,
          limit: dailyLimit,
          remaining: dailyLimit - (userData.daily_ai_quota_used + 1)
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('AI function error:', error)
    return new Response(
      JSON.stringify({ success: false, error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
