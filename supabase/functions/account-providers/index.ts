import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': Deno.env.get('NODE_ENV') === 'production' 
    ? Deno.env.get('FRONTEND_URL') || 'https://your-frontend-domain.vercel.app'
    : '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Max-Age': '86400',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
}

serve(async (req) => {
  // Handle OPTIONS request for CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  
  try {
    // Mock account providers data
    const mockProviders = {
      banking: [
        { id: 'chase', name: 'Chase Bank', type: 'checking' },
        { id: 'bofa', name: 'Bank of America', type: 'savings' },
        { id: 'wells_fargo', name: 'Wells Fargo', type: 'checking' }
      ],
      'credit cards': [
        { id: 'amex', name: 'American Express', type: 'credit' },
        { id: 'visa', name: 'Visa', type: 'credit' },
        { id: 'mastercard', name: 'Mastercard', type: 'credit' }
      ],
      utilities: [
        { id: 'electric', name: 'Electric Company', type: 'utility' },
        { id: 'water', name: 'Water Services', type: 'utility' },
        { id: 'internet', name: 'Internet Provider', type: 'utility' }
      ],
      'rent & property': [
        { id: 'rent', name: 'Rental Payment', type: 'housing' },
        { id: 'mortgage', name: 'Mortgage', type: 'housing' }
      ]
    }

    return new Response(
      JSON.stringify(mockProviders),
      { 
        status: 200, 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )
  }
})
