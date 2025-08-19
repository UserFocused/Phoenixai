import { supabaseClient as supabase } from '../utils/supabase/client';

export interface UserData {
  id: string;
  email: string;
  full_name?: string;
  persona_type?: 'starter' | 'momentum' | 'accelerator' | 'master';
  phoenix_score?: number;
  onboarding_completed?: boolean;
  income_range?: string;
  savings_amount?: number;
  created_at?: string;
  updated_at?: string;
}

export class User {
  static async me(): Promise<UserData> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) {
        throw new Error('User not authenticated');
      }

      // Get user profile data from users table
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        throw profileError;
      }

      // Get financial profile data
      const { data: financialProfile } = await supabase
        .from('financial_profiles')
        .select('income, savings')
        .eq('user_id', user.id)
        .single();

      // Determine income range based on income amount
      let incomeRange: string | undefined;
      if (financialProfile?.income) {
        const income = Number(financialProfile.income);
        if (income < 30000) incomeRange = 'Under $30k';
        else if (income < 50000) incomeRange = '$30k - $50k';
        else if (income < 75000) incomeRange = '$50k - $75k';
        else if (income < 100000) incomeRange = '$75k - $100k';
        else if (income < 150000) incomeRange = '$100k - $150k';
        else incomeRange = 'Over $150k';
      }

              return {
          id: user.id,
          email: user.email || '',
          full_name: profile?.name || user.user_metadata?.name,
          persona_type: profile?.persona_type || 'starter',
          phoenix_score: profile?.phoenix_score || 0,
          onboarding_completed: profile?.onboarding_completed || false,
          income_range: incomeRange,
          savings_amount: financialProfile?.savings || 0,
          created_at: user.created_at,
          updated_at: profile?.updated_at
        };
    } catch (error) {
      console.error('Error fetching user data:', error);
      throw error;
    }
  }

  static async update(data: Partial<UserData>): Promise<UserData> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) {
        throw new Error('User not authenticated');
      }

      // Separate user profile data from financial profile data
      const { income_range, savings_amount, ...userProfileData } = data;
      
      // Update user profile if there are user fields to update
      let updatedProfile = null;
      if (Object.keys(userProfileData).length > 0) {
        const { data: profile, error: updateError } = await supabase
          .from('users')
          .update(userProfileData)
          .eq('id', user.id)
          .select()
          .single();

        if (updateError) {
          throw updateError;
        }
        updatedProfile = profile;
      }

      // Update financial profile if there are financial fields to update
      let financialProfile = null;
      if (income_range || savings_amount !== undefined) {
        // Convert income_range back to income amount for storage
        let income: number | undefined;
        if (income_range) {
          switch (income_range) {
            case 'Under $30k': income = 25000; break;
            case '$30k - $50k': income = 40000; break;
            case '$50k - $75k': income = 62500; break;
            case '$75k - $100k': income = 87500; break;
            case '$100k - $150k': income = 125000; break;
            case 'Over $150k': income = 175000; break;
          }
        }

        const { data: profile, error: financialError } = await supabase
          .from('financial_profiles')
          .upsert({
            user_id: user.id,
            income,
            savings: savings_amount
          })
          .select()
          .single();

        if (financialError) {
          throw financialError;
        }
        financialProfile = profile;
      }

      // Get current profile data if not already fetched
      if (!updatedProfile) {
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single();
        updatedProfile = profile;
      }

      // Get current financial profile data if not already fetched
      if (!financialProfile) {
        const { data: profile } = await supabase
          .from('financial_profiles')
          .select('income, savings')
          .eq('user_id', user.id)
          .single();
        financialProfile = profile;
      }

      // Determine income range based on income amount
      let finalIncomeRange: string | undefined;
      if (financialProfile?.income) {
        const income = Number(financialProfile.income);
        if (income < 30000) finalIncomeRange = 'Under $30k';
        else if (income < 50000) finalIncomeRange = '$30k - $50k';
        else if (income < 75000) finalIncomeRange = '$50k - $75k';
        else if (income < 100000) finalIncomeRange = '$75k - $100k';
        else if (income < 150000) finalIncomeRange = '$100k - $150k';
        else finalIncomeRange = 'Over $150k';
      }

              return {
          id: user.id,
          email: user.email || '',
          full_name: updatedProfile?.name,
          persona_type: updatedProfile?.persona_type,
          phoenix_score: updatedProfile?.phoenix_score,
          onboarding_completed: updatedProfile?.onboarding_completed,
          income_range: finalIncomeRange,
          savings_amount: financialProfile?.savings || 0,
          created_at: user.created_at,
          updated_at: updatedProfile?.updated_at
        };
    } catch (error) {
      console.error('Error updating user data:', error);
      throw error;
    }
  }
}
