import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, UserData } from "../../entities/User";
import { PhoenixScoreHistory, PhoenixScoreHistoryData } from "../../entities/PhoenixScoreHistory";
import { 
  TrendingUp, 
  Award, 
  Lightbulb,
  ArrowUp,
  ArrowDown,
  ChevronRight
} from "lucide-react";
import PhoenixScoreCircle from "./PhoenixScoreCircle";
import ScoreBreakdown from "./ScoreBreakdown";

export default function PhoenixScorePage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [scoreHistory, setScoreHistory] = useState<PhoenixScoreHistoryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadScoreData();
  }, []);

  const loadScoreData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      
      const historyData = await PhoenixScoreHistory.filter(
        { created_by: userData.email }, 
        "-created_date", 
        10
      );
      setScoreHistory(historyData);
    } catch (error) {
      console.error("Error loading score data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTierInfo = (score: number) => {
    if (score >= 801) return { 
      tier: "Phoenix Master", 
      color: "text-purple-600", 
      bgColor: "bg-purple-100", 
      gradient: "from-purple-500 to-indigo-600",
      description: "Elite wealth optimization mastery"
    };
    if (score >= 601) return { 
      tier: "Wealth Accelerator", 
      color: "text-green-600", 
      bgColor: "bg-green-100",
      gradient: "from-green-500 to-emerald-500",
      description: "Advanced wealth building strategies"
    };
    if (score >= 401) return { 
      tier: "Momentum Builder", 
      color: "text-blue-600", 
      bgColor: "bg-blue-100",
      gradient: "from-blue-500 to-indigo-500",
      description: "Building steady financial progress"
    };
    return { 
      tier: "Foundation Builder", 
      color: "text-orange-600", 
      bgColor: "bg-orange-100",
      gradient: "from-orange-500 to-red-500",
      description: "Establishing financial foundation"
    };
  };

  const getScoreChange = () => {
    if (scoreHistory.length < 2) return { change: 0, direction: "neutral" as const };
    
    const current = scoreHistory[0]?.score || user?.phoenix_score || 0;
    const previous = scoreHistory[1]?.score || 0;
    const change = current - previous;
    
    return {
      change: Math.abs(change),
      direction: change > 0 ? "up" as const : change < 0 ? "down" as const : "neutral" as const
    };
  };

  const mockScoreBreakdown = {
    savings_score: Math.round((user?.phoenix_score || 0) * 0.3),
    investment_score: Math.round((user?.phoenix_score || 0) * 0.35),
    debt_score: Math.round((user?.phoenix_score || 0) * 0.2),
    goal_progress_score: Math.round((user?.phoenix_score || 0) * 0.15)
  };

  const improvementSuggestions = [
    {
      area: "Emergency Fund",
      suggestion: "Build 3-6 months of expenses in savings",
      potential_impact: 45,
      difficulty: "Medium",
      icon: "💰"
    },
    {
      area: "Investment Diversification",
      suggestion: "Diversify portfolio across asset classes",
      potential_impact: 35,
      difficulty: "Easy",
      icon: "📈"
    },
    {
      area: "Debt Optimization",
      suggestion: "Pay down high-interest debt first",
      potential_impact: 25,
      difficulty: "Hard",
      icon: "💳"
    },
    {
      area: "Goal Setting",
      suggestion: "Set specific, measurable financial goals",
      potential_impact: 20,
      difficulty: "Easy",
      icon: "🎯"
    }
  ];

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen bg-gray-50 animate-pulse">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 rounded-xl"></div>
            <div className="h-96 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  const tierInfo = getTierInfo(user?.phoenix_score || 0);
  const scoreChange = getScoreChange();

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Your Phoenix Score
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Your comprehensive financial health indicator. Track your progress, understand your strengths, 
            and discover opportunities to build wealth.
          </p>
        </motion.div>

        {/* Main Score Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="shadow-xl border-0 bg-gradient-to-br from-white to-gray-50">
            <CardContent className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div className="text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start gap-4 mb-6">
                    <PhoenixScoreCircle 
                      score={user?.phoenix_score || 0} 
                      size="large"
                      showAnimation={false}
                    />
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className={`${tierInfo.bgColor} ${tierInfo.color} border-0 px-3 py-1`}>
                          <Award className="w-4 h-4 mr-1" />
                          {tierInfo.tier}
                        </Badge>
                        {scoreChange.direction !== "neutral" && (
                          <div className={`flex items-center gap-1 text-sm font-medium ${
                            scoreChange.direction === "up" ? "text-green-600" : "text-red-600"
                          }`}>
                            {scoreChange.direction === "up" ? (
                              <ArrowUp className="w-4 h-4" />
                            ) : (
                              <ArrowDown className="w-4 h-4" />
                            )}
                            {scoreChange.change} points
                          </div>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm">{tierInfo.description}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="text-left">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Score Range</h3>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                          <span>Foundation (0-400)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                          <span>Momentum (401-600)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span>Accelerator (601-800)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                          <span>Master (801-1000)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <ScoreBreakdown breakdown={mockScoreBreakdown} />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tabs Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs defaultValue="improvements" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 bg-white border border-gray-200 shadow-sm">
              <TabsTrigger value="improvements" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                Improvements
              </TabsTrigger>
              <TabsTrigger value="history" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                History
              </TabsTrigger>
              <TabsTrigger value="insights" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                Insights
              </TabsTrigger>
            </TabsList>

            {/* Improvement Suggestions */}
            <TabsContent value="improvements" className="space-y-4">
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-600" />
                    Ways to Improve Your Score
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {improvementSuggestions.map((suggestion, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-4">
                          <div className="text-2xl">{suggestion.icon}</div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{suggestion.area}</h4>
                            <p className="text-sm text-gray-600">{suggestion.suggestion}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-green-600 font-semibold">+{suggestion.potential_impact}</span>
                            <ArrowUp className="w-4 h-4 text-green-600" />
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {suggestion.difficulty}
                          </Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Score History */}
            <TabsContent value="history" className="space-y-4">
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Score History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {scoreHistory.length > 0 ? (
                    <div className="space-y-4">
                      {scoreHistory.map((entry, index) => (
                        <motion.div
                          key={entry.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className="flex items-center justify-between p-4 border border-gray-200 rounded-xl"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="font-bold text-blue-600 text-lg">{entry.score}</span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{entry.tier_level} Tier</p>
                              <p className="text-sm text-gray-500">
                                {new Date(entry.created_date || '').toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-gray-400" />
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No History Yet</h3>
                      <p className="text-gray-500">Your score history will appear here as you make progress</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Insights */}
            <TabsContent value="insights" className="space-y-4">
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-gray-900">Score Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                      <h4 className="font-semibold text-blue-900 mb-2">Your Strongest Area</h4>
                      <p className="text-blue-800">
                        Investment portfolio showing strong diversification and growth potential. 
                        Keep up the excellent work with your long-term strategy!
                      </p>
                    </div>
                    
                    <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
                      <h4 className="font-semibold text-orange-900 mb-2">Area for Improvement</h4>
                      <p className="text-orange-800">
                        Emergency savings could use attention. Building 6 months of expenses 
                        would significantly boost your financial security score.
                      </p>
                    </div>
                    
                    <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                      <h4 className="font-semibold text-green-900 mb-2">Next Milestone</h4>
                      <p className="text-green-800">
                        You're {Math.max(0, (Math.ceil((user?.phoenix_score || 0) / 100) * 100) - (user?.phoenix_score || 0))} points away from the next tier. 
                        Focus on debt reduction and goal completion to get there faster.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
