import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Users, 
  Share2, 
  Gift, 
  TrendingUp, 
  Copy, 
  CheckCircle, 
  AlertCircle,
  Mail,
  MessageCircle,
  Award,
  Plus
} from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';

interface Referral {
  id: string;
  email: string;
  status: 'pending' | 'completed' | 'expired';
  date: string;
  reward?: number;
}

interface ReferralStats {
  totalReferrals: number;
  completedReferrals: number;
  pendingReferrals: number;
  totalRewards: number;
  currentStreak: number;
}

export function ReferralsPage() {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [stats, setStats] = useState<ReferralStats>({
    totalReferrals: 0,
    completedReferrals: 0,
    pendingReferrals: 0,
    totalRewards: 0,
    currentStreak: 0
  });
  const [referralLink, setReferralLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      generateReferralLink();
      loadReferrals();
      loadStats();
    }
  }, [user]);

  const generateReferralLink = () => {
    if (!user?.id) {
      setReferralLink('');
      return;
    }
    const baseUrl = window.location.origin;
    const link = `${baseUrl}/invite?ref=${user.id}`;
    setReferralLink(link);
  };

  const loadReferrals = async () => {
    try {
      if (!user?.id) {
        setReferrals([]);
        return;
      }
      
      // TODO: Replace with actual API call to fetch referrals
      // const referralsData = await api.getUserReferrals(user.id);
      // setReferrals(referralsData);
      
      // For now, set empty array until API is implemented
      setReferrals([]);
    } catch (error) {
      console.error('Error loading referrals:', error);
      setReferrals([]);
    }
  };

  const loadStats = async () => {
    try {
      if (!user?.id) {
        setStats({
          totalReferrals: 0,
          completedReferrals: 0,
          pendingReferrals: 0,
          totalRewards: 0,
          currentStreak: 0
        });
        return;
      }
      
      // TODO: Replace with actual API call to fetch referral stats
      // const statsData = await api.getUserReferralStats(user.id);
      // setStats(statsData);
      
      // For now, set empty stats until API is implemented
      setStats({
        totalReferrals: 0,
        completedReferrals: 0,
        pendingReferrals: 0,
        totalRewards: 0,
        currentStreak: 0
      });
    } catch (error) {
      console.error('Error loading stats:', error);
      setStats({
        totalReferrals: 0,
        completedReferrals: 0,
        pendingReferrals: 0,
        totalRewards: 0,
        currentStreak: 0
      });
    }
  };

  const copyReferralLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setMessage('Referral link copied to clipboard!');
      setTimeout(() => {
        setCopied(false);
        setMessage('');
      }, 2000);
    } catch (error) {
      setMessage('Failed to copy link');
    }
  };

  const sendInvite = async () => {
    if (!inviteEmail) {
      setMessage('Please enter an email address');
      return;
    }

    if (!user?.id) {
      setMessage('Please sign in to send invitations');
      return;
    }

    setLoading(true);
    try {
      // TODO: Replace with actual API call to send invitation
      // const result = await api.sendReferralInvitation(user.id, {
      //   email: inviteEmail,
      //   message: inviteMessage
      // });
      
      // For now, just show success message without adding to local state
      setInviteEmail('');
      setInviteMessage('');
      setShowInviteModal(false);
      setMessage('Invitation feature will be available in production');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to send invitation');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const shareViaEmail = () => {
    const subject = 'Join Phoenix Wealth Builder!';
    const body = `Hi! I think you'd love Phoenix Wealth Builder. It's helped me improve my financial health and I wanted to share it with you. Use my referral link: ${referralLink}`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  const shareViaSMS = () => {
    const message = `Check out Phoenix Wealth Builder! Use my referral link: ${referralLink}`;
    window.open(`sms:?body=${encodeURIComponent(message)}`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6 p-4 pb-20">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Referrals</h1>
        <p className="text-muted-foreground text-lg">Invite friends and earn rewards together</p>
      </div>

      {/* Message Alert */}
      {message && (
        <Alert className={message.includes('successfully') || message.includes('copied') ? 'border-green-200 bg-green-50' : ''}>
          {message.includes('successfully') || message.includes('copied') ? (
            <CheckCircle className="h-4 w-4 text-green-600" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription className={message.includes('successfully') || message.includes('copied') ? 'text-green-800' : ''}>
            {message}
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Total Referrals</p>
                <p className="text-2xl font-bold text-blue-900">{stats.totalReferrals}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Completed</p>
                <p className="text-2xl font-bold text-green-900">{stats.completedReferrals}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600 font-medium">Pending</p>
                <p className="text-2xl font-bold text-yellow-900">{stats.pendingReferrals}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Total Rewards</p>
                <p className="text-2xl font-bold text-purple-900">${stats.totalRewards}</p>
              </div>
              <Gift className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Referral Link Section */}
      <Card variant="elevated" className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Share2 className="w-5 h-5" />
            Your Referral Link
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={referralLink}
              readOnly
              className="flex-1 bg-white"
            />
            <Button 
              onClick={copyReferralLink}
              variant={copied ? "secondary" : "default"}
              className={copied ? "bg-green-600 hover:bg-green-700" : ""}
              leftIcon={copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            >
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
          
          <div className="flex gap-2 flex-wrap">
            <Button 
              onClick={shareViaEmail}
              variant="outline"
              size="sm"
              leftIcon={<Mail className="w-4 h-4" />}
            >
              Share via Email
            </Button>
            <Button 
              onClick={shareViaSMS}
              variant="outline"
              size="sm"
              leftIcon={<MessageCircle className="w-4 h-4" />}
            >
              Share via SMS
            </Button>
            <Button 
              onClick={() => setShowInviteModal(true)}
              variant="outline"
              size="sm"
              leftIcon={<Users className="w-4 h-4" />}
            >
              Invite Friends
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Rewards Info */}
      <Card variant="outlined" className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-900">
            <Award className="w-5 h-5" />
            How It Works
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-green-600 font-bold">1</span>
              </div>
              <h3 className="font-semibold mb-2">Share Your Link</h3>
              <p className="text-sm text-muted-foreground">Send your unique referral link to friends and family</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-green-600 font-bold">2</span>
              </div>
              <h3 className="font-semibold mb-2">They Join</h3>
              <p className="text-sm text-muted-foreground">When they sign up using your link, they get started</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-green-600 font-bold">3</span>
              </div>
              <h3 className="font-semibold mb-2">You Both Win</h3>
              <p className="text-sm text-muted-foreground">You both earn $50 when they complete onboarding</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referrals List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Your Referrals
            </CardTitle>
            <Button 
              onClick={() => setShowInviteModal(true)}
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Invite More
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {referrals.length > 0 ? (
            <div className="space-y-3">
              {referrals.map((referral) => (
                <div key={referral.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">{referral.email}</p>
                      <p className="text-sm text-muted-foreground">Referred on {referral.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(referral.status)}>
                      {referral.status}
                    </Badge>
                    {referral.reward && (
                      <div className="text-right">
                        <p className="text-sm font-medium text-green-600">+${referral.reward}</p>
                        <p className="text-xs text-muted-foreground">Reward earned</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No referrals yet</h3>
              <p className="text-muted-foreground mb-4">Start inviting friends to earn rewards together</p>
              <Button 
                onClick={() => setShowInviteModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                leftIcon={<Share2 className="w-4 h-4" />}
              >
                Invite Your First Friend
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Invite Friends</h2>
              <button 
                onClick={() => setShowInviteModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email Address</label>
                <Input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="friend@example.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Personal Message (Optional)</label>
                <textarea
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  placeholder="Hey! I think you'd love Phoenix Wealth Builder..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <Button 
                onClick={sendInvite}
                disabled={loading}
                loading={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Send Invitation
              </Button>
              <Button 
                onClick={() => setShowInviteModal(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
