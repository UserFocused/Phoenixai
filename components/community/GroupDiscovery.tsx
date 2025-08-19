import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Search, 
  Users, 
  MapPin, 
  CheckCircle, 
  AlertTriangle,
  TrendingUp,
  Heart,
  MessageCircle
} from 'lucide-react';
import { useSupabase } from '../SupabaseProvider';
import { projectId } from '../../utils/supabase/info';

interface Group {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  category: string;
  activity: string;
  isRecommended?: boolean;
}

interface GroupDiscoveryProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GroupDiscovery({ isOpen, onClose }: GroupDiscoveryProps) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [searchResults, setSearchResults] = useState<Group[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const supabase = useSupabase();

  useEffect(() => {
    if (isOpen) {
      fetchGroups();
    }
  }, [isOpen]);

  useEffect(() => {
    if (searchQuery.trim()) {
      searchGroups();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const getAccessToken = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token;
    } catch (error) {
      console.error('Error getting access token:', error);
      return null;
    }
  };

  const fetchGroups = async () => {
    try {
      setLoading(true);
      
      const accessToken = await getAccessToken();
      if (!accessToken) {
        setMessage('Authentication required. Please sign in again.');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-74e53879/community/groups`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setGroups(data);
      } else {
        setMessage('Failed to load groups');
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
      setMessage('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const searchGroups = async () => {
    try {
      const accessToken = await getAccessToken();
      if (!accessToken) return;

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-74e53879/community/groups/search?q=${encodeURIComponent(searchQuery)}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data);
      }
    } catch (error) {
      console.error('Error searching groups:', error);
    }
  };

  const joinGroup = async (groupId: string) => {
    try {
      setLoading(true);
      setMessage('');

      const accessToken = await getAccessToken();
      if (!accessToken) {
        setMessage('Authentication required. Please sign in again.');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-74e53879/community/groups/join`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ groupId }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        setMessage(result.message);
        if (showPreview) {
          setShowPreview(false);
        }
        // Close the entire discovery modal after successful join
        setTimeout(() => {
          onClose();
          setMessage('');
        }, 2000);
      } else {
        setMessage(result.error || 'Failed to join group');
      }
    } catch (error) {
      console.error('Error joining group:', error);
      setMessage('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const showGroupPreview = (group: Group) => {
    setSelectedGroup(group);
    setShowPreview(true);
  };

  const getActivityColor = (activity: string) => {
    switch (activity.toLowerCase()) {
      case 'very active': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Discover Communities</span>
            </DialogTitle>
            <DialogDescription>
              Find groups that match your interests and financial goals
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            {message && (
              <Alert className={message.includes('Successfully') ? 'border-green-200 bg-green-50' : ''}>
                {message.includes('Successfully') ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                <AlertDescription className={message.includes('Successfully') ? 'text-green-800' : ''}>
                  {message}
                </AlertDescription>
              </Alert>
            )}

            {/* Search */}
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by goals, location, or interests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Search Results</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {searchResults.map((group) => (
                      <div key={group.id} className="p-3 border rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <h5 className="font-medium">{group.name}</h5>
                          <Badge>{group.memberCount} members</Badge>
                        </div>
                        <p className="text-muted-foreground">{group.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-muted-foreground">
                            <span className="flex items-center">
                              <MapPin className="w-3 h-3 mr-1" />
                              Global
                            </span>
                            <Badge variant="outline" className={getActivityColor(group.activity)}>
                              {group.activity}
                            </Badge>
                          </div>
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => showGroupPreview(group)}
                            >
                              Preview
                            </Button>
                            <Button 
                              size="sm"
                              onClick={() => joinGroup(group.id)}
                              disabled={loading}
                            >
                              {loading ? 'Joining...' : 'Join'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Recommended Groups */}
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <h3>Recommended for You</h3>
                </div>

                <div className="grid gap-3">
                  {groups.filter(group => group.isRecommended).map((group) => (
                    <Card key={group.id} className="border-blue-200">
                      <CardContent className="pt-6">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">{group.name}</h4>
                            <div className="flex items-center space-x-2">
                              <Badge>Recommended</Badge>
                              <Badge variant="outline">{group.memberCount} members</Badge>
                            </div>
                          </div>
                          
                          <p className="text-muted-foreground">{group.description}</p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 text-muted-foreground">
                              <span className="flex items-center">
                                <MapPin className="w-3 h-3 mr-1" />
                                Global
                              </span>
                              <Badge variant="outline" className={getActivityColor(group.activity)}>
                                {group.activity}
                              </Badge>
                            </div>
                            <div className="flex space-x-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => showGroupPreview(group)}
                              >
                                Preview
                              </Button>
                              <Button 
                                size="sm"
                                onClick={() => joinGroup(group.id)}
                                disabled={loading}
                              >
                                {loading ? 'Joining...' : 'Join'}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* All Groups */}
                <div className="space-y-3 mt-6">
                  <h4>All Communities</h4>
                  {groups.filter(group => !group.isRecommended).map((group) => (
                    <div key={group.id} className="p-3 border rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <h5 className="font-medium">{group.name}</h5>
                        <Badge variant="outline">{group.memberCount} members</Badge>
                      </div>
                      <p className="text-muted-foreground">{group.description}</p>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className={getActivityColor(group.activity)}>
                          {group.activity}
                        </Badge>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => showGroupPreview(group)}
                          >
                            Preview
                          </Button>
                          <Button 
                            size="sm"
                            onClick={() => joinGroup(group.id)}
                            disabled={loading}
                          >
                            {loading ? 'Joining...' : 'Join'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Group Preview Modal */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedGroup?.name}</DialogTitle>
            <DialogDescription>
              Preview this community to see recent activity and member engagement before joining.
            </DialogDescription>
          </DialogHeader>

          {selectedGroup && (
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Badge variant="outline">{selectedGroup.memberCount} members</Badge>
                <Badge variant="outline" className={getActivityColor(selectedGroup.activity)}>
                  {selectedGroup.activity}
                </Badge>
              </div>

              <p className="text-muted-foreground">{selectedGroup.description}</p>

              {/* Mock recent activity */}
              <div className="space-y-3">
                <h4 className="font-medium">Recent Activity</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start space-x-2">
                    <MessageCircle className="w-4 h-4 mt-1 text-blue-600" />
                    <div>
                      <p><strong>Sarah M.</strong> shared a budgeting tip</p>
                      <p className="text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <Heart className="w-4 h-4 mt-1 text-red-600" />
                    <div>
                      <p><strong>Mike R.</strong> celebrated paying off debt</p>
                      <p className="text-muted-foreground">5 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <TrendingUp className="w-4 h-4 mt-1 text-green-600" />
                    <div>
                      <p><strong>Lisa K.</strong> started a savings challenge</p>
                      <p className="text-muted-foreground">1 day ago</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button 
                  className="flex-1"
                  onClick={() => joinGroup(selectedGroup.id)}
                  disabled={loading}
                >
                  {loading ? 'Joining...' : 'Join Community'}
                </Button>
                <Button variant="outline" onClick={() => setShowPreview(false)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}