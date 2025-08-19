import React, { useState, useEffect } from 'react'
import { useSupabaseClient, useUser } from '@supabase/auth-helpers-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Textarea } from '../ui/textarea'
import { Badge } from '../ui/badge'
import { Alert, AlertDescription } from '../ui/alert'
import { Loader2, Brain, Zap, AlertCircle, CheckCircle } from 'lucide-react'
import { AIService } from '@/services/ai'
import { handleError } from '@/utils/errorHandler'
import type { Database } from '@/types/supabase'

interface QuotaInfo {
  used: number
  limit: number
  remaining: number
}

export const AIInteractionPage: React.FC = () => {
  const [prompt, setPrompt] = useState('')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [quota, setQuota] = useState<QuotaInfo | null>(null)
  const [aiService, setAiService] = useState<AIService | null>(null)
  
  const supabase = useSupabaseClient<Database>()
  const user = useUser()

  useEffect(() => {
    if (supabase) {
      setAiService(new AIService(supabase))
    }
  }, [supabase])

  useEffect(() => {
    if (user) {
      fetchQuota()
    }
  }, [user])

  const fetchQuota = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('daily_ai_quota_used, subscription_status')
        .eq('id', user?.id || '')
        .single()

      if (error) throw error

      const limit = data.subscription_status === 'premium' ? 10 : 3
      const remaining = Math.max(0, limit - data.daily_ai_quota_used)

      setQuota({
        used: data.daily_ai_quota_used,
        limit,
        remaining
      })
    } catch (error) {
      console.error('Failed to fetch quota:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim() || loading || !aiService) return

    try {
      setLoading(true)
      setError(null)
      setResponse('')

      // Use the new AI service methods based on the type of question
      let result: string;
      
      if (prompt.toLowerCase().includes('budget') || prompt.toLowerCase().includes('spending')) {
        const aiResponse = await aiService.analyzeSpending(user?.id || '', {});
        result = aiResponse.message + '\n\n' + aiResponse.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n');
      } else if (prompt.toLowerCase().includes('goal') || prompt.toLowerCase().includes('target')) {
        const aiResponse = await aiService.getGoalRecommendations(user?.id || '', []);
        result = aiResponse.message + '\n\n' + aiResponse.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n');
      } else if (prompt.toLowerCase().includes('tip') || prompt.toLowerCase().includes('advice')) {
        const aiResponse = await aiService.getPersonalizedTips(user?.id || '');
        result = aiResponse.message + '\n\n' + aiResponse.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n');
      } else {
        const aiResponse = await aiService.getFinancialAdvice(prompt);
        result = aiResponse.message + '\n\n' + aiResponse.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n');
      }
      
      setResponse(result)
      
      // Refresh quota after successful request
      await fetchQuota()
    } catch (error) {
      const appError = handleError(error)
      setError(appError.userMessage || 'Failed to generate response')
    } finally {
      setLoading(false)
    }
  }

  const handleQuotaUpgrade = () => {
    // Navigate to subscription page or show upgrade modal
    console.log('Navigate to upgrade page')
  }

  const suggestedPrompts = [
    "How can I build an emergency fund with irregular income?",
    "What's the best way to pay off credit card debt?",
    "How much should I save for retirement?",
    "What are some ways to improve my credit score?",
    "How do I create a budget for variable income?"
  ]

  const handleSuggestedPrompt = (suggestedPrompt: string) => {
    setPrompt(suggestedPrompt)
  }

  return (
    <div className="space-y-6 p-4 pb-20">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="w-6 h-6" />
          AI Financial Advisor
        </h1>
        <p className="text-muted-foreground">
          Get personalized financial advice powered by AI
        </p>
      </div>

      {/* Quota Display */}
      {quota && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Daily Quota
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">
                  {quota.remaining} of {quota.limit} requests remaining today
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(quota.used / quota.limit) * 100}%` }}
                  />
                </div>
              </div>
              {quota.remaining === 0 && (
                <Button onClick={handleQuotaUpgrade} size="sm">
                  Upgrade
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* AI Interaction Form */}
      <Card>
        <CardHeader>
          <CardTitle>Ask Your Financial Question</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Textarea
                placeholder="Ask me anything about personal finance, budgeting, investing, or financial planning..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                disabled={loading || (quota?.remaining === 0)}
                className="resize-none"
              />
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">
                  {prompt.length} characters
                </p>
                <Button 
                  type="submit" 
                  disabled={!prompt.trim() || loading || (quota?.remaining === 0)}
                  className="min-w-[120px]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Thinking...
                    </>
                  ) : (
                    <>
                      <Brain className="w-4 h-4 mr-2" />
                      Ask AI
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>

          {/* Suggested Prompts */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">
              Suggested questions:
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestedPrompts.map((suggestedPrompt, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSuggestedPrompt(suggestedPrompt)}
                  disabled={loading}
                  className="text-xs"
                >
                  {suggestedPrompt}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Response */}
      {response && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              AI Response
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap">{response}</p>
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Generated by AI</span>
                <Badge variant="secondary">
                  {quota?.used || 0}/{quota?.limit || 3} used today
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quota Warning */}
      {quota && quota.remaining <= 1 && quota.remaining > 0 && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You have {quota.remaining} request remaining today. 
            <Button 
              variant="link" 
              className="p-0 h-auto font-normal"
              onClick={handleQuotaUpgrade}
            >
              Upgrade to premium
            </Button> 
            for unlimited AI interactions.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
