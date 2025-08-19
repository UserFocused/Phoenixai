import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Badge } from "../ui/badge";
import { User as UserEntity, UserData } from "../../entities/User";
import { useAuth } from "../auth/AuthProvider";
import {
  User as UserIcon,
  Settings,
  Bell,
  Moon,
  Sun,
  Save,
  Award,
  Mail,
  LogOut
} from "lucide-react";

type ThemePreference = "light" | "dark" | "auto";

interface NotificationPreferences {
  score_updates: boolean;
  goal_reminders: boolean;
  weekly_insights: boolean;
  achievement_alerts: boolean;
}

interface Preferences {
  preferred_theme: ThemePreference;
  notification_preferences: NotificationPreferences;
}

export default function ProfilePage() {
  const { signOut } = useAuth();
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>({
    preferred_theme: "auto",
    notification_preferences: {
      score_updates: true,
      goal_reminders: true,
      weekly_insights: true,
      achievement_alerts: true
    }
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await UserEntity.me();
      setUser(userData);

      // Restore preferences from localStorage if available
      const saved = localStorage.getItem("phoenix.preferences");
      if (saved) {
        setPreferences(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setIsSaving(true);
    try {
      // Persist locally for now; backend fields not defined for preferences
      localStorage.setItem("phoenix.preferences", JSON.stringify(preferences));
      // Optionally touch user profile updated_at via a noop update
      await UserEntity.update({});
    } catch (error) {
      console.error("Error saving preferences:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const getTierInfo = (persona: UserData["persona_type"]) => {
    const tierKey = persona === "starter" ? "foundation" : persona || "foundation";
    const tiers: Record<string, { label: string; color: string; gradient: string }> = {
      foundation: { label: "Foundation Builder", color: "bg-orange-100 text-orange-600", gradient: "from-orange-500 to-red-500" },
      momentum: { label: "Momentum Builder", color: "bg-blue-100 text-blue-600", gradient: "from-blue-500 to-indigo-500" },
      accelerator: { label: "Wealth Accelerator", color: "bg-green-100 text-green-600", gradient: "from-green-500 to-emerald-500" },
      master: { label: "Phoenix Master", color: "bg-purple-100 text-purple-600", gradient: "from-purple-500 to-indigo-600" }
    };
    return tiers[tierKey] || tiers.foundation;
  };

  if (isLoading) {
    return (
      <div className="p-6 md:p-8 min-h-screen bg-gray-50 animate-pulse">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="h-8 bg-gray-200 rounded w-48"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <div className="h-64 bg-gray-200 rounded-xl"></div>
              <div className="h-48 bg-gray-200 rounded-xl"></div>
            </div>
            <div className="h-80 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  const tierInfo = getTierInfo(user?.persona_type);

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-600">Manage your account preferences and notification settings</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Settings */}
          <div className="md:col-span-2 space-y-6">
            {/* Account Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <UserIcon className="w-5 h-5" />
                    Account Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="full_name">Full Name</Label>
                      <Input
                        id="full_name"
                        value={user?.full_name || ""}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        value={user?.email || ""}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="member_since">Member Since</Label>
                      <Input
                        id="member_since"
                        value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : ""}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="role">Account Type</Label>
                      <Input
                        id="role"
                        value={"user"}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Preferences */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    Preferences
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="theme">Theme Preference</Label>
                    <Select 
                      value={preferences.preferred_theme}
                      onValueChange={(value: ThemePreference) => setPreferences(prev => ({
                        ...prev,
                        preferred_theme: value
                      }))}
                    >
                      <SelectTrigger className="h-12">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">
                          <div className="flex items-center gap-2">
                            <Sun className="w-4 h-4" />
                            Light Mode
                          </div>
                        </SelectItem>
                        <SelectItem value="dark">
                          <div className="flex items-center gap-2">
                            <Moon className="w-4 h-4" />
                            Dark Mode
                          </div>
                        </SelectItem>
                        <SelectItem value="auto">
                          <div className="flex items-center gap-2">
                            <Settings className="w-4 h-4" />
                            System Default
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Notifications */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Notification Settings
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="score_updates" className="text-sm font-medium">Phoenix Score Updates</Label>
                        <p className="text-xs text-gray-500 mt-1">Get notified when your score changes</p>
                      </div>
                      <Switch
                        id="score_updates"
                        checked={preferences.notification_preferences.score_updates}
                        onCheckedChange={(checked) => setPreferences(prev => ({
                          ...prev,
                          notification_preferences: {
                            ...prev.notification_preferences,
                            score_updates: checked
                          }
                        }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="goal_reminders" className="text-sm font-medium">Goal Reminders</Label>
                        <p className="text-xs text-gray-500 mt-1">Reminders about your financial goals</p>
                      </div>
                      <Switch
                        id="goal_reminders"
                        checked={preferences.notification_preferences.goal_reminders}
                        onCheckedChange={(checked) => setPreferences(prev => ({
                          ...prev,
                          notification_preferences: {
                            ...prev.notification_preferences,
                            goal_reminders: checked
                          }
                        }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="weekly_insights" className="text-sm font-medium">Weekly Insights</Label>
                        <p className="text-xs text-gray-500 mt-1">AI-generated insights and recommendations</p>
                      </div>
                      <Switch
                        id="weekly_insights"
                        checked={preferences.notification_preferences.weekly_insights}
                        onCheckedChange={(checked) => setPreferences(prev => ({
                          ...prev,
                          notification_preferences: {
                            ...prev.notification_preferences,
                            weekly_insights: checked
                          }
                        }))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="achievement_alerts" className="text-sm font-medium">Achievement Alerts</Label>
                        <p className="text-xs text-gray-500 mt-1">Celebrate your financial milestones</p>
                      </div>
                      <Switch
                        id="achievement_alerts"
                        checked={preferences.notification_preferences.achievement_alerts}
                        onCheckedChange={(checked) => setPreferences(prev => ({
                          ...prev,
                          notification_preferences: {
                            ...prev.notification_preferences,
                            achievement_alerts: checked
                          }
                        }))}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Save Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                onClick={handleSavePreferences}
                disabled={isSaving}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700"
              >
                <Save className="w-5 h-5 mr-2" />
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </motion.div>
          </div>

          {/* Profile Summary Sidebar */}
          <div className="space-y-6">
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="shadow-lg border-0">
                <CardContent className="p-6 text-center">
                  <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <UserIcon className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {user?.full_name || "Phoenix User"}
                  </h3>
                  <Badge className={`${tierInfo.color} border-0 mb-4`}>
                    <Award className="w-4 h-4 mr-1" />
                    {tierInfo.label}
                  </Badge>
                  
                  <div className="space-y-3 text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Phoenix Score</span>
                      <span className="font-semibold text-gray-900">{user?.phoenix_score || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Income Range</span>
                      <span className="font-semibold text-gray-900">{user?.income_range || "Not set"}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Savings Amount</span>
                      <span className="font-semibold text-gray-900">
                        {user?.savings_amount ? `$${user.savings_amount.toLocaleString()}` : "Not set"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Persona Type</span>
                      <span className="font-semibold text-gray-900 capitalize">{user?.persona_type || "starter"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Account Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-gray-900">Account Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    <Mail className="w-4 h-4 mr-2" />
                    Change Email
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Settings className="w-4 h-4 mr-2" />
                    Privacy Settings
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={handleLogout}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
