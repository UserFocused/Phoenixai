import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { AIInsight, AIInsightData, InsightType } from "../entities/AIInsight";
import { User, UserData } from "../entities/User";
import { 
  Sparkles, 
  Lightbulb, 
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  BookOpen,
  ChevronRight,
  Star,
  Search,
  RefreshCw
} from "lucide-react";
import { Input } from "./ui/input";
import { useSupabase } from "./SupabaseProvider";
import { AIService } from "../services/ai";

// Use the AIInsightData directly since it now has all the fields we need

export default function InsightsPage() {
  const [insights, setInsights] = useState<AIInsightData[]>([]);
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const supabase = useSupabase();
  const aiService = useMemo(() => new AIService(supabase), [supabase]);

  useEffect(() => {
    loadInsights();
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const loadInsights = async () => {
    try {
      const userData = await User.me();
      const insightsData = await AIInsight.filter(
        { created_by: userData.email }, 
        "-created_date"
      );
      setInsights(insightsData);
    } catch (error) {
      console.error("Error loading insights:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateNewInsights = async () => {
    if (!user?.id || isGenerating) return;
    
    setIsGenerating(true);
    try {
      const aiInsights = await aiService.generateInsights(user.id);
      
      // Convert AI insights to our format and save them
      const newInsights: AIInsightData[] = await Promise.all(
        aiInsights.map(async (aiInsight) => {
          const insightData = {
            insight_type: aiInsight.insight_type as InsightType,
            title: aiInsight.title,
            content: aiInsight.content,
            priority: aiInsight.priority,
            is_read: false,
            created_by: user.email || ""
          };

          // Save to database
          const savedInsight = await AIInsight.create(insightData);
          
          return savedInsight;
        })
      );

      setInsights(prev => [...newInsights, ...prev]);
    } catch (error) {
      console.error("Error generating insights:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMarkAsRead = async (insight: AIInsightData) => {
    try {
      if (insight.id) {
        await AIInsight.markAsRead(insight.id);
        loadInsights();
      }
    } catch (error) {
      console.error("Error marking insight as read:", error);
    }
  };

  const getInsightIcon = (type: string) => {
    const icons: Record<string, React.ComponentType<any>> = {
      opportunity: TrendingUp,
      warning: AlertTriangle,
      recommendation: Lightbulb,
      celebration: Star,
      education: BookOpen
    };
    return icons[type] || Lightbulb;
  };

  const getInsightColor = (type: string) => {
    const colors: Record<string, string> = {
      opportunity: "bg-green-100 text-green-600 border-green-200",
      warning: "bg-orange-100 text-orange-600 border-orange-200", 
      recommendation: "bg-blue-100 text-blue-600 border-blue-200",
      celebration: "bg-purple-100 text-purple-600 border-purple-200",
      education: "bg-indigo-100 text-indigo-600 border-indigo-200"
    };
    return colors[type] || "bg-blue-100 text-blue-600 border-blue-200";
  };

  const getPriorityBadgeColor = (priority: string) => {
    const colors: Record<string, string> = {
      high: "bg-red-100 text-red-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-green-100 text-green-800"
    };
    return colors[priority] || colors.medium;
  };

  const filteredInsights = insights.filter(insight => {
    const matchesFilter = filterType === "all" || insight.insight_type === filterType;
    const matchesSearch = insight.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         insight.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: insights.length,
    unread: insights.filter(i => !i.is_read).length,
    high_priority: insights.filter(i => i.priority === "high").length,
    opportunities: insights.filter(i => i.insight_type === "opportunity").length
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen bg-gray-50 animate-pulse">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="h-32 bg-gray-200 rounded-xl"></div>
            <div className="h-32 bg-gray-200 rounded-xl"></div>
            <div className="h-32 bg-gray-200 rounded-xl"></div>
            <div className="h-32 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="text-center space-y-4"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">AI Insights</h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Personalized recommendations and insights to help you optimize your financial strategy and reach your goals faster.
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card className="shadow-lg border-0">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-sm text-gray-500">Total Insights</p>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-lg border-0">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{stats.unread}</p>
                <p className="text-sm text-gray-500">Unread</p>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-lg border-0">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{stats.high_priority}</p>
                <p className="text-sm text-gray-500">High Priority</p>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-lg border-0">
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{stats.opportunities}</p>
                <p className="text-sm text-gray-500">Opportunities</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters and Search */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.2 }}
          className="flex flex-col md:flex-row gap-4 items-center justify-between"
        >
          <div className="flex flex-wrap gap-2">
            {["all", "opportunity", "recommendation", "warning", "celebration", "education"].map((type) => (
              <Button
                key={type}
                variant={filterType === type ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType(type)}
                className={`${
                  filterType === type 
                    ? "bg-blue-600 hover:bg-blue-700" 
                    : "hover:bg-gray-100"
                }`}
              >
                {type === "all" ? "All" : type.charAt(0).toUpperCase() + type.slice(1)}
              </Button>
            ))}
          </div>
          <div className="flex gap-3">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search insights..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button 
              onClick={generateNewInsights}
              disabled={isGenerating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? "Generating..." : "Generate Insights"}
            </Button>
          </div>
        </motion.div>

        {/* Insights List */}
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          {filteredInsights.length > 0 ? (
            filteredInsights.map((insight, index) => {
              const Icon = getInsightIcon(insight.insight_type);
              return (
                <motion.div
                  key={insight.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`shadow-lg border-0 hover:shadow-xl transition-all duration-300 ${
                    !insight.is_read ? "ring-2 ring-blue-500 ring-opacity-20" : ""
                  }`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getInsightColor(insight.insight_type)}`}>
                            <Icon className="w-6 h-6" />
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <CardTitle className="text-lg font-semibold text-gray-900">
                                {insight.title}
                              </CardTitle>
                              {!insight.is_read && (
                                <Badge variant="default" className="bg-blue-600 text-white text-xs">
                                  New
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={`text-xs ${getPriorityBadgeColor(insight.priority || 'medium')}`}>
                                {insight.priority} priority
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {insight.insight_type}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {new Date(insight.created_date || '').toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        {!insight.is_read && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleMarkAsRead(insight)}
                          >
                            Mark Read
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-gray-700 mb-4 leading-relaxed">{insight.content}</p>
                      {insight.action_items && insight.action_items.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="font-semibold text-gray-900 text-sm">Recommended Actions:</h4>
                          <div className="space-y-2">
                            {insight.action_items.map((action, actionIndex) => (
                              <div 
                                key={actionIndex}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                              >
                                <div className="flex items-center gap-3">
                                  <CheckCircle className="w-4 h-4 text-green-600" />
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">{action.action}</p>
                                    <p className="text-xs text-gray-500">
                                      Impact: {action.estimated_impact} • Difficulty: {action.difficulty}
                                    </p>
                                  </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-gray-400" />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })
          ) : (
            <Card className="shadow-lg border-0">
              <CardContent className="p-12 text-center">
                <Sparkles className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                  {searchTerm || filterType !== "all" ? "No insights found" : "No insights yet"}
                </h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  {searchTerm || filterType !== "all" 
                    ? "Try adjusting your search or filters to find what you're looking for."
                    : "Generate your first AI-powered insights to get personalized financial recommendations."
                  }
                </p>
                <Button 
                  onClick={generateNewInsights}
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={isGenerating}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
                  {isGenerating ? "Generating..." : "Generate Your First Insights"}
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}
