import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, UserData } from "../../entities/User";
import { FinancialGoal, FinancialGoalData } from "../../entities/FinancialGoal";
import { AIInsight, AIInsightData } from "../../entities/AIInsight";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { 
  Plus, 
  TrendingUp, 
  Target, 
  Calendar,
  ChevronRight,
  Sparkles,
  Award,
  ArrowUp,
  Brain
} from "lucide-react";
import PhoenixScoreCircle from "../phoenix/PhoenixScoreCircle";
import OnboardingFlow from "../onboarding/OnboardingFlow";
import { useSupabase } from "../SupabaseProvider";
import { AIService } from "../../services/ai";

export default function Dashboard() {
  const [user, setUser] = useState<UserData | null>(null);
  const [goals, setGoals] = useState<FinancialGoalData[]>([]);
  const [insights, setInsights] = useState<AIInsightData[]>([]);
  const [aiRecommendation, setAiRecommendation] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingRecommendation, setIsGeneratingRecommendation] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const supabase = useSupabase();
  const aiService = useMemo(() => new AIService(supabase), [supabase]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      
      if (!userData.onboarding_completed) {
        setShowOnboarding(true);
        setIsLoading(false);
        return;
      }
      
      const [goalsData, insightsData] = await Promise.all([
        FinancialGoal.filter({ created_by: userData.email, status: "active" }, "-created_date", 5),
        AIInsight.filter({ created_by: userData.email, is_read: false }, "-created_date", 3)
      ]);
      
      setGoals(goalsData);
      setInsights(insightsData);

      // Generate AI recommendation for dashboard
      if (userData.id) {
        generateDashboardRecommendation(userData.id);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateDashboardRecommendation = async (userId: string) => {
    try {
      setIsGeneratingRecommendation(true);
      const recommendation = await aiService.generateDashboardRecommendations(userId);
      setAiRecommendation(recommendation.message);
    } catch (error) {
      console.error("Error generating dashboard recommendation:", error);
      setAiRecommendation("Welcome to Phoenix Wealth Builder! Connect your accounts to get personalized insights.");
    } finally {
      setIsGeneratingRecommendation(false);
    }
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    loadDashboardData();
  };

  if (showOnboarding) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen bg-gray-50 animate-pulse">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-32 bg-gray-200 rounded-xl"></div>
              <div className="h-64 bg-gray-200 rounded-xl"></div>
            </div>
            <div className="h-96 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  const welcomeMessage = () => {
    if (!user) return "Welcome back!";
    
    if (user.persona_type === "starter") {
      return `Welcome, ${user.full_name?.split(' ')[0] || 'Phoenix Builder'}! Let's build your foundation.`;
    } else if (user.persona_type === "momentum") {
      return `Hey ${user.full_name?.split(' ')[0] || 'Wealth Builder'}! Time to accelerate your progress.`;
    } else {
      return `Good day, ${user.full_name?.split(' ')[0] || 'Phoenix Master'}! Ready to optimize your wealth?`;
    }
  };



  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            {welcomeMessage()}
          </h1>
          <p className="text-gray-600">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-gradient-to-r from-blue-600 to-blue-700 border-0 text-white shadow-xl">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Ready to grow your wealth?</h3>
                      <p className="text-blue-100">Take action to improve your Phoenix Score</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <Link to={createPageUrl("Goals")}>
                        <Button variant="secondary" className="bg-white text-blue-600 hover:bg-blue-50">
                          <Plus className="w-4 h-4 mr-2" />
                          Set Goal
                        </Button>
                      </Link>
                      <Link to={createPageUrl("Insights")}>
                        <Button variant="outline" className="border-blue-400 text-white hover:bg-blue-600">
                          <Sparkles className="w-4 h-4 mr-2" />
                          Get Insights
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* AI Recommendation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="shadow-lg border-0 bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <Brain className="w-4 h-4 text-purple-600" />
                    </div>
                    <CardTitle className="text-lg font-bold text-gray-900">AI Recommendation</CardTitle>
                    {isGeneratingRecommendation && (
                      <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  {aiRecommendation ? (
                    <div className="space-y-3">
                      <p className="text-gray-700 leading-relaxed">{aiRecommendation}</p>
                      <div className="flex gap-2">
                        <Link to={createPageUrl("Insights")}>
                          <Button variant="outline" size="sm" className="border-purple-200 text-purple-700 hover:bg-purple-50">
                            <Sparkles className="w-4 h-4 mr-2" />
                            Get More Insights
                          </Button>
                        </Link>
                        <Link to={createPageUrl("AI")}>
                          <Button variant="outline" size="sm" className="border-purple-200 text-purple-700 hover:bg-purple-50">
                            <Brain className="w-4 h-4 mr-2" />
                            Ask AI
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                      <p className="text-sm text-gray-600">Generating personalized recommendation...</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Goals Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-bold text-gray-900">Your Goals</CardTitle>
                    <Link to={createPageUrl("Goals")}>
                      <Button variant="outline" size="sm">
                        View All
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {goals.length > 0 ? (
                    <div className="space-y-4">
                      {goals.slice(0, 3).map((goal, index) => {
                        const progress = (goal.current_amount / goal.target_amount) * 100;
                        return (
                          <motion.div
                            key={goal.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + index * 0.1 }}
                            className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors cursor-pointer"
                          >
                            <div className="flex justify-between items-center mb-2">
                              <h4 className="font-medium text-gray-900">{goal.title}</h4>
                              <Badge variant="outline" className="text-xs">
                                {goal.goal_type || 'General'}
                              </Badge>
                            </div>
                            <div className="flex justify-between items-center mb-3">
                              <span className="text-sm text-gray-600">
                                ${goal.current_amount.toLocaleString()} / ${goal.target_amount.toLocaleString()}
                              </span>
                              <span className="text-sm font-medium text-gray-900">
                                {Math.round(progress)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${Math.min(progress, 100)}%` }}
                              ></div>
                            </div>
                            {goal.target_date && (
                              <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                                <Calendar className="w-3 h-3" />
                                <span>Due {new Date(goal.target_date).toLocaleDateString()}</span>
                              </div>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No goals yet</h3>
                      <p className="text-gray-600 mb-4">Start by setting your first financial goal</p>
                      <Link to={createPageUrl("Goals")}>
                        <Button>
                          <Plus className="w-4 h-4 mr-2" />
                          Create Goal
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* AI Insights */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-blue-600" />
                      AI Insights
                    </CardTitle>
                    <Link to={createPageUrl("Insights")}>
                      <Button variant="outline" size="sm">
                        View All
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {insights.length > 0 ? (
                    <div className="space-y-4">
                      {insights.map((insight, index) => (
                        <motion.div
                          key={insight.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.4 + index * 0.1 }}
                          className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium text-gray-900">{insight.title}</h4>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                insight.priority === 'high' ? 'border-red-200 text-red-700' :
                                insight.priority === 'medium' ? 'border-yellow-200 text-yellow-700' :
                                'border-green-200 text-green-700'
                              }`}
                            >
                              {insight.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{insight.content}</p>
                          <div className="flex justify-between items-center">
                            <Badge variant="secondary" className="text-xs">
                              {insight.insight_type}
                            </Badge>
                            <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                              Read More
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No insights yet</h3>
                      <p className="text-gray-600 mb-4">Connect your accounts to get personalized insights</p>
                      <Link to={createPageUrl("Accounts")}>
                        <Button>
                          <Plus className="w-4 h-4 mr-2" />
                          Connect Account
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Phoenix Score */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="shadow-lg border-0">
                <CardHeader className="text-center">
                  <CardTitle className="text-lg font-bold text-gray-900">Phoenix Score</CardTitle>
                  <p className="text-sm text-gray-600">Your financial health score</p>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="flex justify-center mb-4">
                    <PhoenixScoreCircle score={75} size={120} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Current Score</span>
                      <span className="font-medium">75</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Last Updated</span>
                      <span className="font-medium">Today</span>
                    </div>
                  </div>
                  <Button className="w-full mt-4" variant="outline">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-gray-900">Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <ArrowUp className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Total Savings</p>
                        <p className="text-xs text-gray-600">This month</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-green-600">$2,450</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Target className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Active Goals</p>
                        <p className="text-xs text-gray-600">In progress</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-blue-600">{goals.length}</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <Award className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Achievements</p>
                        <p className="text-xs text-gray-600">This week</p>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-purple-600">3</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-gray-900">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Goal milestone reached</p>
                        <p className="text-xs text-gray-600">Emergency fund - 50% complete</p>
                      </div>
                      <span className="text-xs text-gray-500">2h ago</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">New insight available</p>
                        <p className="text-xs text-gray-600">Spending pattern analysis</p>
                      </div>
                      <span className="text-xs text-gray-500">5h ago</span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Account connected</p>
                        <p className="text-xs text-gray-600">Chase Bank account added</p>
                      </div>
                      <span className="text-xs text-gray-500">1d ago</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}