import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { FinancialGoal, FinancialGoalData } from "../../entities/FinancialGoal";
import { User, UserData } from "../../entities/User";
import { 
  Plus, 
  Target, 
  DollarSign,
  TrendingUp,
  Play, 
  CheckCircle, 
  Home,
  Wallet,
  Plane,
  Shield,
  CreditCard
} from "lucide-react";
import GoalForm from "./GoalForm";
import { Card, CardContent } from "@/components/ui/card"; 
import GoalCard from "./GoalCard"; 

export default function GoalsPage() {
  const [goals, setGoals] = useState<FinancialGoalData[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoalData | null>(null);
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("active");

  useEffect(() => {
    loadGoals();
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

  const loadGoals = async () => {
    try {
      const userData = await User.me();
      const goalsData = await FinancialGoal.filter(
        { created_by: userData.email }, 
        "-created_date"
      );
      setGoals(goalsData);
    } catch (error) {
      console.error("Error loading goals:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateGoal = async (goalData: any) => {
    try {
      await FinancialGoal.create({
        ...goalData,
        created_by: user?.email || ''
      });
      setShowForm(false);
      loadGoals();
    } catch (error) {
      console.error("Error creating goal:", error);
    }
  };

  const handleUpdateGoal = async (goalData: any) => {
    try {
      if (editingGoal && editingGoal.id) {
        await FinancialGoal.update(editingGoal.id, goalData);
        setShowForm(false);
        setEditingGoal(null);
        loadGoals();
      }
    } catch (error) {
      console.error("Error updating goal:", error);
    }
  };

  const handleStatusUpdate = async (goal: FinancialGoalData, newStatus: 'active' | 'completed' | 'paused') => {
    try {
      if (goal.id) {
        await FinancialGoal.update(goal.id, { ...goal, status: newStatus });
        loadGoals();
      }
    } catch (error) {
      console.error("Error updating goal status:", error);
    }
  };

  const getGoalIcon = (goalType: string) => {
    const icons: Record<string, React.ComponentType<any>> = {
      emergency_fund: Shield,
      debt_payoff: CreditCard,
      home_down_payment: Home,
      vacation: Plane,
      investment: TrendingUp,
      retirement: Wallet,
      custom: Target
    };
    return icons[goalType] || Target;
  };

  const getGoalColor = (goalType: string) => {
    const colors: Record<string, string> = {
      emergency_fund: "bg-green-100 text-green-600",
      debt_payoff: "bg-red-100 text-red-600", 
      home_down_payment: "bg-blue-100 text-blue-600",
      vacation: "bg-yellow-100 text-yellow-600",
      investment: "bg-purple-100 text-purple-600",
      retirement: "bg-indigo-100 text-indigo-600",
      custom: "bg-gray-100 text-gray-600"
    };
    return colors[goalType] || "bg-gray-100 text-gray-600";
  };

  const filteredGoals = goals.filter(goal => {
    if (filterStatus === "all") return true;
    return goal.status === filterStatus;
  });

  const stats = {
    total: goals.length,
    active: goals.filter(g => g.status === "active").length,
    completed: goals.filter(g => g.status === "completed").length,
    totalTarget: goals.reduce((sum, goal) => sum + (goal.target_amount || 0), 0),
    totalProgress: goals.reduce((sum, goal) => sum + (goal.current_amount || 0), 0)
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen bg-gray-50 animate-pulse">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Financial Goals</h1>
            <p className="text-gray-600 mt-1">Track your progress and achieve your dreams</p>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Goal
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
                    <p className="text-sm font-medium text-gray-500">Total Goals</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
                    <Target className="w-6 h-6 text-blue-600" />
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
                    <p className="text-sm font-medium text-gray-500">Active Goals</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stats.active}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center">
                    <Play className="w-6 h-6 text-green-600" />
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
                    <p className="text-sm font-medium text-gray-500">Completed</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stats.completed}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-500">Total Progress</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">${stats.totalProgress.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex gap-2 overflow-x-auto pb-2"
        >
          {["all", "active", "completed", "paused"].map((status) => (
            <Button
              key={status}
              variant={filterStatus === status ? "default" : "outline"}
              onClick={() => setFilterStatus(status)}
              className={`min-w-fit ${
                filterStatus === status 
                  ? "bg-blue-600 hover:bg-blue-700" 
                  : "hover:bg-gray-100"
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)} Goals
            </Button>
          ))}
        </motion.div>

        {/* Goals Grid */}
        {filteredGoals.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredGoals.map((goal, index) => {
                const Icon = getGoalIcon(goal.goal_type || 'custom');
                const iconColor = getGoalColor(goal.goal_type || 'custom');

                return (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onStatusChange={handleStatusUpdate}
                    onEdit={() => { 
                      setEditingGoal(goal);
                      setShowForm(true);
                    }}
                    icon={Icon}
                    iconColor={iconColor}
                    index={index} 
                  />
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center py-16"
          >
            <Target className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">
              {filterStatus === "all" ? "No goals yet" : `No ${filterStatus} goals`}
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              {filterStatus === "all" 
                ? "Start your wealth building journey by setting your first financial goal"
                : `You don't have any ${filterStatus} goals at the moment`
              }
            </p>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Your First Goal
            </Button>
          </motion.div>
        )}

        {/* Goal Form Modal */}
        <AnimatePresence>
          {showForm && (
            <GoalForm
              goal={editingGoal}
              onSubmit={editingGoal ? handleUpdateGoal : handleCreateGoal}
              onCancel={() => {
                setShowForm(false);
                setEditingGoal(null);
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
