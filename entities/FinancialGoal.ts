import { supabaseClient as supabase } from '../utils/supabase/client';

export type GoalType = 
  | 'emergency_fund'
  | 'debt_payoff'
  | 'home_down_payment'
  | 'vacation'
  | 'investment'
  | 'retirement'
  | 'custom';

export type GoalPriority = 'high' | 'medium' | 'low';

export type GoalStatus = 'active' | 'paused' | 'completed' | 'cancelled';

export interface FinancialGoalData {
  id?: string;
  title: string;
  description?: string;
  goal_type: GoalType;
  target_amount: number;
  current_amount: number;
  target_date: string;
  monthly_contribution: number;
  priority: GoalPriority;
  status: GoalStatus;
  phoenix_score_impact?: number;
  created_by?: string;
  created_date?: string;
  updated_at?: string;
}

export class FinancialGoal {
  static async filter(
    filters: Partial<FinancialGoalData>, 
    orderBy: string = '-created_date', 
    limit: number = 10
  ): Promise<FinancialGoalData[]> {
    try {
      let query = supabase
        .from('financial_goals')
        .select('*');

      // Apply filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          query = query.eq(key, value);
        }
      });

      // Apply ordering
      if (orderBy.startsWith('-')) {
        query = query.order(orderBy.slice(1), { ascending: false });
      } else {
        query = query.order(orderBy, { ascending: true });
      }

      // Apply limit
      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching financial goals:', error);
      throw error;
    }
  }

  static async create(goalData: Omit<FinancialGoalData, 'id' | 'created_date' | 'updated_at'>): Promise<FinancialGoalData> {
    try {
      // Validate required fields
      if (!goalData.title || !goalData.goal_type || !goalData.target_amount || !goalData.target_date) {
        throw new Error('Missing required fields: title, goal_type, target_amount, target_date');
      }

      // Set defaults
      const dataToInsert = {
        ...goalData,
        current_amount: goalData.current_amount || 0,
        monthly_contribution: goalData.monthly_contribution || 0,
        priority: goalData.priority || 'medium',
        status: goalData.status || 'active',
      };

      const { data, error } = await supabase
        .from('financial_goals')
        .insert(dataToInsert)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error creating financial goal:', error);
      throw error;
    }
  }

  static async update(id: string, updates: Partial<FinancialGoalData>): Promise<FinancialGoalData> {
    try {
      const { data, error } = await supabase
        .from('financial_goals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error updating financial goal:', error);
      throw error;
    }
  }

  static async delete(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('financial_goals')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error deleting financial goal:', error);
      throw error;
    }
  }

  static async getById(id: string): Promise<FinancialGoalData | null> {
    try {
      const { data, error } = await supabase
        .from('financial_goals')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Not found
        }
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error fetching financial goal by ID:', error);
      throw error;
    }
  }

  static async getByUser(userId: string): Promise<FinancialGoalData[]> {
    try {
      const { data, error } = await supabase
        .from('financial_goals')
        .select('*')
        .eq('created_by', userId)
        .order('created_date', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching user financial goals:', error);
      throw error;
    }
  }

  static async updateProgress(id: string, currentAmount: number): Promise<FinancialGoalData> {
    try {
      const { data, error } = await supabase
        .from('financial_goals')
        .update({ 
          current_amount: currentAmount,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error updating goal progress:', error);
      throw error;
    }
  }

  static async updateStatus(id: string, status: GoalStatus): Promise<FinancialGoalData> {
    try {
      const { data, error } = await supabase
        .from('financial_goals')
        .update({ 
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error updating goal status:', error);
      throw error;
    }
  }
}
