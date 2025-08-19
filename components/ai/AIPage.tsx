import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { 
  Brain, 
  MessageSquare, 
  Send, 
  Sparkles, 
  TrendingUp, 
  Target, 
  Loader2,
  Lightbulb,
  BarChart3,
  PiggyBank
} from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { useSupabase } from '../SupabaseProvider';
import { AIService } from '../../services/ai';

interface AIResponse {
  message: string;
  suggestions: string[];
  score_impact: number;
}

export function AIPage() {
  const { user } = useAuth();
  const supabase = useSupabase();
  const [messages, setMessages] = useState<Array<{type: 'user' | 'ai', content: string, timestamp: Date}>>([
    {
      type: 'ai',
      content: "Hi! I'm your AI financial advisor. I can help you with budgeting, goal setting, credit improvement, and personalized financial advice. What would you like to know?",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aiService] = useState(() => new AIService(supabase));

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // Add user message to chat
    const newUserMessage = {
      type: 'user' as const,
      content: userMessage,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      // Get AI response based on message type
      let aiResponse: AIResponse;
      
      if (userMessage.toLowerCase().includes('budget') || userMessage.toLowerCase().includes('spending')) {
        aiResponse = await aiService.analyzeSpending(user?.id || '', {});
      } else if (userMessage.toLowerCase().includes('goal') || userMessage.toLowerCase().includes('target')) {
        aiResponse = await aiService.getGoalRecommendations(user?.id || '', []);
      } else if (userMessage.toLowerCase().includes('tip') || userMessage.toLowerCase().includes('advice')) {
        aiResponse = await aiService.getPersonalizedTips(user?.id || '');
      } else {
        aiResponse = await aiService.getFinancialAdvice(userMessage);
      }

      // Add AI response to chat
      const newAIMessage = {
        type: 'ai' as const,
        content: aiResponse.message,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, newAIMessage]);

      // Show suggestions if available
      if (aiResponse.suggestions && aiResponse.suggestions.length > 0) {
        const suggestionsMessage = {
          type: 'ai' as const,
          content: `Here are some actionable steps:\n${aiResponse.suggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, suggestionsMessage]);
      }

    } catch (error) {
      console.error('AI Error:', error);
      
      // Add error message
      const errorMessage = {
        type: 'ai' as const,
        content: "I'm having trouble processing your request right now. Please try again in a moment, or ask me something else!",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickQuestions = [
    "How can I improve my credit score?",
    "What's the best way to save money?",
    "Should I pay off debt or save first?",
    "How much should I have in emergency savings?",
    "What's a good budget breakdown?"
  ];

  const handleQuickQuestion = (question: string) => {
    setInputMessage(question);
  };

  return (
    <div className="space-y-6 p-4 pb-20">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">AI Financial Advisor</h1>
        <p className="text-muted-foreground text-lg">Get personalized financial advice and insights</p>
      </div>

      {/* AI Stats Card */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Brain className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-purple-900">Your AI Assistant</h3>
                <p className="text-sm text-purple-700">Always here to help with your financial goals</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-900">AI Powered</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Questions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            Quick Questions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {quickQuestions.map((question, index) => (
              <Button
                key={index}
                variant="outline"
                className="justify-start text-left h-auto p-3"
                onClick={() => handleQuickQuestion(question)}
              >
                <MessageSquare className="w-4 h-4 mr-2 flex-shrink-0" />
                <span className="text-sm">{question}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chat Interface */}
      <Card className="flex flex-col h-[500px]">
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Chat with AI
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-0">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <div className="whitespace-pre-line text-sm">
                    {message.content}
                  </div>
                  <div className={`text-xs mt-1 ${
                    message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-gray-600">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t p-4">
            <div className="flex space-x-2">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about your finances..."
                disabled={isLoading}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isLoading}
                loading={isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                leftIcon={<Send className="w-4 h-4" />}
              >
                Send
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Capabilities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            What I Can Help With
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <BarChart3 className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <h4 className="font-semibold text-blue-900">Budgeting</h4>
              <p className="text-sm text-blue-700">Create and track budgets</p>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <h4 className="font-semibold text-green-900">Goal Setting</h4>
              <p className="text-sm text-green-700">Set and achieve financial goals</p>
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <h4 className="font-semibold text-purple-900">Credit Score</h4>
              <p className="text-sm text-purple-700">Improve your credit score</p>
            </div>
            
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <PiggyBank className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <h4 className="font-semibold text-orange-900">Savings</h4>
              <p className="text-sm text-orange-700">Build your savings</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
