import React from 'react';
import { motion } from 'framer-motion';
import { Progress } from '@/components/ui/progress';
import { 
  PiggyBank, 
  TrendingUp, 
  CreditCard, 
  Target 
} from 'lucide-react';

interface ScoreBreakdownProps {
  breakdown: {
    savings_score: number;
    investment_score: number;
    debt_score: number;
    goal_progress_score: number;
  };
}

const ScoreBreakdown: React.FC<ScoreBreakdownProps> = ({ breakdown }) => {
  const categories = [
    {
      name: 'Savings',
      score: breakdown.savings_score,
      icon: PiggyBank,
      color: 'bg-green-500',
      description: 'Emergency fund & savings rate'
    },
    {
      name: 'Investment',
      score: breakdown.investment_score,
      icon: TrendingUp,
      color: 'bg-blue-500',
      description: 'Portfolio diversification & returns'
    },
    {
      name: 'Debt',
      score: breakdown.debt_score,
      icon: CreditCard,
      color: 'bg-orange-500',
      description: 'Debt management & credit score'
    },
    {
      name: 'Goals',
      score: breakdown.goal_progress_score,
      icon: Target,
      color: 'bg-purple-500',
      description: 'Financial goal achievement'
    }
  ];

  const totalScore = Object.values(breakdown).reduce((sum, score) => sum + score, 0);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Score Breakdown</h3>
        <div className="space-y-4">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 ${category.color} rounded-lg flex items-center justify-center`}>
                    <category.icon className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{category.name}</p>
                    <p className="text-xs text-gray-500">{category.description}</p>
                  </div>
                </div>
                <span className="font-bold text-gray-900">{category.score}</span>
              </div>
              <Progress 
                value={(category.score / 100) * 100} 
                className="h-2"
              />
            </motion.div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-gray-900">Total Score</span>
          <span className="text-2xl font-bold text-gray-900">{totalScore}</span>
        </div>
        <div className="mt-2 text-sm text-gray-500">
          Based on your financial data and goals
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">How it's calculated</h4>
        <div className="text-sm text-blue-800 space-y-1">
          <p>• Savings: 30% of total score</p>
          <p>• Investment: 35% of total score</p>
          <p>• Debt: 20% of total score</p>
          <p>• Goals: 15% of total score</p>
        </div>
      </div>
    </div>
  );
};

export default ScoreBreakdown;
