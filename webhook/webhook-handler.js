// Simple webhook handler for Teller webhooks
// Deploy this to Vercel, Netlify, or any serverless platform

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Teller-Signature');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify Teller signature
    const signature = req.headers['teller-signature'];
    if (!signature) {
      console.error('Missing Teller-Signature header');
      return res.status(401).json({ error: 'Missing signature' });
    }

    // Parse signature
    const signatureData = parseTellerSignature(signature);
    if (!signatureData) {
      console.error('Invalid signature format');
      return res.status(401).json({ error: 'Invalid signature format' });
    }

    // Verify timestamp (prevent replay attacks)
    const timestamp = parseInt(signatureData.timestamp);
    const now = Math.floor(Date.now() / 1000);
    if (now - timestamp > 180) { // 3 minutes
      console.error('Webhook timestamp too old');
      return res.status(401).json({ error: 'Timestamp too old' });
    }

    // Get webhook body
    const body = JSON.stringify(req.body);
    
    // Verify signature
    const signingSecret = process.env.TELLER_WEBHOOK_SECRET;
    if (!signingSecret) {
      console.error('Missing TELLER_WEBHOOK_SECRET');
      return res.status(500).json({ error: 'Webhook secret not configured' });
    }

    const isValidSignature = await verifyTellerSignature(
      signatureData.timestamp,
      body,
      signingSecret,
      signatureData.signatures
    );

    if (!isValidSignature) {
      console.error('Invalid webhook signature');
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // Parse webhook payload
    const webhookData = req.body;
    console.log('Received Teller webhook:', webhookData.type, webhookData.id);

    // Process webhook based on type
    switch (webhookData.type) {
      case 'enrollment.disconnected':
        await handleEnrollmentDisconnected(webhookData);
        break;
      case 'transactions.processed':
        await handleTransactionsProcessed(webhookData);
        break;
      case 'account.number_verification.processed':
        await handleAccountVerificationProcessed(webhookData);
        break;
      case 'webhook.test':
        console.log('Webhook test received successfully');
        break;
      default:
        console.warn('Unknown webhook type:', webhookData.type);
    }

    return res.status(200).json({ success: true });

  } catch (error) {
    console.error('Webhook processing error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

function parseTellerSignature(signatureHeader) {
  try {
    const parts = signatureHeader.split(',');
    const timestamp = parts.find(p => p.startsWith('t='))?.split('=')[1];
    const signatures = parts.filter(p => p.startsWith('v1=')).map(p => p.split('=')[1]);
    
    if (!timestamp || signatures.length === 0) {
      return null;
    }
    
    return { timestamp, signatures };
  } catch (error) {
    console.error('Error parsing signature:', error);
    return null;
  }
}

async function verifyTellerSignature(timestamp, body, secret, expectedSignatures) {
  try {
    const signedMessage = `${timestamp}.${body}`;
    const encoder = new TextEncoder();
    const key = encoder.encode(secret);
    const message = encoder.encode(signedMessage);
    
    // Calculate HMAC-SHA256
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      key,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    
    const signature = await crypto.subtle.sign('HMAC', cryptoKey, message);
    const signatureHex = Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    
    return expectedSignatures.includes(signatureHex);
  } catch (error) {
    console.error('Error verifying signature:', error);
    return false;
  }
}

async function handleEnrollmentDisconnected(webhookData) {
  const { enrollment_id, reason } = webhookData.payload;
  
  if (!enrollment_id) {
    console.error('Missing enrollment_id in disconnected webhook');
    return;
  }

  try {
    // Call your Supabase API to update the database
    const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/connected_accounts`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY
      },
      body: JSON.stringify({
        status: 'disconnected',
        disconnected_reason: reason,
        disconnected_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
    });

    if (!response.ok) {
      console.error('Error updating connected account:', await response.text());
      return;
    }

    console.log(`Enrollment ${enrollment_id} disconnected: ${reason}`);
  } catch (error) {
    console.error('Error handling enrollment disconnection:', error);
  }
}

async function handleTransactionsProcessed(webhookData) {
  const { transactions } = webhookData.payload;
  
  if (!transactions || transactions.length === 0) {
    return;
  }

  try {
    // Update transactions with new categorization data
    for (const transaction of transactions) {
      const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/transactions`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY
        },
        body: JSON.stringify({
          category: transaction.category,
          subcategory: transaction.subcategory,
          merchant_name: transaction.merchant_name,
          updated_at: new Date().toISOString()
        })
      });

      if (!response.ok) {
        console.error('Error updating transaction:', await response.text());
      }
    }

    console.log(`Processed ${transactions.length} transactions`);
  } catch (error) {
    console.error('Error handling transactions processed:', error);
  }
}

async function handleAccountVerificationProcessed(webhookData) {
  const { account_id, status } = webhookData.payload;
  
  if (!account_id) {
    console.error('Missing account_id in verification webhook');
    return;
  }

  try {
    // Update account verification status
    const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/connected_accounts`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY
      },
      body: JSON.stringify({
        verification_status: status,
        verified_at: status === 'completed' ? new Date().toISOString() : null,
        updated_at: new Date().toISOString()
      })
    });

    if (!response.ok) {
      console.error('Error updating account verification:', await response.text());
      return;
    }

    console.log(`Account ${account_id} verification status: ${status}`);
  } catch (error) {
    console.error('Error handling account verification:', error);
  }
}
