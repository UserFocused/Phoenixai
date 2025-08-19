import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Download, 
  Star,
  Calendar,
  Sparkles,
  Eye
} from 'lucide-react';
import { motion } from "framer-motion";

interface GenericArtifact {
  id?: string;
  title?: string;
  artifact_type?: string;
  content?: any;
  generated_by?: string;
  generation_prompt?: string;
  tags?: string[];
  is_favorite?: boolean;
  download_count?: number;
  created_by?: string;
  created_date?: string;
}

interface ArtifactCardProps {
  artifact: GenericArtifact;
  onDownload: () => void;
  onToggleFavorite: () => void;
  onView: () => void;
  icon: any;
}

export default function ArtifactCard({ 
  artifact, 
  onDownload, 
  onToggleFavorite,
  onView,
  icon: Icon 
}: ArtifactCardProps) {
  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      financial_plan: "bg-blue-100 text-blue-600",
      investment_analysis: "bg-purple-100 text-purple-600",
      budget_report: "bg-green-100 text-green-600",
      tax_strategy: "bg-orange-100 text-orange-600",
      debt_payoff_plan: "bg-red-100 text-red-600",
      retirement_projection: "bg-indigo-100 text-indigo-600"
    };
    return colors[type] || "bg-gray-100 text-gray-600";
  };

  const formatType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="bg-white border-0 shadow-sm hover:shadow-lg transition-all duration-300 h-full">
        <CardHeader className="p-6 pb-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3 flex-1">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${getTypeColor(artifact.artifact_type || "")}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2 leading-tight">
                  {artifact.title}
                </CardTitle>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleFavorite}
              className={`w-8 h-8 flex-shrink-0 ml-2 ${artifact.is_favorite ? 'text-yellow-500' : 'text-gray-400'}`}
            >
              <Star className={`w-4 h-4 ${artifact.is_favorite ? 'fill-current' : ''}`} />
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge className={`text-xs px-2 py-1 ${getTypeColor(artifact.artifact_type || "")}`}>
              {formatType(artifact.artifact_type || "")}
            </Badge>
            {artifact.generated_by === "mistral_ai" && (
              <Badge variant="outline" className="text-xs flex items-center gap-1 px-2 py-1">
                <Sparkles className="w-3 h-3" />
                AI Generated
              </Badge>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="p-6 pt-0 space-y-4">
          <div>
            <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed">
              {artifact.content?.executive_summary || 
               "AI-generated financial analysis and recommendations tailored to your specific situation."}
            </p>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500 py-2 border-t border-gray-100">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(artifact.created_date || "").toLocaleDateString()}
            </div>
            {(artifact.download_count || 0) > 0 && (
              <div className="flex items-center gap-1">
                <Download className="w-3 h-3" />
                {artifact.download_count} downloads
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onView}
              className="flex-1 h-10 flex items-center justify-center gap-2 hover:bg-gray-50"
            >
              <Eye className="w-4 h-4" />
              View
            </Button>
            <Button
              size="sm"
              onClick={onDownload}
              className="flex-1 h-10 bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </Button>
          </div>

          {artifact.tags && artifact.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-2">
              {artifact.tags.slice(0, 3).map((tag, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-xs"
                >
                  {tag}
                </span>
              ))}
              {artifact.tags.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-xs">
                  +{artifact.tags.length - 3} more
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
