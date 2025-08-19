import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { 
  User, 
  Target, 
  TrendingUp, 
  CheckCircle,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: () => void;
}

interface OnboardingData {
  fullName: string;
  personaType: 'starter' | 'momentum' | 'accelerator' | 'master';
  primaryGoal: string;
  monthlyIncome: string;
  monthlyExpenses: string;
}

const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>({
    fullName: '',
    personaType: 'starter',
    primaryGoal: '',
    monthlyIncome: '',
    monthlyExpenses: ''
  });

  const steps = [
    {
      title: 'Welcome to Phoenix',
      subtitle: 'Let\'s get to know you better',
      icon: User
    },
    {
      title: 'Your Financial Profile',
      subtitle: 'Help us understand your current situation',
      icon: TrendingUp
    },
    {
      title: 'Set Your Goals',
      subtitle: 'What do you want to achieve?',
      icon: Target
    },
    {
      title: 'You\'re All Set!',
      subtitle: 'Let\'s start building your wealth',
      icon: CheckCircle
    }
  ];

  const updateData = (field: keyof OnboardingData, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    try {
      // Here you would typically save the onboarding data
      // For now, we'll just call the completion callback
      onComplete();
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto"
              >
                <User className="w-10 h-10 text-blue-600" />
              </motion.div>
              <h2 className="text-2xl font-bold text-gray-900">Welcome to Phoenix Wealth Builder</h2>
              <p className="text-gray-600">We're excited to help you build your financial future!</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={data.fullName}
                  onChange={(e) => updateData('fullName', e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="personaType">Financial Experience Level</Label>
                <Select value={data.personaType} onValueChange={(value) => updateData('personaType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="starter">Starter - New to financial planning</SelectItem>
                    <SelectItem value="momentum">Momentum - Building good habits</SelectItem>
                    <SelectItem value="accelerator">Accelerator - Growing wealth actively</SelectItem>
                    <SelectItem value="master">Master - Advanced financial strategies</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="monthlyIncome">Monthly Income (Optional)</Label>
                <Input
                  id="monthlyIncome"
                  type="number"
                  value={data.monthlyIncome}
                  onChange={(e) => updateData('monthlyIncome', e.target.value)}
                  placeholder="Enter your monthly income"
                />
              </div>
              
              <div>
                <Label htmlFor="monthlyExpenses">Monthly Expenses (Optional)</Label>
                <Input
                  id="monthlyExpenses"
                  type="number"
                  value={data.monthlyExpenses}
                  onChange={(e) => updateData('monthlyExpenses', e.target.value)}
                  placeholder="Enter your monthly expenses"
                />
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="primaryGoal">Primary Financial Goal</Label>
                <Select value={data.primaryGoal} onValueChange={(value) => updateData('primaryGoal', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your primary goal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="emergency-fund">Build Emergency Fund</SelectItem>
                    <SelectItem value="debt-payoff">Pay Off Debt</SelectItem>
                    <SelectItem value="savings">Save for Major Purchase</SelectItem>
                    <SelectItem value="investment">Start Investing</SelectItem>
                    <SelectItem value="retirement">Plan for Retirement</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="text-center space-y-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
              className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto"
            >
              <CheckCircle className="w-10 h-10 text-green-600" />
            </motion.div>
            
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">You're All Set!</h2>
              <p className="text-gray-600">
                Welcome to Phoenix Wealth Builder, {data.fullName}! We're ready to help you achieve your financial goals.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl font-bold">{steps[currentStep].title}</CardTitle>
          <p className="text-gray-600">{steps[currentStep].subtitle}</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Step {currentStep + 1} of {steps.length}</span>
              <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
            </div>
            <Progress value={((currentStep + 1) / steps.length) * 100} />
          </div>

          {/* Step Content */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStepContent()}
          </motion.div>

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </Button>
            
            {currentStep === steps.length - 1 ? (
              <Button
                onClick={handleComplete}
                className="flex items-center gap-2"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={nextStep}
                disabled={
                  (currentStep === 0 && !data.fullName) ||
                  (currentStep === 1 && !data.personaType) ||
                  (currentStep === 2 && !data.primaryGoal)
                }
                className="flex items-center gap-2"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingFlow;
