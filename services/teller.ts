// Teller API Integration for Phoenix Wealth Builder
// This service handles all interactions with the Teller API for bank account connections

import type { 
  TellerConnectConfig,
  Enrollment,
  Account,
  Transaction,
  Balance
} from '../types/teller';
import { verifyEnrollmentSignature, logEnrollmentDetails } from '../utils/teller-signature';

// Configuration
const TELLER_APP_ID = import.meta.env.VITE_TELLER_APP_ID || '';
const TELLER_ENV = import.meta.env.VITE_TELLER_ENV || 'sandbox';
const TELLER_API_URL = 'https://api.teller.io';



// Teller Connect configuration
export const getTellerConnectConfig = (onSuccess: (enrollment: Enrollment) => void): TellerConnectConfig => {
  return {
    applicationId: TELLER_APP_ID,
    environment: TELLER_ENV as 'sandbox' | 'development' | 'production',
    products: ['verify', 'balance', 'transactions', 'identity'],
    selectAccount: 'multiple',
    onSuccess: async (enrollment: Enrollment) => {
      console.log('Teller Connect success:', enrollment);
      
      // Log enrollment details for debugging
      logEnrollmentDetails(enrollment, TELLER_ENV);
      
      // Verify the enrollment signature for security
      const isValid = await verifyEnrollmentSignature(enrollment, TELLER_ENV);
      if (isValid) {
        onSuccess(enrollment);
      } else {
        console.error('Enrollment signature verification failed');
        throw new Error('Invalid enrollment signature');
      }
    },
    onExit: () => {
      console.log('User closed Teller Connect');
    },
    onFailure: (failure) => {
      console.error('Teller Connect failure:', failure);
    }
  };
};



/**
 * Initialize Teller Connect
 * @param config Configuration object for Teller Connect
 * @returns Teller Connect instance
 */
export const initializeTellerConnect = (config: TellerConnectConfig) => {
  // Load Teller Connect script if not already loaded
  if (!window.TellerConnect) {
    const script = document.createElement('script');
    script.src = 'https://cdn.teller.io/connect/connect.js';
    script.onload = () => {
      console.log('Teller Connect script loaded');
    };
    document.head.appendChild(script);
  }

  // Initialize Teller Connect
  return window.TellerConnect?.setup(config);
};

/**
 * Get accounts for an enrollment
 * @param accessToken The access token from enrollment
 * @returns Array of accounts
 */
export const getAccounts = async (accessToken: string): Promise<Account[]> => {
  try {
    const response = await fetch(`${TELLER_API_URL}/accounts`, {
      headers: {
        'Authorization': `Basic ${btoa(`${accessToken}:`)}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch accounts: ${response.statusText}`);
    }

    const accounts = await response.json();
    return accounts;
  } catch (error) {
    console.error('Error fetching accounts:', error);
    throw error;
  }
};

/**
 * Get account details
 * @param accessToken The access token from enrollment
 * @param accountId The account ID
 * @returns Account details
 */
export const getAccountDetails = async (accessToken: string, accountId: string): Promise<Account> => {
  try {
    const response = await fetch(`${TELLER_API_URL}/accounts/${accountId}`, {
      headers: {
        'Authorization': `Basic ${btoa(`${accessToken}:`)}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch account details: ${response.statusText}`);
    }

    const account = await response.json();
    return account;
  } catch (error) {
    console.error('Error fetching account details:', error);
    throw error;
  }
};

/**
 * Get account balances
 * @param accessToken The access token from enrollment
 * @param accountId The account ID
 * @returns Account balances
 */
export const getAccountBalances = async (accessToken: string, accountId: string): Promise<Balance[]> => {
  try {
    const response = await fetch(`${TELLER_API_URL}/accounts/${accountId}/balances`, {
      headers: {
        'Authorization': `Basic ${btoa(`${accessToken}:`)}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch account balances: ${response.statusText}`);
    }

    const balances = await response.json();
    return balances;
  } catch (error) {
    console.error('Error fetching account balances:', error);
    throw error;
  }
};

/**
 * Get transactions for an account
 * @param accessToken The access token from enrollment
 * @param accountId The account ID
 * @param startDate Start date for transactions (YYYY-MM-DD)
 * @param endDate End date for transactions (YYYY-MM-DD)
 * @returns Array of transactions
 */
export const getTransactions = async (
  accessToken: string,
  accountId: string,
  startDate: string,
  endDate: string
): Promise<Transaction[]> => {
  try {
    const response = await fetch(
      `${TELLER_API_URL}/accounts/${accountId}/transactions?from=${startDate}&to=${endDate}`,
      {
        headers: {
          'Authorization': `Basic ${btoa(`${accessToken}:`)}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch transactions: ${response.statusText}`);
    }

    const transactions = await response.json();
    return transactions;
  } catch (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }
};

/**
 * Get user identity information
 * @param accessToken The access token from enrollment
 * @returns User identity data
 */
export const getIdentity = async (accessToken: string): Promise<any> => {
  try {
    const response = await fetch(`${TELLER_API_URL}/identity`, {
      headers: {
        'Authorization': `Basic ${btoa(`${accessToken}:`)}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch identity: ${response.statusText}`);
    }

    const identity = await response.json();
    return identity;
  } catch (error) {
    console.error('Error fetching identity:', error);
    throw error;
  }
};

/**
 * Save the connection details to the database
 * @param userId The user ID
 * @param enrollment The enrollment data from Teller
 * @param accounts The accounts data
 * @returns Success status
 */
export const saveConnection = async (
  userId: string,
  enrollment: Enrollment,
  accounts: Account[]
): Promise<boolean> => {
  try {
    // In a real implementation, this would make a call to your backend API
    // to securely store the connection details
    const response = await fetch('/api/connections/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        enrollmentId: enrollment.enrollment.id,
        accessToken: enrollment.accessToken,
        institutionName: enrollment.enrollment.institution?.name,
        accounts
      }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to save connection');
    }
    
    return true;
  } catch (error) {
    console.error('Error saving connection:', error);
    throw error;
  }
};

export default {
  getTellerConnectConfig,
  initializeTellerConnect,
  getAccounts,
  getAccountDetails,
  getAccountBalances,
  getTransactions,
  getIdentity,
  saveConnection,
};
