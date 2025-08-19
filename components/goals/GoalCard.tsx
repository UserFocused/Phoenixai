import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Circle,
  ArrowUpCircle,
  Pencil,
  Pause
} from "lucide-react";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface GoalCardProps {
  goal: any;
  onStatusChange: (goal: any, newStatus: 'active' | 'completed' | 'paused') => void;
  onEdit: (goal: any) => void;
  icon: React.ComponentType<any>;
  iconColor?: string;
  index?: number;
}

export default function GoalCard({ 
  goal, 
  onStatusChange, 
  onEdit,
  icon: Icon,
  iconColor = "bg-blue-100 text-blue-600",
}: GoalCardProps) {
  const progress = goal.target_amount > 0 
    ? (goal.current_amount / goal.target_amount) * 100 
    : 0;
    
  const targetDate = goal.target_date || goal.deadline;
  const daysLeft = targetDate 
    ? Math.ceil((new Date(targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const statusIcons: Record<string, React.ReactNode> = {
    todo: <Circle className="w-5 h-5 text-gray-400" />,
    active: <ArrowUpCircle className="w-5 h-5 text-blue-500" />,
    completed: <CheckCircle2 className="w-5 h-5 text-green-500" />,
    paused: <Pause className="w-5 h-5 text-orange-500" />
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      high: "bg-red-100 text-red-800",
      medium: "bg-yellow-100 text-yellow-800",
      low: "bg-blue-100 text-blue-800"
    };
    return colors[priority] || colors.medium;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="bg-white border-0 shadow-sm hover:shadow-lg transition-all duration-300 h-full">
        <CardHeader className="p-6 pb-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3 flex-1">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${iconColor}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className={`text-lg font-semibold leading-tight ${
                  goal.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'
                }`}>
                  {goal.title}
                </CardTitle>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className={`text-xs px-2 py-1 ${getPriorityColor(goal.priority)}`}>
                    {goal.priority} priority
                  </Badge>
                  <Badge variant="outline" className="text-xs px-2 py-1 capitalize">
                    {goal.status}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 ml-2">
              <Button
                variant="ghost"
                size="icon"
                className="w-8 h-8"
                onClick={() => onEdit(goal)}
              >
                <Pencil className="w-4 h-4" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="w-8 h-8">
                    {statusIcons[goal.status] || statusIcons.active}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onStatusChange(goal, "active")}>
                    <ArrowUpCircle className="w-4 h-4 mr-2 text-blue-500" />
                    Mark as Active
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onStatusChange(goal, "paused")}>
                    <Pause className="w-4 h-4 mr-2 text-orange-500" />
                    Pause Goal
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onStatusChange(goal, "completed")}>
                    <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />
                    Mark as Complete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-6 pt-0 space-y-4">
          {/* Progress Section */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500 font-medium">Progress</span>
              <span className="font-semibold text-gray-900">
                {progress.toFixed(1)}%
              </span>
            </div>
            <Progress 
              value={Math.min(progress, 100)} 
              className="h-2"
            />
            <div className="flex justify-between items-center text-sm">
              <span className="font-semibold text-gray-900">
                ${(goal.current_amount || 0).toLocaleString()}
              </span>
              <span className="text-gray-500">
                ${goal.target_amount?.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
            {daysLeft !== null && (
              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1">Days Left</p>
                <p className={`text-sm font-semibold ${
                  daysLeft < 30 ? "text-red-600" : 
                  daysLeft < 90 ? "text-yellow-600" : "text-green-600"
                }`}>
                  {daysLeft > 0 ? daysLeft : "Overdue"}
                </p>
              </div>
            )}
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Monthly</p>
              <p className="text-sm font-semibold text-gray-900">
                ${(goal.monthly_contribution || 0).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Description */}
          {goal.description && (
            <div className="pt-3 border-t border-gray-100">
              <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
                {goal.description}
              </p>
            </div>
          )}

          {/* Target Date */}
          {targetDate && (
            <div className="flex items-center gap-2 text-xs text-gray-500 pt-2">
              <CalendarIcon className="w-3 h-3" />
              Target: {format(new Date(targetDate), 'MMM d, yyyy')}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
