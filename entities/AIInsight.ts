import { supabaseClient as supabase } from '../utils/supabase/client';

export type InsightType = 'opportunity' | 'warning' | 'recommendation' | 'celebration' | 'education';
export type InsightPriority = 'high' | 'medium' | 'low';
export type ActionDifficulty = 'easy' | 'medium' | 'hard';
export type InsightCategory = 'budgeting' | 'investing' | 'debt' | 'goals' | 'tax_optimization' | 'risk_management';

export interface ActionItem {
  action: string;
  estimated_impact: string;
  difficulty: ActionDifficulty;
}

export interface AIInsightData {
  id?: string;
  insight_type: InsightType;
  title: string;
  content: string;
  priority?: InsightPriority;
  action_items?: ActionItem[];
  categories?: InsightCategory[];
  is_read?: boolean;
  expires_at?: string;
  created_by?: string;
  created_date?: string;
  updated_at?: string;
}

export class AIInsight {
  static async filter(
    filters: Partial<AIInsightData>,
    orderBy: string = '-created_date',
    limit: number = 10
  ): Promise<AIInsightData[]> {
    try {
      let query = supabase.from('ai_insights').select('*');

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
      console.error('Error fetching AI insights:', error);
      throw error;
    }
  }

  static async create(insightData: Omit<AIInsightData, 'id' | 'created_date' | 'updated_at'>): Promise<AIInsightData> {
    try {
      if (!insightData.insight_type || !insightData.title || !insightData.content) {
        throw new Error('Missing required fields: insight_type, title, content');
      }

      const dataToInsert = {
        ...insightData,
        priority: insightData.priority || 'medium',
        is_read: insightData.is_read || false,
      };

      const { data, error } = await supabase
        .from('ai_insights')
        .insert(dataToInsert)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error creating AI insight:', error);
      throw error;
    }
  }

  static async markAsRead(id: string): Promise<AIInsightData> {
    try {
      const { data, error } = await supabase
        .from('ai_insights')
        .update({ is_read: true })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error marking AI insight as read:', error);
      throw error;
    }
  }

  static async delete(id: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('ai_insights')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting AI insight:', error);
      throw error;
    }
  }

  static async getUnread(createdBy: string): Promise<AIInsightData[]> {
    try {
      const { data, error } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('created_by', createdBy)
        .eq('is_read', false)
        .order('created_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching unread AI insights:', error);
      throw error;
    }
  }

  static async getByType(createdBy: string, insightType: InsightType): Promise<AIInsightData[]> {
    try {
      const { data, error } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('created_by', createdBy)
        .eq('insight_type', insightType)
        .order('created_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching AI insights by type:', error);
      throw error;
    }
  }
}
