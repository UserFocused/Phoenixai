
import { LayoutDashboard, Brain, Users, Trophy, User } from 'lucide-react';

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  const tabs = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'View your financial overview and insights'
    },
    {
      id: 'ai',
      label: 'AI',
      icon: Brain,
      description: 'Get personalized financial advice'
    },
    {
      id: 'referrals',
      label: 'Referrals',
      icon: Users,
      description: 'Invite friends and earn rewards'
    },
    {
      id: 'rewards',
      label: 'Rewards',
      icon: Trophy,
      description: 'Track your achievements and leaderboard'
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      description: 'Manage your account settings'
    }
  ];

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 safe-bottom shadow-lg"
      role="tablist"
      aria-label="Main navigation"
    >
      <div className="flex justify-around max-w-md mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation ${
                isActive 
                  ? 'text-blue-600 bg-blue-50 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 active:scale-95'
              }`}
              role="tab"
              aria-selected={isActive}
              aria-label={`${tab.label} - ${tab.description}`}
              aria-describedby={`${tab.id}-description`}
            >
              <Icon 
                className={`w-5 h-5 mb-1 transition-colors ${
                  isActive ? 'text-blue-600' : 'text-gray-500'
                }`} 
                aria-hidden="true"
              />
              <span 
                className={`text-xs font-semibold transition-colors ${
                  isActive ? 'text-blue-600' : 'text-gray-500'
                }`}
              >
                {tab.label}
              </span>
              <span 
                id={`${tab.id}-description`}
                className="sr-only"
              >
                {tab.description}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}