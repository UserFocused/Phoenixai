
import { Progress } from '../ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ScoreFactorProps {
  label: string;
  value: number;
  maxValue: number;
  trend?: 'up' | 'down' | 'neutral';
}

function ScoreFactor({ label, value, maxValue, trend }: ScoreFactorProps) {
  const percentage = (value / maxValue) * 100;
  
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-400';

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className="flex items-center gap-1">
          <TrendIcon className={`w-3 h-3 ${trendColor}`} />
          <span className="text-sm">{value}/{maxValue}</span>
        </div>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
}

interface FinancialScoreDisplayProps {
  score: number;
  maxScore?: number;
  factors: {
    rentPayments: number;
    incomeConsistency: number;
    utilityPayments: number;
    savingsVelocity: number;
  };
}

export function FinancialScoreDisplay({ 
  score, 
  maxScore = 1000, 
  factors 
}: FinancialScoreDisplayProps) {
  const scorePercentage = (score / maxScore) * 100;
  
  // Determine score color based on percentage
  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    if (percentage >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreLabel = (percentage: number) => {
    if (percentage >= 80) return 'Excellent';
    if (percentage >= 60) return 'Good';
    if (percentage >= 40) return 'Fair';
    return 'Building';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Financial Readiness Score</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main Score Display */}
        <div className="text-center space-y-2">
          <div className="relative w-32 h-32 mx-auto">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              {/* Progress circle */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${scorePercentage * 2.51} 251`}
                className={getScoreColor(scorePercentage)}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-bold ${getScoreColor(scorePercentage)}`}>
                {score}
              </span>
              <span className="text-xs text-muted-foreground">/ {maxScore}</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className={`font-medium ${getScoreColor(scorePercentage)}`}>
              {getScoreLabel(scorePercentage)}
            </p>
            <p className="text-sm text-muted-foreground">
              Your financial readiness is {getScoreLabel(scorePercentage).toLowerCase()}
            </p>
          </div>
        </div>

        {/* Score Factors Breakdown */}
        <div className="space-y-4">
          <h4 className="font-medium">Score Breakdown</h4>
          <div className="space-y-3">
            <ScoreFactor
              label="Rent Payment History"
              value={factors.rentPayments}
              maxValue={250}
              trend="up"
            />
            <ScoreFactor
              label="Income Consistency"
              value={factors.incomeConsistency}
              maxValue={250}
              trend="neutral"
            />
            <ScoreFactor
              label="Utility Payment History"
              value={factors.utilityPayments}
              maxValue={250}
              trend="up"
            />
            <ScoreFactor
              label="Savings Velocity"
              value={factors.savingsVelocity}
              maxValue={250}
              trend="down"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}