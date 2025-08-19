import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Progress } from "../ui/progress";
import { User } from "../../entities/User";
import { 
  ChevronRight, 
  ChevronLeft, 
  Wallet, 
  Home, 
  Plane,
  TrendingUp,
  Shield,
  Target,
  DollarSign
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../../utils/createPageUrl";
import PhoenixScoreCircle from "../phoenix/PhoenixScoreCircle";

interface OnboardingFlowProps {
  onComplete?: () => void;
}

export default function OnboardingFlowV2({ onComplete }: OnboardingFlowProps) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState({
    income_range: "",
    savings_amount: 0,
    primary_goal: "",
    persona_type: "starter"
  });

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const incomeRanges = [
    { value: "0-25k", label: "$0 - $25,000", persona: "starter" },
    { value: "25k-50k", label: "$25,000 - $50,000", persona: "starter" },
    { value: "50k-75k", label: "$50,000 - $75,000", persona: "momentum" },
    { value: "75k-100k", label: "$75,000 - $100,000", persona: "momentum" },
    { value: "100k-150k", label: "$100,000 - $150,000", persona: "momentum" },
    { value: "150k-200k", label: "$150,000 - $200,000", persona: "accelerator" },
    { value: "200k+", label: "$200,000+", persona: "accelerator" }
  ];

  const goalTypes = [
    { id: "emergency_fund", label: "Build Emergency Fund", icon: Shield, color: "bg-green-100 text-green-600" },
    { id: "debt_payoff", label: "Pay Off Debt", icon: DollarSign, color: "bg-red-100 text-red-600" },
    { id: "home_down_payment", label: "Buy a Home", icon: Home, color: "bg-blue-100 text-blue-600" },
    { id: "investment", label: "Start Investing", icon: TrendingUp, color: "bg-purple-100 text-purple-600" },
    { id: "vacation", label: "Plan a Vacation", icon: Plane, color: "bg-yellow-100 text-yellow-600" },
    { id: "retirement", label: "Plan for Retirement", icon: Wallet, color: "bg-indigo-100 text-indigo-600" }
  ];

  const calculateInitialScore = () => {
    let baseScore = 250;
    const incomeMultipliers: Record<string, number> = {
      "0-25k": 1.0,
      "25k-50k": 1.1,
      "50k-75k": 1.2,
      "75k-100k": 1.3,
      "100k-150k": 1.5,
      "150k-200k": 1.7,
      "200k+": 2.0
    };
    baseScore *= incomeMultipliers[userData.income_range] || 1.0;
    if (userData.savings_amount > 0) {
      const savingsBonus = Math.min((userData.savings_amount / 1000) * 5, 100);
      baseScore += savingsBonus;
    }
    if (userData.primary_goal) {
      baseScore += 50;
    }
    return Math.min(Math.round(baseScore), 600);
  };

  const handleNext = () => currentStep < totalSteps && setCurrentStep(currentStep + 1);
  const handleBack = () => currentStep > 1 && setCurrentStep(currentStep - 1);

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      // const phoenixScore = calculateInitialScore();
      await User.update({
        persona_type: userData.persona_type as any,
        // Store minimal onboarding info if needed in the future
      });
      if (onComplete) onComplete(); else navigate(createPageUrl("dashboard"));
    } catch (error) {
      console.error("Error completing onboarding:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleIncomeSelect = (range: string) => {
    const selected = incomeRanges.find((r) => r.value === range);
    setUserData((prev) => ({ ...prev, income_range: range, persona_type: (selected?.persona as any) || "starter" }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-2">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
              <Target className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">Welcome to Phoenix</CardTitle>
            <p className="text-gray-600">Let's build your wealth journey together</p>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Step {currentStep} of {totalSteps}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {currentStep === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">What's your annual income?</h3>
                  <p className="text-gray-600 text-sm">This helps us personalize your experience</p>
                </div>
                <div className="grid gap-3">
                  {incomeRanges.map((range) => (
                    <button key={range.value} onClick={() => handleIncomeSelect(range.value)} className={`p-4 rounded-xl border-2 transition-all duration-200 text-left hover:bg-blue-50 ${userData.income_range === range.value ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}>
                      <span className="font-medium text-gray-900">{range.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">How much do you have saved?</h3>
                  <p className="text-gray-600 text-sm">Include checking, savings, and investment accounts</p>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="savings">Current Savings Amount</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <Input id="savings" type="number" min="0" value={userData.savings_amount || 0} onChange={(e) => setUserData((prev) => ({ ...prev, savings_amount: parseFloat(e.target.value) || 0 }))} className="pl-8 h-12 text-lg" placeholder="0" />
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-4">
                    {[1000, 5000, 10000].map((amount) => (
                      <Button key={amount} variant="outline" size="sm" onClick={() => setUserData((prev) => ({ ...prev, savings_amount: amount }))} className="h-10">
                        ${amount.toLocaleString()}
                      </Button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">What's your primary goal?</h3>
                  <p className="text-gray-600 text-sm">Choose what matters most to you right now</p>
                </div>
                <div className="grid gap-3">
                  {goalTypes.map((goal) => {
                    const Icon = goal.icon;
                    return (
                      <button key={goal.id} onClick={() => setUserData((prev) => ({ ...prev, primary_goal: goal.id }))} className={`p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-3 hover:bg-gray-50 ${userData.primary_goal === goal.id ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}>
                        <div className={`w-10 h-10 rounded-lg ${goal.color} flex items-center justify-center`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-medium text-gray-900">{goal.label}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Your Phoenix Score</h3>
                  <p className="text-gray-600">Based on your information, here's your starting score</p>
                </div>
                <PhoenixScoreCircle score={calculateInitialScore()} size="large" showAnimation={true} />
                <div className="bg-blue-50 rounded-xl p-4 text-left">
                  <h4 className="font-semibold text-blue-900 mb-2">What's next?</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Set up your first financial goal</li>
                    <li>• Connect your accounts for better insights</li>
                    <li>• Get personalized AI recommendations</li>
                    <li>• Track your progress and build wealth</li>
                  </ul>
                </div>
              </motion.div>
            )}

            <div className="flex justify-between pt-6">
              <Button variant="outline" onClick={handleBack} disabled={currentStep === 1} className="flex items-center gap-2">
                <ChevronLeft className="w-4 h-4" />
                Back
              </Button>
              {currentStep < totalSteps ? (
                <Button onClick={handleNext} disabled={(currentStep === 1 && !userData.income_range) || (currentStep === 3 && !userData.primary_goal)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
                  Next
                  <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button onClick={handleComplete} disabled={isLoading} className="bg-green-600 hover:bg-green-700 min-w-[120px]">
                  {isLoading ? "Setting up..." : "Get Started"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}


