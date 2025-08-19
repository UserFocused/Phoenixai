import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { X, Target, DollarSign, Calendar } from "lucide-react";

interface GoalFormProps {
  goal?: {
    title?: string;
    description?: string;
    goal_type?: string;
    target_amount?: number;
    current_amount?: number;
    target_date?: string;
    monthly_contribution?: number;
    priority?: string;
  } | null;
  onSubmit: (goalData: any) => Promise<void>;
  onCancel: () => void;
}

export default function GoalForm({ goal, onSubmit, onCancel }: GoalFormProps) {
  const [formData, setFormData] = useState({
    title: goal?.title || "",
    description: goal?.description || "",
    goal_type: goal?.goal_type || "",
    target_amount: goal?.target_amount?.toString() || "",
    current_amount: goal?.current_amount?.toString() || "0",
    target_date: goal?.target_date || "",
    monthly_contribution: goal?.monthly_contribution?.toString() || "",
    priority: goal?.priority || "medium"
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const goalTypes = [
    { value: "emergency_fund", label: "Emergency Fund" },
    { value: "debt_payoff", label: "Pay Off Debt" },
    { value: "home_down_payment", label: "Home Down Payment" },
    { value: "vacation", label: "Vacation Fund" },
    { value: "investment", label: "Investment Goal" },
    { value: "retirement", label: "Retirement Savings" },
    { value: "custom", label: "Custom Goal" }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await onSubmit({
        ...formData,
        target_amount: parseFloat(formData.target_amount) || 0,
        current_amount: parseFloat(formData.current_amount) || 0,
        monthly_contribution: parseFloat(formData.monthly_contribution) || 0
      });
    } catch (error) {
      console.error("Error submitting goal:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <Card className="shadow-2xl border-0">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <Target className="w-5 h-5 text-blue-600" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900">
                {goal ? "Edit Goal" : "Create New Goal"}
              </CardTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onCancel}
              className="w-8 h-8"
            >
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Goal Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    placeholder="e.g., Emergency Fund, Vacation to Europe"
                    className="h-12"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    placeholder="Describe your goal and why it's important to you"
                    className="h-20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="goal_type">Goal Type</Label>
                  <Select 
                    value={formData.goal_type} 
                    onValueChange={(value) => handleInputChange("goal_type", value)}
                    required
                  >
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select goal type" />
                    </SelectTrigger>
                    <SelectContent>
                      {goalTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Financial Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="target_amount" className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Target Amount
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <Input
                      id="target_amount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.target_amount}
                      onChange={(e) => handleInputChange("target_amount", e.target.value)}
                      className="pl-8 h-12"
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="current_amount">Current Amount</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <Input
                      id="current_amount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.current_amount}
                      onChange={(e) => handleInputChange("current_amount", e.target.value)}
                      className="pl-8 h-12"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="target_date" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Target Date
                  </Label>
                  <Input
                    id="target_date"
                    type="date"
                    value={formData.target_date}
                    onChange={(e) => handleInputChange("target_date", e.target.value)}
                    className="h-12"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="monthly_contribution">Monthly Contribution</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <Input
                      id="monthly_contribution"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.monthly_contribution}
                      onChange={(e) => handleInputChange("monthly_contribution", e.target.value)}
                      className="pl-8 h-12"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority Level</Label>
                <Select 
                  value={formData.priority} 
                  onValueChange={(value) => handleInputChange("priority", value)}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High Priority</SelectItem>
                    <SelectItem value="medium">Medium Priority</SelectItem>
                    <SelectItem value="low">Low Priority</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Progress Preview */}
              {formData.target_amount && formData.monthly_contribution && formData.target_date && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">Goal Projection</h4>
                  <div className="space-y-1 text-sm text-blue-800">
                    <p>• Monthly contribution needed: ${parseFloat(formData.monthly_contribution || "0").toLocaleString()}</p>
                    <p>• Time to complete: {Math.ceil((new Date(formData.target_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days</p>
                    <p>• Current progress: {((parseFloat(formData.current_amount || "0") / parseFloat(formData.target_amount || "1")) * 100).toFixed(1)}%</p>
                  </div>
                </div>
              )}

              {/* Form Actions */}
              <div className="flex gap-4 pt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onCancel}
                  className="flex-1 h-12"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 h-12 bg-blue-600 hover:bg-blue-700"
                >
                  {isSubmitting 
                    ? "Saving..." 
                    : goal 
                      ? "Update Goal" 
                      : "Create Goal"
                  }
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
