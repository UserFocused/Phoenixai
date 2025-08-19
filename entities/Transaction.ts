import { supabaseClient as supabase } from '../utils/supabase/client';

export interface TransactionLocation {
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
}

export interface TransactionData {
  id?: string;
  plaid_transaction_id: string;
  account_id: string; // Reference to ConnectedAccount.id
  amount: number; // positive for income, negative for expenses
  description: string;
  merchant_name?: string;
  transaction_date: string; // ISO date string (YYYY-MM-DD)
  category?: string[]; // Plaid categories
  category_primary?: string;
  subcategory?: string;
  location?: TransactionLocation;
  pending?: boolean;
  created_by?: string;
  created_date?: string;
  updated_at?: string;
}

export class Transaction {
  static async filter(
    filters: Partial<TransactionData>,
    orderBy: string = '-transaction_date',
    limit: number = 50
  ): Promise<TransactionData[]> {
    try {
      let query = supabase.from('transactions').select('*');

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          query = query.eq(key, value as any);
        }
      });

      if (orderBy.startsWith('-')) {
        query = query.order(orderBy.slice(1), { ascending: false });
      } else {
        query = query.order(orderBy, { ascending: true });
      }

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  }

  static async create(txData: Omit<TransactionData, 'id' | 'created_date' | 'updated_at'>): Promise<TransactionData> {
    try {
      if (!txData.plaid_transaction_id || !txData.account_id || txData.amount === undefined || !txData.description || !txData.transaction_date) {
        throw new Error('Missing required fields: plaid_transaction_id, account_id, amount, description, transaction_date');
      }

      const dataToInsert = {
        ...txData,
        category: txData.category || [],
        pending: txData.pending || false,
      };

      const { data, error } = await supabase
        .from('transactions')
        .insert(dataToInsert)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw error;
    }
  }

  static async update(id: string, updates: Partial<TransactionData>): Promise<TransactionData> {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  }

  static async delete(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  static async getById(id: string): Promise<TransactionData | null> {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if ((error as any).code === 'PGRST116') {
          return null; // Not found
        }
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error fetching transaction by ID:', error);
      throw error;
    }
  }

  static async getByAccount(accountId: string, limit: number = 100): Promise<TransactionData[]> {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('account_id', accountId)
        .order('transaction_date', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching transactions by account:', error);
      throw error;
    }
  }

  static async getByUser(userId: string, limit: number = 100): Promise<TransactionData[]> {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('created_by', userId)
        .order('transaction_date', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user transactions:', error);
      throw error;
    }
  }
}
