import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Alert, AlertDescription } from '../ui/alert';
import { CreditCard, Check, AlertTriangle } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { useSupabase } from '../SupabaseProvider';
import { projectId } from '../../utils/supabase/info';

interface SubscriptionData {
  plan: string;
  price: number;
  billing_cycle: string;
  next_billing_date: string;
  status: string;
  features: string[];
}

interface SubscriptionManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SubscriptionManager({ isOpen, onClose }: SubscriptionManagerProps) {
  const { user: _user } = useAuth();
  const supabase = useSupabase();
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');

  const plans = [
    {
      id: 'basic',
      name: 'Basic',
      price: 5,
      description: 'Perfect for getting started',
      features: ['Up to 3 account connections', 'Basic financial scoring', 'Community access']
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 12,
      description: 'Our most popular plan',
      features: ['Unlimited account connections', 'Advanced scoring', 'Expert sessions', 'Priority support']
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 15,
      description: 'For power users',
      features: ['Everything in Premium', 'Personal financial coach', '1-on-1 sessions', 'Custom recommendations']
    }
  ];

  useEffect(() => {
    if (isOpen) {
      fetchSubscription();
    }
  }, [isOpen]);

  const getAccessToken = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token;
    } catch (error) {
      console.error('Error getting access token:', error);
      return null;
    }
  };

  const fetchSubscription = async () => {
    try {
      setLoading(true);
      setMessage('');
      
      const accessToken = await getAccessToken();
      if (!accessToken) {
        setMessage('Authentication required. Please sign in again.');
        setLoading(false);
        return;
      }

      // In production, this would be a real API call to get subscription data
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-74e53879/subscription`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSubscription(data);
      } else {
        const errorData = await response.json().catch(() => ({}));
        setMessage(errorData.error || 'Failed to fetch subscription');
        
        // Ensure we don't have any subscription data if there was an error
        setSubscription(null);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
      setMessage('Network error occurred');
      setSubscription(null);
    } finally {
      setLoading(false);
    }
  };

  const updateSubscription = async (action: string, plan?: string) => {
    try {
      setUpdating(true);
      setMessage('');

      const accessToken = await getAccessToken();
      if (!accessToken) {
        setMessage('Authentication required. Please sign in again.');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-74e53879/subscription/update`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ action, plan }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setMessage(result.message);
        await fetchSubscription(); // Refresh subscription data
      } else {
        setMessage(result.error || 'Failed to update subscription');
      }
    } catch (error) {
      console.error('Error updating subscription:', error);
      setMessage('Network error occurred');
    } finally {
      setUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white border-0 shadow-elevated rounded-lg">
        <DialogHeader className="bg-gradient-to-r from-primary-50 to-primary-100 border-b border-primary-200 p-6 rounded-t-lg">
          <DialogTitle className="flex items-center space-x-2 text-primary-800">
            <CreditCard className="w-5 h-5 text-primary-600" />
            <span>Manage Subscription</span>
          </DialogTitle>
          <DialogDescription className="text-primary-700">
            View and manage your subscription plan, billing, and payment settings.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {message && (
              <Alert className={message.includes('successfully') ? 'border-green-200 bg-green-50' : ''}>
                {message.includes('successfully') ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                <AlertDescription className={message.includes('successfully') ? 'text-green-800' : ''}>
                  {message}
                </AlertDescription>
              </Alert>
            )}

            {/* Current Subscription */}
            {subscription && (
              <Card className="border border-primary-200 shadow-sm">
                <CardHeader className="bg-gradient-to-r from-primary-50 to-primary-100 border-b border-primary-200">
                  <CardTitle className="text-primary-800">Current Plan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold capitalize">{subscription.plan} Plan</h3>
                      <p className="text-sm text-muted-foreground">
                        ${subscription.price}/{subscription.billing_cycle}
                      </p>
                    </div>
                    <Badge variant={subscription.status === 'active' ? 'default' : 'destructive'}>
                      {subscription.status}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="font-medium">Included Features:</p>
                    <ul className="space-y-1">
                      {subscription.features.map((feature, index) => (
                        <li key={index} className="flex items-center space-x-2 text-sm">
                          <Check className="w-4 h-4 text-green-600" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    Next billing: {new Date(subscription.next_billing_date).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Available Plans */}
            <div className="space-y-4 p-2">
              <h3 className="font-semibold text-lg text-primary-800 px-2">Available Plans</h3>
              <div className="grid gap-4">
                {plans.map((plan) => (
                  <Card 
                    key={plan.id} 
                    className={subscription?.plan === plan.id 
                      ? 'border-primary-500 bg-primary-50 shadow-md' 
                      : 'border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all duration-200'
                    }
                  >
                    <CardContent className="pt-6 p-5">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold">{plan.name}</h4>
                            {subscription?.plan === plan.id && (
                              <Badge className="bg-primary-600 text-white">Current</Badge>
                            )}
                          </div>
                          <p className="text-2xl font-bold">${plan.price}/month</p>
                          <p className="text-sm text-muted-foreground">{plan.description}</p>
                          
                          <ul className="space-y-1 mt-4">
                            {plan.features.map((feature, index) => (
                              <li key={index} className="flex items-center space-x-2 text-sm">
                                <Check className="w-4 h-4 text-green-600" />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="ml-4">
                          {subscription?.plan === plan.id ? (
                            <Badge variant="outline">Active</Badge>
                          ) : (
                            <Button
                              onClick={() => updateSubscription('upgrade', plan.id)}
                              disabled={updating}
                              size="sm"
                              className="bg-primary-600 hover:bg-primary-700 text-white"
                            >
                              {updating ? 'Processing...' : 'Select Plan'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Danger Zone */}
            <Card className="border-error-200 shadow-sm">
              <CardHeader className="bg-gradient-to-r from-error-50 to-error-100 border-b border-error-200">
                <CardTitle className="text-error-700">Danger Zone</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Cancel Subscription</h4>
                    <p className="text-sm text-muted-foreground">
                      You'll lose access to premium features at the end of your current billing period
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    onClick={() => updateSubscription('cancel')}
                    disabled={updating}
                    size="sm"
                    className="bg-error-600 hover:bg-error-700 text-white"
                  >
                    {updating ? 'Processing...' : 'Cancel'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Close Button */}
            <div className="flex justify-end pt-4">
              <Button 
                variant="outline" 
                onClick={onClose}
                className="border-primary-200 text-primary-700 hover:bg-primary-50 hover:text-primary-800"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}