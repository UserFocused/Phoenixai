export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string | null
          referral_code: string | null
          referred_by: string | null
          is_paid: boolean
          subscription_status: 'free' | 'premium' | 'cancelled'
          points: number
          daily_ai_quota_used: number
          last_ai_reset_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name?: string | null
          referral_code?: string | null
          referred_by?: string | null
          is_paid?: boolean
          subscription_status?: 'free' | 'premium' | 'cancelled'
          points?: number
          daily_ai_quota_used?: number
          last_ai_reset_date?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          referral_code?: string | null
          referred_by?: string | null
          is_paid?: boolean
          subscription_status?: 'free' | 'premium' | 'cancelled'
          points?: number
          daily_ai_quota_used?: number
          last_ai_reset_date?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_referred_by_fkey"
            columns: ["referred_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      ai_interactions: {
        Row: {
          id: string
          user_id: string
          prompt: string
          response: string
          prompt_hash: string
          tokens_used: number | null
          model_used: string
          status: 'pending' | 'completed' | 'failed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          prompt: string
          response: string
          prompt_hash: string
          tokens_used?: number | null
          model_used?: string
          status?: 'pending' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          prompt?: string
          response?: string
          prompt_hash?: string
          tokens_used?: number | null
          model_used?: string
          status?: 'pending' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_interactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      ai_prompt_cache: {
        Row: {
          id: string
          prompt_hash: string
          response: string
          hits: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          prompt_hash: string
          response: string
          hits?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          prompt_hash?: string
          response?: string
          hits?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          id: string
          referrer_id: string
          referred_id: string
          status: 'pending' | 'completed' | 'expired'
          points_awarded: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          referrer_id: string
          referred_id: string
          status?: 'pending' | 'completed' | 'expired'
          points_awarded?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          referrer_id?: string
          referred_id?: string
          status?: 'pending' | 'completed' | 'expired'
          points_awarded?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referred_id_fkey"
            columns: ["referred_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      rewards: {
        Row: {
          id: string
          user_id: string
          badge_type: 'streak' | 'referral' | 'achievement' | 'milestone'
          badge_name: string
          badge_description: string | null
          points_awarded: number
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          badge_type: 'streak' | 'referral' | 'achievement' | 'milestone'
          badge_name: string
          badge_description?: string | null
          points_awarded?: number
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          badge_type?: 'streak' | 'referral' | 'achievement' | 'milestone'
          badge_name?: string
          badge_description?: string | null
          points_awarded?: number
          metadata?: Json | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rewards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      leaderboards: {
        Row: {
          id: string
          user_id: string
          points: number
          rank: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          points?: number
          rank?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          points?: number
          rank?: number | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leaderboards_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      leaderboard_daily: {
        Row: {
          id: string
          snapshot_date: string
          user_id: string
          points: number
          rank: number
          created_at: string
        }
        Insert: {
          id?: string
          snapshot_date: string
          user_id: string
          points: number
          rank: number
          created_at?: string
        }
        Update: {
          id?: string
          snapshot_date?: string
          user_id?: string
          points?: number
          rank?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_daily_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          resource_type: string | null
          resource_id: string | null
          metadata: Json | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          resource_type?: string | null
          resource_id?: string | null
          metadata?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          resource_type?: string | null
          resource_id?: string | null
          metadata?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      stripe_subscriptions: {
        Row: {
          id: string
          user_id: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          status: 'free' | 'premium' | 'cancelled'
          current_period_start: string | null
          current_period_end: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          status?: 'free' | 'premium' | 'cancelled'
          current_period_start?: string | null
          current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          status?: 'free' | 'premium' | 'cancelled'
          current_period_start?: string | null
          current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stripe_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      update_leaderboard_ranks: {
        Args: Record<PropertyKey, never>
        Returns: void
      }
      create_daily_leaderboard_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: void
      }
    }
    Enums: {
      user_status: 'active' | 'suspended' | 'deleted'
      subscription_status: 'free' | 'premium' | 'cancelled'
      ai_interaction_status: 'pending' | 'completed' | 'failed'
      referral_status: 'pending' | 'completed' | 'expired'
      badge_type: 'streak' | 'referral' | 'achievement' | 'milestone'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
