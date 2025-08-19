import { supabaseClient as supabase } from '../utils/supabase/client';

export type PhoenixTierLevel = 'foundation' | 'momentum' | 'accelerator' | 'master';

export interface ScoreBreakdown {
  savings_score: number;
  investment_score: number;
  debt_score: number;
  goal_progress_score: number;
}

export interface ImprovementItem {
  area: string;
  suggestion: string;
  potential_impact?: number;
}

export interface PhoenixScoreHistoryData {
  id?: string;
  score: number;
  tier_level: PhoenixTierLevel;
  score_breakdown?: ScoreBreakdown;
  improvements?: ImprovementItem[];
  created_by?: string;
  created_date?: string;
  updated_at?: string;
}

export class PhoenixScoreHistory {
  static async filter(
    filters: Partial<PhoenixScoreHistoryData>,
    orderBy: string = '-created_date',
    limit: number = 10
  ): Promise<PhoenixScoreHistoryData[]> {
    try {
      let query = supabase.from('phoenix_score_history').select('*');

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
      console.error('Error fetching Phoenix score history:', error);
      throw error;
    }
  }

  static async create(historyData: Omit<PhoenixScoreHistoryData, 'id' | 'created_date' | 'updated_at'>): Promise<PhoenixScoreHistoryData> {
    try {
      if (
        historyData.score === undefined ||
        historyData.score === null ||
        historyData.tier_level === undefined ||
        historyData.tier_level === null
      ) {
        throw new Error('Missing required fields: score, tier_level');
      }

      const { data, error } = await supabase
        .from('phoenix_score_history')
        .insert(historyData)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating Phoenix score history entry:', error);
      throw error;
    }
  }

  static async getLatest(createdBy: string): Promise<PhoenixScoreHistoryData | null> {
    try {
      const { data, error } = await supabase
        .from('phoenix_score_history')
        .select('*')
        .eq('created_by', createdBy)
        .order('created_date', { ascending: false })
        .limit(1)
        .single();

      if (error && (error as any).code !== 'PGRST116') {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error fetching latest Phoenix score:', error);
      throw error;
    }
  }
}
