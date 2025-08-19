// Teller Signature Verification Utility
// This utility verifies enrollment signatures to prevent token reuse attacks

// Teller public key for signature verification
const TELLER_PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBCgKCAQEAqrxhnSFSHxyqYc1t9pSoJp2UzV5jJvh6l1niATvs1MJn9pgCDN/rcWFy9M28+3t57uuzz/LObQJuYTwtBI2sXwQPuN1A2Pa+leC/TSeE151u8s5eUvKCQFLL+eS5mLXB5v/Qgn1KxBpYZY5PYW6+jLm7YU0gOZjITRpazpoPTIYtLSi6FafPOupsnsu6jV+waND5nPczaR5537d5Hp0TZTmXS1ChdcSsm6WnpyZwxLq1kXafi4q267N1csmXhnPO88KGIjlYft+JwYaQY9IvLEQj1GbSiXiGILLX+N/aF427Y70gsSm0nrrXFyjUNs5Q8VkF9Dp68a6F7cRbJ2wc3QIDAQAB
-----END PUBLIC KEY-----`;

interface EnrollmentData {
  nonce?: string;
  accessToken: string;
  user: { id: string };
  enrollment: { id: string };
  signatures?: string[];
}

/**
 * Convert PEM public key to CryptoKey for Web Crypto API
 * @param pemKey The PEM-formatted public key
 * @returns Promise<CryptoKey>
 */
async function importPublicKey(pemKey: string): Promise<CryptoKey> {
  try {
    // Remove PEM headers and convert to base64
    const base64Key = pemKey
      .replace(/-----BEGIN PUBLIC KEY-----/, '')
      .replace(/-----END PUBLIC KEY-----/, '')
      .replace(/\s/g, '');

    // Convert base64 to ArrayBuffer
    const binaryKey = Uint8Array.from(atob(base64Key), c => c.charCodeAt(0));

    // Import the key
    return await crypto.subtle.importKey(
      'spki',
      binaryKey,
      {
        name: 'RSASSA-PKCS1-v1_5',
        hash: 'SHA-256',
      },
      false,
      ['verify']
    );
  } catch (error) {
    console.error('Error importing public key:', error);
    throw new Error('Failed to import public key');
  }
}

/**
 * Verify a Teller enrollment signature
 * @param enrollment The enrollment data from Teller Connect
 * @param environment The Teller environment (sandbox/development/production)
 * @returns Promise<boolean> True if signature is valid
 */
export async function verifyTellerSignature(
  enrollment: EnrollmentData,
  environment: string = 'sandbox'
): Promise<boolean> {
  try {
    // If no signatures provided, skip verification (for development/sandbox)
    if (!enrollment.signatures || enrollment.signatures.length === 0) {
      console.warn('No signatures provided, skipping verification');
      return true;
    }

    // Create the message to verify
    // Format: nonce.accessToken.userId.enrollmentId.environment
    const message = [
      enrollment.nonce || '',
      enrollment.accessToken,
      enrollment.user.id,
      enrollment.enrollment.id,
      environment
    ].join('.');

    // Convert message to ArrayBuffer
    const messageBuffer = new TextEncoder().encode(message);

    // Import the public key
    const publicKey = await importPublicKey(TELLER_PUBLIC_KEY);

    // Try to verify each signature
    for (const signature of enrollment.signatures) {
      try {
        // Decode base64 signature
        const signatureBuffer = Uint8Array.from(atob(signature), c => c.charCodeAt(0));

        // Verify the signature
        const isValid = await crypto.subtle.verify(
          'RSASSA-PKCS1-v1_5',
          publicKey,
          signatureBuffer,
          messageBuffer
        );

        if (isValid) {
          console.log('Enrollment signature verified successfully');
          return true;
        }
      } catch (error) {
        console.warn('Failed to verify signature:', error);
        continue; // Try the next signature
      }
    }

    console.error('All signature verification attempts failed');
    return false;
  } catch (error) {
    console.error('Error during signature verification:', error);
    return false;
  }
}

/**
 * Verify enrollment signature with fallback for development
 * @param enrollment The enrollment data
 * @param environment The Teller environment
 * @returns Promise<boolean>
 */
export async function verifyEnrollmentSignature(
  enrollment: EnrollmentData,
  environment: string = 'sandbox'
): Promise<boolean> {
  try {
    // In development/sandbox, be more lenient
    if (environment === 'sandbox' || environment === 'development') {
      if (!enrollment.signatures || enrollment.signatures.length === 0) {
        console.log('Development mode: Skipping signature verification');
        return true;
      }
    }

    // Attempt to verify the signature
    const isValid = await verifyTellerSignature(enrollment, environment);
    
    if (!isValid && (environment === 'sandbox' || environment === 'development')) {
      console.warn('Development mode: Signature verification failed, but allowing enrollment');
      return true;
    }

    return isValid;
  } catch (error) {
    console.error('Signature verification error:', error);
    
    // In development, allow the enrollment even if verification fails
    if (environment === 'sandbox' || environment === 'development') {
      console.warn('Development mode: Allowing enrollment despite verification error');
      return true;
    }
    
    return false;
  }
}

/**
 * Log enrollment verification details for debugging
 * @param enrollment The enrollment data
 * @param environment The Teller environment
 */
export function logEnrollmentDetails(enrollment: EnrollmentData, environment: string): void {
  console.log('Enrollment Verification Details:', {
    hasSignatures: !!enrollment.signatures,
    signatureCount: enrollment.signatures?.length || 0,
    enrollmentId: enrollment.enrollment.id,
    userId: enrollment.user.id,
    environment,
    nonce: enrollment.nonce ? 'Present' : 'Missing'
  });
}
