import React from 'react';
import { motion } from 'framer-motion';

interface PhoenixScoreCircleProps {
  score: number;
  size?: number | "large";
  strokeWidth?: number;
  className?: string;
  showAnimation?: boolean;
}

const PhoenixScoreCircle: React.FC<PhoenixScoreCircleProps> = ({
  score,
  size = 120,
  strokeWidth = 8,
  className = '',
  showAnimation = true
}) => {
  const actualSize = size === "large" ? 160 : size;
  const radius = (actualSize - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = Math.min(Math.max(score, 0), 100);
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981'; // green-500
    if (score >= 60) return '#3B82F6'; // blue-500
    if (score >= 40) return '#F59E0B'; // amber-500
    return '#EF4444'; // red-500
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  return (
    <div className={`relative ${className}`}>
      <svg
        width={actualSize}
        height={actualSize}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={actualSize / 2}
          cy={actualSize / 2}
          r={radius}
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          fill="none"
        />
        
        {/* Progress circle */}
        <motion.circle
          cx={actualSize / 2}
          cy={actualSize / 2}
          r={radius}
          stroke={getScoreColor(score)}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          initial={showAnimation ? { strokeDashoffset: circumference } : { strokeDashoffset }}
          animate={{ strokeDashoffset }}
          transition={showAnimation ? { duration: 1, ease: "easeInOut" } : { duration: 0 }}
          style={{
            strokeDasharray,
            strokeDashoffset
          }}
        />
      </svg>
      
      {/* Score text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.div
          initial={showAnimation ? { scale: 0 } : { scale: 1 }}
          animate={{ scale: 1 }}
          transition={showAnimation ? { delay: 0.5, duration: 0.5 } : { duration: 0 }}
          className="text-center"
        >
          <div className="text-2xl font-bold text-gray-900">
            {Math.round(score)}
          </div>
          <div className="text-xs text-gray-500 font-medium">
            {getScoreLabel(score)}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PhoenixScoreCircle;
