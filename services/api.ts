// API Services for Phoenix Wealth Builder
// This file contains all API service functions for the application

import { createClient } from '@supabase/supabase-js';

// Get environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
// Extract project ID from supabase URL (needed for edge functions)
export const projectId = supabaseUrl.match(/https:\/\/(.*?)\.supabase/)?.[1];

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Get user profile data
 */
export const getUserProfile = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        id,
        name,
        email,
        referral_code,
        referred_by,
        is_paid,
        subscription_status,
        points,
        daily_ai_quota_used,
        last_ai_reset_date,
        created_at,
        updated_at
      `)
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};

/**
 * Get user's connected accounts
 */
export const getUserConnectedAccounts = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('connected_accounts')
      .select(`
        id,
        user_id,
        institution_id,
        institution_name,
        account_type,
        account_name,
        account_mask,
        balance_available,
        balance_current,
        created_at,
        updated_at
      `)
      .eq('user_id', userId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching connected accounts:', error);
    throw error;
  }
};

/**
 * Get user's financial goals
 */
export const getUserGoals = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('financial_goals')
      .select(`
        id,
        user_id,
        title,
        target_amount,
        current_amount,
        deadline,
        category,
        status,
        created_at,
        updated_at
      `)
      .eq('user_id', userId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching financial goals:', error);
    throw error;
  }
};

/**
 * Create a new financial goal
 */
export const createGoal = async (userId: string, goalData: any) => {
  try {
    const { data, error } = await supabase
      .from('financial_goals')
      .insert([{
        user_id: userId,
        ...goalData
      }])
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating financial goal:', error);
    throw error;
  }
};

/**
 * Update a financial goal
 */
export const updateGoal = async (goalId: string, goalData: any) => {
  try {
    const { data, error } = await supabase
      .from('financial_goals')
      .update(goalData)
      .eq('id', goalId)
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating financial goal:', error);
    throw error;
  }
};

/**
 * Get user's rewards and badges
 */
export const getUserRewards = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('rewards')
      .select(`
        id,
        user_id,
        badge_type,
        badge_name,
        badge_description,
        points_awarded,
        metadata,
        created_at
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching user rewards:', error);
    throw error;
  }
};

/**
 * Get user's leaderboard position
 */
export const getUserLeaderboardPosition = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('leaderboards')
      .select(`
        rank,
        points
      `)
      .eq('user_id', userId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching user leaderboard position:', error);
    throw error;
  }
};

/**
 * Get global leaderboard
 */
export const getLeaderboard = async (limit: number = 50) => {
  try {
    const { data, error } = await supabase
      .from('leaderboards')
      .select(`
        user_id,
        points,
        rank,
        users:user_id (
          id,
          name,
          email
        )
      `)
      .order('rank', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    throw error;
  }
};

/**
 * Get user's subscription information
 */
export const getUserSubscription = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('stripe_subscriptions')
      .select(`
        id,
        stripe_customer_id,
        stripe_subscription_id,
        status,
        current_period_start,
        current_period_end
      `)
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "no rows returned"
    
    if (!data) {
      return {
        plan: 'free',
        price: 0,
        billing_cycle: 'monthly',
        next_billing_date: null,
        status: 'none',
        features: ['Limited account connections', 'Basic financial scoring', 'Community access']
      };
    }
    
    // Determine plan details based on subscription data
    const planDetails = {
      plan: data.status === 'premium' ? 'premium' : 'basic',
      price: data.status === 'premium' ? 12 : 5,
      billing_cycle: 'monthly',
      next_billing_date: data.current_period_end,
      status: data.status,
      features: data.status === 'premium' ? 
        ['Unlimited account connections', 'Expert sessions', 'Advanced analytics', 'Priority support'] : 
        ['Limited account connections', 'Basic financial scoring', 'Community access']
    };
    
    return planDetails;
  } catch (error) {
    console.error('Error fetching user subscription:', error);
    throw error;
  }
};

/**
 * Get user's AI interaction quota
 */
export const getAIQuota = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('daily_ai_quota_used, last_ai_reset_date, subscription_status')
      .eq('id', userId)
      .single();

    if (error) throw error;
    
    // Determine daily quota based on subscription status
    const dailyLimit = data.subscription_status === 'premium' ? 10 : 3;
    const remaining = dailyLimit - (data.daily_ai_quota_used || 0);
    
    return {
      used: data.daily_ai_quota_used || 0,
      remaining: Math.max(0, remaining),
      limit: dailyLimit,
      lastReset: data.last_ai_reset_date
    };
  } catch (error) {
    console.error('Error fetching AI quota:', error);
    throw error;
  }
};

/**
 * Save connected bank account data
 */
export const saveConnectedAccount = async (
  userId: string, 
  institution: any, 
  accounts: any[]
) => {
  try {
    // Format accounts for insertion
    const accountsToInsert = accounts.map(account => ({
      user_id: userId,
      institution_id: institution.institution_id,
      institution_name: institution.name,
      account_id: account.account_id,
      account_type: account.type,
      account_subtype: account.subtype,
      account_name: account.name,
      account_mask: account.mask,
      balance_available: account.balances.available,
      balance_current: account.balances.current
    }));
    
    const { data, error } = await supabase
      .from('connected_accounts')
      .insert(accountsToInsert)
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error saving connected account:', error);
    throw error;
  }
};

export default {
  getUserProfile,
  getUserConnectedAccounts,
  getUserGoals,
  createGoal,
  updateGoal,
  getUserRewards,
  getUserLeaderboardPosition,
  getLeaderboard,
  getUserSubscription,
  getAIQuota,
  saveConnectedAccount
};
