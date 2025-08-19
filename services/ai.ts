import { SupabaseClient } from '@supabase/supabase-js';
import { projectId } from '../utils/supabase/info';
import { trackAIGeneration } from '../utils/posthog';

interface AIResponse {
  message: string;
  suggestions: string[];
  score_impact: number;
}

interface AIInsight {
  title: string;
  content: string;
  insight_type: 'opportunity' | 'recommendation' | 'warning' | 'celebration' | 'education';
  priority: 'high' | 'medium' | 'low';
  action_items: Array<{
    action: string;
    estimated_impact: string;
    difficulty: string;
  }>;
  categories: string[];
}

export class AIService {
  private supabase: SupabaseClient;
  private endpoint: string;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
    this.endpoint = `https://${projectId}.supabase.co/functions/v1/ai`;
  }

  private async callAIEndpoint(prompt: string): Promise<any> {
    try {
      const { data: { session } } = await this.supabase.auth.getSession();
      
      if (!session) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          temperature: 0.7,
          model: 'gpt-4-turbo',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'API request failed');
      }

      return await response.json();
    } catch (error) {
      console.error('AI API Error:', error);
      throw error;
    }
  }

  // New: expose a raw generator for structured prompts (returns raw text)
  async generateRaw(prompt: string): Promise<string> {
    try {
      const result = await this.callAIEndpoint(prompt);
      if (result?.success && typeof result.response === 'string') {
        trackAIGeneration('raw_text', true, { prompt_length: prompt.length });
        return result.response as string;
      }
      trackAIGeneration('raw_text', false, { error: result?.error || 'Failed to generate from AI' });
      throw new Error(result?.error || 'Failed to generate from AI');
    } catch (error) {
      trackAIGeneration('raw_text', false, { error: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  }

  // New: Generate AI insights based on user data
  async generateInsights(userId: string): Promise<AIInsight[]> {
    try {
      // Get user's financial data
      const { data: userData, error: userError } = await this.supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (userError) throw userError;

      // Get user's financial profile
      const { data: profile } = await this.supabase
        .from('financial_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      // Get user's goals
      const { data: goals } = await this.supabase
        .from('goals')
        .select('*')
        .eq('user_id', userId);

      // Get recent transactions
      const { data: transactions } = await this.supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false })
        .limit(50);

      const userContext = `
User Profile:
- Phoenix Score: ${userData?.phoenix_score || 'Unknown'}
- Persona Type: ${userData?.persona_type || 'starter'}
- Subscription: ${userData?.subscription_status || 'free'}

Financial Profile:
- Income: ${profile?.income || 'Unknown'}
- Monthly Expenses: ${profile?.monthly_expenses || 'Unknown'}
- Savings: ${profile?.savings || 'Unknown'}
- Debt: ${profile?.debt || 'Unknown'}
- Credit Score: ${profile?.credit_score || 'Unknown'}

Goals: ${goals?.map(g => `${g.name}: $${g.current_amount}/${g.target_amount}`).join(', ') || 'None set'}

Recent Transactions: ${transactions?.length || 0} transactions in the last period
`;

      const prompt = `You are an AI financial advisor analyzing a user's financial situation. Based on the following user data, generate 3-5 personalized financial insights.

${userContext}

Generate insights that are:
1. Specific and actionable
2. Relevant to their current financial situation
3. Include estimated impact on their Phoenix Score
4. Provide clear next steps

Respond with a JSON array of insights matching this schema:
[
  {
    "title": "string",
    "content": "string (detailed explanation)",
    "insight_type": "opportunity" | "recommendation" | "warning" | "celebration" | "education",
    "priority": "high" | "medium" | "low",
    "action_items": [
      {
        "action": "string",
        "estimated_impact": "string",
        "difficulty": "easy" | "medium" | "hard"
      }
    ],
    "categories": ["string"]
  }
]

Focus on opportunities to improve their financial health, celebrate progress, and provide actionable recommendations.`;

      const raw = await this.generateRaw(prompt);
      const cleaned = raw.trim().replace(/^```[a-zA-Z]*\n?/, '').replace(/```\s*$/, '');

      try {
        const insights = JSON.parse(cleaned);
        return Array.isArray(insights) ? insights : [insights];
      } catch (e) {
        console.error('Failed to parse insights JSON:', e);
        // Return fallback insights
        return [
          {
            title: "Build Your Emergency Fund",
            content: "Based on your current financial situation, building an emergency fund should be a top priority.",
            insight_type: "opportunity" as const,
            priority: "high" as const,
            action_items: [
              {
                action: "Set up automatic savings transfers",
                estimated_impact: "+25 Phoenix Score points",
                difficulty: "easy"
              }
            ],
            categories: ["saving", "emergency-fund"]
          }
        ];
      }
    } catch (error) {
      console.error('Error generating insights:', error);
      throw error;
    }
  }

  // New: Generate dashboard recommendations
  async generateDashboardRecommendations(userId: string): Promise<AIResponse> {
    try {
      const insights = await this.generateInsights(userId);
      
      const topInsight = insights[0];
      if (!topInsight) {
        throw new Error('No insights generated');
      }

      return {
        message: topInsight.content,
        suggestions: topInsight.action_items.map(item => item.action),
        score_impact: topInsight.priority === 'high' ? 25 : topInsight.priority === 'medium' ? 15 : 10
      };
    } catch (error) {
      console.error('Error generating dashboard recommendations:', error);
      return {
        message: "Welcome to Phoenix Wealth Builder! Connect your accounts to get personalized financial insights.",
        suggestions: [
          "Connect your bank accounts",
          "Set up your first financial goal",
          "Complete your financial profile"
        ],
        score_impact: 5
      };
    }
  }

  private parseAIResponse(aiResponseText: string): AIResponse {
    try {
      // Extract suggestions from AI response text
      // Assuming format where suggestions come after the main message and are numbered
      const parts = aiResponseText.split('\n\n');
      const message = parts[0];
      
      // Extract numbered suggestions
      const suggestions: string[] = [];
      const suggestionRegex = /\d+\.\s(.+)/g;
      let match;
      
      if (parts.length > 1) {
        const suggestionText = parts.slice(1).join('\n\n');
        while ((match = suggestionRegex.exec(suggestionText)) !== null) {
          suggestions.push(match[1]);
        }
      }
      
      // If no suggestions were found or format is different, create a fallback
      if (suggestions.length === 0) {
        const sentences = aiResponseText.split('. ');
        if (sentences.length > 1) {
          // Use the first sentence as the message
          const mainMessage = sentences[0] + '.';
          // Use some of the remaining sentences as suggestions
          for (let i = 1; i < Math.min(sentences.length, 4); i++) {
            if (sentences[i].trim()) {
              suggestions.push(sentences[i].trim() + '.');
            }
          }
          return {
            message: mainMessage,
            suggestions,
            score_impact: 5 // Default impact score
          };
        }
      }
      
      // Calculate a score impact based on the message content
      let score_impact = 5; // Default value
      
      if (message.toLowerCase().includes('emergency fund') || 
          message.toLowerCase().includes('save')) {
        score_impact = 15;
      } else if (message.toLowerCase().includes('debt') || 
                message.toLowerCase().includes('credit score')) {
        score_impact = 25;
      } else if (message.toLowerCase().includes('invest') || 
                message.toLowerCase().includes('retirement')) {
        score_impact = 20;
      }
      
      return {
        message,
        suggestions: suggestions.length > 0 ? suggestions : ['Follow a budget', 'Save regularly', 'Pay down debt'],
        score_impact
      };
    } catch (error) {
      console.error('Error parsing AI response:', error);
      return {
        message: "I've analyzed your financial situation and have some advice for you.",
        suggestions: ['Follow a budget', 'Save regularly', 'Pay down debt'],
        score_impact: 5
      };
    }
  }

  async getFinancialAdvice(question: string): Promise<AIResponse> {
    try {
      const prompt = `You are a helpful financial advisor. The user has asked the following question about personal finance: "${question}". 
      Provide a concise main response addressing their question, followed by 3 specific, actionable suggestions.
      Format your response as a main paragraph followed by numbered suggestions.`;
      
      const result = await this.callAIEndpoint(prompt);
      
      if (result.success) {
        return this.parseAIResponse(result.response);
      } else {
        throw new Error(result.error || 'Failed to get financial advice');
      }
    } catch (error) {
      console.error('Financial Advice Error:', error);
      
      // Return a helpful fallback response
      return {
        message: "I'm here to help with your financial goals! Connect more accounts to get personalized advice.",
        suggestions: [
          "Connect your bank accounts for better insights",
          "Add your utility accounts to build payment history",
          "Set up your first financial goal"
        ],
        score_impact: 5
      };
    }
  }

  async analyzeSpending(userId: string, _spendingData: any): Promise<AIResponse> {
    try {
      // Get user's transaction data from Supabase
      const { data: transactions, error } = await this.supabase
        .from('transactions')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false })
        .limit(100);
      
      if (error) throw error;
      
      // Format transaction data for the AI
      const transactionSummary = transactions ? 
        transactions.map(t => `${t.date}: ${t.amount} for ${t.category} (${t.description})`).join('\n') : 
        'No transaction data available';
      
      const prompt = `You are a financial advisor analyzing spending patterns. 
      Here are the recent transactions for a user:
      
      ${transactionSummary}
      
      Based on this data, provide a concise analysis of their spending habits, areas where they could save money, and any concerning patterns.
      Then, give 3 specific, actionable recommendations for improving their financial situation.
      Format your response as a main paragraph followed by numbered suggestions.`;
      
      const result = await this.callAIEndpoint(prompt);
      
      if (result.success) {
        return this.parseAIResponse(result.response);
      } else {
        throw new Error(result.error || 'Failed to analyze spending');
      }
    } catch (error) {
      console.error('Spending Analysis Error:', error);
      
      return {
        message: "I can help you analyze your spending patterns. Connect more accounts to get detailed insights.",
        suggestions: [
          "Connect your credit cards for spending analysis",
          "Add your checking account to track income and expenses",
          "Set up spending categories and budgets"
        ],
        score_impact: 3
      };
    }
  }

  async getGoalRecommendations(userId: string, _currentGoals: any[]): Promise<AIResponse> {
    try {
      // Get user's financial data from Supabase
      const { data: userData, error } = await this.supabase
        .from('users')
        .select(`
          id, 
          financial_score,
          subscription_status,
          goals (*)
        `)
        .eq('id', userId)
        .single();
      
      if (error) throw error;
      
      // Format user data and goals for the AI
      const goalsSummary = userData.goals && userData.goals.length > 0 ? 
        userData.goals.map(g => `${g.name}: ${g.current_amount}/${g.target_amount} (${g.status})`).join('\n') :
        'No goals set yet';
      
      const prompt = `You are a financial advisor helping a user set financial goals.
      
      User's financial score: ${userData.financial_score || 'Unknown'}
      Subscription tier: ${userData.subscription_status || 'free'}
      
      Current goals:
      ${goalsSummary}
      
      Based on this information, recommend what financial goal they should focus on next and why it's important.
      Then, provide 3 specific, actionable steps they can take to achieve this goal.
      Format your response as a main paragraph followed by numbered suggestions.`;
      
      const result = await this.callAIEndpoint(prompt);
      
      if (result.success) {
        return this.parseAIResponse(result.response);
      } else {
        throw new Error(result.error || 'Failed to get goal recommendations');
      }
    } catch (error) {
      console.error('Goal Recommendations Error:', error);
      
      return {
        message: "Setting financial goals is a great way to improve your financial health. Start with something achievable!",
        suggestions: [
          "Create your first savings goal",
          "Set up a debt payoff plan",
          "Track your progress regularly"
        ],
        score_impact: 5
      };
    }
  }

  async getPersonalizedTips(userId: string): Promise<AIResponse> {
    try {
      // Get user's financial profile data from Supabase
      const { data: profile, error } = await this.supabase
        .from('financial_profiles')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (error) throw error;
      
      // Format user profile for the AI
      const profileSummary = profile ? 
        `Income: ${profile.income || 'Unknown'}
        Expenses: ${profile.monthly_expenses || 'Unknown'}
        Savings: ${profile.savings || 'Unknown'}
        Debt: ${profile.debt || 'Unknown'}
        Credit Score: ${profile.credit_score || 'Unknown'}` :
        'Limited profile information available';
      
      const prompt = `You are a financial advisor providing personalized tips to a user.
      
      User's financial profile:
      ${profileSummary}
      
      Based on this information, provide encouraging but realistic feedback about their financial situation.
      Then, give 3 specific, actionable tips that can help them improve their financial health.
      Format your response as a main paragraph followed by numbered suggestions.`;
      
      const result = await this.callAIEndpoint(prompt);
      
      if (result.success) {
        return this.parseAIResponse(result.response);
      } else {
        throw new Error(result.error || 'Failed to get personalized tips');
      }
    } catch (error) {
      console.error('Personalized Tips Error:', error);
      
      return {
        message: "Building good financial habits takes time. Start with the basics and build from there.",
        suggestions: [
          "Pay all bills on time",
          "Save a portion of every paycheck",
          "Monitor your credit score regularly"
        ],
        score_impact: 3
      };
    }
  }
}
