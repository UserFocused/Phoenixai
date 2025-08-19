import { supabaseClient as supabase } from '../utils/supabase/client';

export type AccountType = 'checking' | 'savings' | 'investment' | 'credit' | 'loan' | 'mortgage';
export type ConnectionStatus = 'connected' | 'disconnected' | 'error' | 'requires_update';

export interface ConnectedAccountData {
  id?: string;
  plaid_account_id: string;
  plaid_item_id: string;
  account_name: string;
  account_type: AccountType;
  account_subtype?: string;
  institution_name: string;
  current_balance?: number;
  available_balance?: number;
  currency?: string;
  is_active?: boolean;
  last_synced?: string;
  connection_status?: ConnectionStatus;
  created_by?: string;
  created_date?: string;
  updated_at?: string;
}

export class ConnectedAccount {
  static async filter(
    filters: Partial<ConnectedAccountData>,
    orderBy: string = '-created_date',
    limit: number = 10
  ): Promise<ConnectedAccountData[]> {
    try {
      let query = supabase.from('connected_accounts').select('*');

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
      console.error('Error fetching connected accounts:', error);
      throw error;
    }
  }

  static async create(accountData: Omit<ConnectedAccountData, 'id' | 'created_date' | 'updated_at'>): Promise<ConnectedAccountData> {
    try {
      if (
        !accountData.plaid_account_id ||
        !accountData.plaid_item_id ||
        !accountData.account_name ||
        !accountData.account_type ||
        !accountData.institution_name
      ) {
        throw new Error('Missing required fields: plaid_account_id, plaid_item_id, account_name, account_type, institution_name');
      }

      const dataToInsert = {
        ...accountData,
        currency: accountData.currency || 'USD',
        is_active: accountData.is_active !== false, // Default to true
        connection_status: accountData.connection_status || 'connected',
      };

      const { data, error } = await supabase
        .from('connected_accounts')
        .insert(dataToInsert)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating connected account:', error);
      throw error;
    }
  }

  static async update(id: string, updates: Partial<ConnectedAccountData>): Promise<ConnectedAccountData> {
    try {
      const { data, error } = await supabase
        .from('connected_accounts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating connected account:', error);
      throw error;
    }
  }

  static async delete(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('connected_accounts')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting connected account:', error);
      throw error;
    }
  }

  static async getById(id: string): Promise<ConnectedAccountData | null> {
    try {
      const { data, error } = await supabase
        .from('connected_accounts')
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
      console.error('Error fetching connected account by ID:', error);
      throw error;
    }
  }

  static async getByUser(userId: string): Promise<ConnectedAccountData[]> {
    try {
      const { data, error } = await supabase
        .from('connected_accounts')
        .select('*')
        .eq('created_by', userId)
        .order('created_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user connected accounts:', error);
      throw error;
    }
  }

  static async getByPlaidAccountId(plaidAccountId: string): Promise<ConnectedAccountData | null> {
    try {
      const { data, error } = await supabase
        .from('connected_accounts')
        .select('*')
        .eq('plaid_account_id', plaidAccountId)
        .single();

      if (error) {
        if ((error as any).code === 'PGRST116') {
          return null; // Not found
        }
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error fetching connected account by Plaid ID:', error);
      throw error;
    }
  }

  static async updateBalance(id: string, currentBalance: number, availableBalance?: number): Promise<ConnectedAccountData> {
    try {
      const updateData: any = {
        current_balance: currentBalance,
        last_synced: new Date().toISOString(),
      };

      if (availableBalance !== undefined) {
        updateData.available_balance = availableBalance;
      }

      const { data, error } = await supabase
        .from('connected_accounts')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating account balance:', error);
      throw error;
    }
  }

  static async updateConnectionStatus(id: string, status: ConnectionStatus): Promise<ConnectedAccountData> {
    try {
      const { data, error } = await supabase
        .from('connected_accounts')
        .update({
          connection_status: status,
          last_synced: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating connection status:', error);
      throw error;
    }
  }

  static async getActiveAccounts(userId: string): Promise<ConnectedAccountData[]> {
    try {
      const { data, error } = await supabase
        .from('connected_accounts')
        .select('*')
        .eq('created_by', userId)
        .eq('is_active', true)
        .eq('connection_status', 'connected')
        .order('account_name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching active connected accounts:', error);
      throw error;
    }
  }

  static async getByInstitution(userId: string, institutionName: string): Promise<ConnectedAccountData[]> {
    try {
      const { data, error } = await supabase
        .from('connected_accounts')
        .select('*')
        .eq('created_by', userId)
        .eq('institution_name', institutionName)
        .order('account_name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching accounts by institution:', error);
      throw error;
    }
  }
}
