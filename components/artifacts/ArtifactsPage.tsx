import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { User, UserData } from "../../entities/User";
import { 
  FileText, 
  Download,
  Star,
  Search,
  Sparkles,
  TrendingUp,
  Calculator,
  PieChart,
  Target,
  Shield
} from "lucide-react";
import ArtifactCard from "./ArtifactCard";
import GenerateArtifactModal from "./GenerateArtifactModal";
import ArtifactViewModal from "./ArtifactViewModal";
import { useSupabase } from "../SupabaseProvider";
import { AIService } from "../../services/ai";

// Mock data interfaces until entities are created
interface WealthArtifact {
  id: string;
  title: string;
  artifact_type: 'financial_plan' | 'investment_analysis' | 'budget_report' | 'tax_strategy' | 'debt_payoff_plan' | 'retirement_projection';
  content: any;
  generated_by: string;
  generation_prompt: string;
  tags: string[];
  is_favorite: boolean;
  download_count: number;
  created_by: string;
  created_date: string;
}

export default function ArtifactsPage() {
  const [artifacts, setArtifacts] = useState<WealthArtifact[]>([]);
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedArtifact, setSelectedArtifact] = useState<WealthArtifact | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const supabase = useSupabase();
  const aiService = useMemo(() => new AIService(supabase), [supabase]);

  useEffect(() => {
    loadArtifacts();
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

  const loadArtifacts = async () => {
    try {
      const userData = await User.me();
      
      // Mock data for now - replace with actual entity calls when available
      const mockArtifacts: WealthArtifact[] = [
        {
          id: "1",
          title: "Comprehensive Financial Plan",
          artifact_type: "financial_plan",
          content: {
            executive_summary: "A personalized financial roadmap designed to optimize your wealth building journey.",
            current_situation: "Based on your Phoenix Score and financial profile analysis.",
            recommendations: [
              {
                title: "Emergency Fund Optimization",
                description: "Increase emergency fund to 6 months of expenses",
                priority: "high",
                timeline: "3 months"
              }
            ],
            implementation_timeline: "6-12 month strategic implementation plan",
            expected_outcomes: "Projected 25% improvement in Phoenix Score",
            key_metrics: ["Phoenix Score", "Net Worth", "Debt-to-Income Ratio"]
          },
          generated_by: "openai",
          generation_prompt: "Create a comprehensive financial plan...",
          tags: ["financial_plan", "momentum", "score_500"],
          is_favorite: true,
          download_count: 3,
          created_by: userData.email,
          created_date: new Date().toISOString()
        },
        {
          id: "2",
          title: "Investment Portfolio Analysis",
          artifact_type: "investment_analysis",
          content: {
            executive_summary: "Strategic investment recommendations based on your risk profile and goals.",
            current_situation: "Analysis of current investment allocation and opportunities.",
            recommendations: [
              {
                title: "Diversification Strategy",
                description: "Rebalance portfolio for better risk-adjusted returns",
                priority: "medium",
                timeline: "1 month"
              }
            ],
            implementation_timeline: "Immediate actions with quarterly reviews",
            expected_outcomes: "Improved portfolio performance and reduced volatility",
            key_metrics: ["Portfolio Return", "Risk Metrics", "Asset Allocation"]
          },
          generated_by: "openai",
          generation_prompt: "Analyze optimal investment strategies...",
          tags: ["investment_analysis", "momentum", "score_500"],
          is_favorite: false,
          download_count: 1,
          created_by: userData.email,
          created_date: new Date(Date.now() - 86400000).toISOString()
        }
      ];

      setArtifacts(mockArtifacts);
    } catch (error) {
      console.error("Error loading artifacts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateArtifact = async (artifactType: string, customPrompt: string | null = null) => {
    setIsGenerating(true);
    
    try {
      let basePrompt = customPrompt;
      
      if (!basePrompt) {
        // Generate default prompts based on artifact type
        const prompts: Record<string, string> = {
          financial_plan: `Create a comprehensive financial plan for a user with Phoenix Score ${user?.phoenix_score || 500} and persona type ${user?.persona_type || 'starter'}. Include specific actionable steps, timeline, and expected outcomes.`,
          investment_analysis: `Analyze optimal investment strategies for a ${user?.persona_type || 'starter'} investor. Consider their Phoenix Score of ${user?.phoenix_score || 500} and provide specific recommendations for asset allocation, risk management, and growth potential.`,
          budget_report: `Create a detailed budget analysis and optimization report. Include spending categories, savings opportunities, and a month-by-month action plan to improve financial efficiency by at least 15%.`,
          tax_strategy: `Develop a comprehensive tax optimization strategy focusing on legal ways to minimize tax liability, maximize deductions, and improve after-tax returns on investments.`,
          debt_payoff_plan: `Create a strategic debt elimination plan using both avalanche and snowball methods. Calculate interest savings, payoff timelines, and provide motivation milestones.`,
          retirement_projection: `Generate a detailed retirement planning analysis with multiple scenarios, required savings rates, and specific action steps to achieve financial independence.`
        };
        
        basePrompt = prompts[artifactType] || `Create a ${artifactType} analysis with specific recommendations.`;
      }

      // Instruct the model to return STRICT JSON we can parse
      const structuredPrompt = `${basePrompt}

Respond ONLY with a single valid JSON object matching this TypeScript-like schema; do not include code fences or commentary.
{
  "title": string,
  "executive_summary": string,
  "current_situation": string,
  "recommendations": Array<{ "title": string, "description": string, "priority": "high" | "medium" | "low", "timeline": string }>,
  "implementation_timeline": string,
  "expected_outcomes": string,
  "key_metrics": string[]
}`;

      const raw = await aiService.generateRaw(structuredPrompt);

      // Some models wrap JSON in fences; attempt to clean
      const cleaned = raw.trim().replace(/^```[a-zA-Z]*\n?/, '').replace(/```\s*$/, '');

      let parsed: any;
      try {
        parsed = JSON.parse(cleaned);
      } catch (e) {
        // If still not JSON, create a minimal fallback
        parsed = {
          title: `${artifactType.split('_').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')} Report`,
          executive_summary: cleaned,
          current_situation: '',
          recommendations: [],
          implementation_timeline: '',
          expected_outcomes: '',
          key_metrics: []
        };
      }

      // Create the artifact record from AI output
      const newArtifact: WealthArtifact = {
        id: Date.now().toString(),
        title: parsed.title || `${artifactType} Report`,
        artifact_type: artifactType as WealthArtifact['artifact_type'],
        content: parsed,
        generated_by: "openai",
        generation_prompt: basePrompt,
        tags: [artifactType, user?.persona_type || 'starter', `score_${Math.floor((user?.phoenix_score || 500) / 100) * 100}`],
        is_favorite: false,
        download_count: 0,
        created_by: user?.email || "",
        created_date: new Date().toISOString()
      };

      setArtifacts(prev => [newArtifact, ...prev]);
      setShowGenerateModal(false);
      
    } catch (error) {
      console.error("Error generating artifact:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleViewArtifact = (artifact: WealthArtifact) => {
    setSelectedArtifact(artifact);
    setShowViewModal(true);
  };

  const handleDownload = async (artifact: WealthArtifact) => {
    try {
      // Increment download count
      const updatedArtifact = { ...artifact, download_count: (artifact.download_count || 0) + 1 };
      setArtifacts(prev => prev.map(a => a.id === artifact.id ? updatedArtifact : a));
      
      // Generate comprehensive document content
      const content = `
# ${artifact.title}

*Generated by Phoenix Wealth Builder AI on ${new Date().toLocaleDateString()}*

---

## Executive Summary
${artifact.content?.executive_summary || 'Generated by Phoenix Wealth Builder AI based on your financial profile and goals.'}

## Current Situation Analysis
${artifact.content?.current_situation || 'Analysis based on your current financial standing, Phoenix Score, and connected account data.'}

## Recommendations
${artifact.content?.recommendations?.map((rec: any, i: number) => `
### ${i + 1}. ${rec.title} (Priority: ${rec.priority})
${rec.description}

**Timeline:** ${rec.timeline}
**Expected Impact:** Significant improvement to your financial health
`).join('\n') || 'Specific recommendations based on your Phoenix Score and financial goals'}

## Implementation Timeline
${artifact.content?.implementation_timeline || 'Step-by-step timeline for implementing these recommendations over the next 6-12 months.'}

## Expected Outcomes
${artifact.content?.expected_outcomes || 'Projected improvements to your Phoenix Score and overall financial health based on successful implementation.'}

## Key Metrics to Track
${artifact.content?.key_metrics?.map((metric: string, i: number) => `${i + 1}. ${metric}`).join('\n') || `
1. Phoenix Score improvement
2. Net worth growth
3. Debt-to-income ratio
4. Emergency fund coverage
5. Investment portfolio performance`}

---

**About Phoenix Wealth Builder**
This document was generated using advanced AI to provide personalized financial guidance based on your unique situation. Review regularly and adjust as your circumstances change.

For questions or updates, visit your Phoenix Wealth Builder dashboard.
      `;
      
      // Create and download file
      const blob = new Blob([content], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${artifact.title.replace(/[^a-zA-Z0-9]/g, '_')}_Phoenix_Wealth_Builder.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error("Error downloading artifact:", error);
    }
  };

  const handleToggleFavorite = async (artifact: WealthArtifact) => {
    try {
      const updatedArtifact = { ...artifact, is_favorite: !artifact.is_favorite };
      setArtifacts(prev => prev.map(a => a.id === artifact.id ? updatedArtifact : a));
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const getArtifactIcon = (type: string) => {
    const icons: Record<string, any> = {
      financial_plan: FileText,
      investment_analysis: TrendingUp,
      budget_report: Calculator,
      tax_strategy: PieChart,
      debt_payoff_plan: Target,
      retirement_projection: Shield
    };
    return icons[type] || FileText;
  };

  const filteredArtifacts = artifacts.filter(artifact => {
    const matchesSearch = artifact.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         artifact.content?.executive_summary?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "all" || artifact.artifact_type === filterType;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: artifacts.length,
    favorites: artifacts.filter(a => a.is_favorite).length,
    downloads: artifacts.reduce((sum, a) => sum + (a.download_count || 0), 0),
    recent: artifacts.filter(a => {
      const created = new Date(a.created_date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return created > weekAgo;
    }).length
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
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Wealth Artifacts</h1>
            <p className="text-gray-600 mt-1">AI-generated financial documents and strategies</p>
          </div>
          <Button 
            onClick={() => setShowGenerateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 shadow-lg"
            disabled={isGenerating}
          >
            <Sparkles className="w-5 h-5 mr-2" />
            {isGenerating ? "Generating..." : "Generate New Artifact"}
          </Button>
        </motion.div>

        {/* Stats Cards - Apple HIG Compliant */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Artifacts</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Favorites</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stats.favorites}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center">
                    <Star className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Downloads</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stats.downloads}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center">
                    <Download className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-all duration-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">This Week</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stats.recent}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col md:flex-row gap-4 items-center justify-between"
        >
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search artifacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            {["all", "financial_plan", "investment_analysis", "budget_report", "tax_strategy", "debt_payoff_plan", "retirement_projection"].map((type) => (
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
                {type === "all" ? "All" : type.split('_').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Artifacts Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {filteredArtifacts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredArtifacts.map((artifact, index) => (
                <motion.div
                  key={artifact.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ArtifactCard
                    artifact={artifact}
                    onView={() => handleViewArtifact(artifact)}
                    onDownload={() => handleDownload(artifact)}
                    onToggleFavorite={() => handleToggleFavorite(artifact)}
                    icon={getArtifactIcon(artifact.artifact_type)}
                  />
                </motion.div>
              ))}
            </div>
          ) : (
            <Card className="shadow-lg border-0">
              <CardContent className="p-12 text-center">
                <FileText className="w-24 h-24 text-gray-300 mx-auto mb-6" />
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                  {searchTerm || filterType !== "all" ? "No artifacts found" : "No artifacts yet"}
                </h3>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  {searchTerm || filterType !== "all" 
                    ? "Try adjusting your search or filters to find what you're looking for."
                    : "Generate your first AI-powered financial document to get personalized insights and strategies."
                  }
                </p>
                <Button 
                  onClick={() => setShowGenerateModal(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={isGenerating}
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Your First Artifact
                </Button>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* View Modal */}
        <ArtifactViewModal
          artifact={selectedArtifact}
          isOpen={showViewModal}
          onClose={() => {
            setShowViewModal(false);
            setSelectedArtifact(null);
          }}
          onDownload={() => selectedArtifact && handleDownload(selectedArtifact)}
          onToggleFavorite={() => selectedArtifact && handleToggleFavorite(selectedArtifact)}
        />

        {/* Generate Modal */}
        {showGenerateModal && (
          <GenerateArtifactModal
            onGenerate={handleGenerateArtifact}
            onCancel={() => setShowGenerateModal(false)}
            isGenerating={isGenerating}
          />
        )}
      </div>
    </div>
  );
}
