import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { SupabaseProvider } from './components/SupabaseProvider';
import { AuthProvider, useAuth } from './components/auth/AuthProvider';
import { LandingPage } from './components/LandingPage';
import OnboardingFlowV2 from './components/onboarding/OnboardingFlowV2';
import Dashboard from './components/dashboard/Dashboard';
import { AIInteractionPage } from './components/ai/AIInteractionPage';
import { ReferralsPage } from './components/referrals/ReferralsPage';
import { RewardsPage } from './components/rewards/RewardsPage';
import ProfilePage from './components/profile/ProfilePage';
import Layout from './components/Layout';
import InsightsPage from './components/InsightsPage';
import AccountsPage from './components/accounts/AccountsPage';
import ArtifactsPage from './components/artifacts/ArtifactsPage';
import SettingsPage from './components/settings/SettingsPage';

import GoalsPage from './components/goals/GoalsPage';

import PhoenixScorePage from './components/phoenix/PhoenixScorePage';




 

function AppContent() {
  const { user, loading } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="animate-pulse space-y-4 text-center">
          <div className="w-12 h-12 bg-blue-200 rounded-full mx-auto"></div>
          <div className="h-4 bg-blue-200 rounded w-32 mx-auto"></div>
        </div>
      </div>
    );
  }

  // Show landing page if no user and not showing onboarding
  if (!user && !showOnboarding) {
    return <LandingPage onGetStarted={() => setShowOnboarding(true)} />;
  }

  // Show onboarding flow if triggered or if user is not authenticated but onboarding was triggered
  if (!user && showOnboarding) {
    return <OnboardingFlowV2 />;
  }

  // If user is authenticated, show the main app with routing
  return (
    <Router>
      <Layout currentPageName="Dashboard">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/phoenix-score" element={<PhoenixScorePage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/artifacts" element={<ArtifactsPage />} />
          <Route path="/ai" element={<AIInteractionPage />} />
          <Route path="/referrals" element={<ReferralsPage />} />
          <Route path="/rewards" element={<RewardsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default function App() {
  return (
    <SupabaseProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SupabaseProvider>
  );
}