import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Input } from '../ui/input';
import { 
  MessageCircle, 
  Users, 
  Award, 
  Search,
  MapPin,
  Star,
  Plus
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { GroupDiscovery } from './GroupDiscovery';
import { ExpertSessions } from './ExpertSessions';

interface GroupChat {
  id: string;
  name: string;
  memberCount: number;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  category: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: string;
  rarity: 'common' | 'rare' | 'legendary';
}

export function CommunityHub() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showGroupDiscovery, setShowGroupDiscovery] = useState(false);

  const groupChats: GroupChat[] = [
    {
      id: '1',
      name: 'Emergency Fund Warriors',
      memberCount: 142,
      lastMessage: 'Just hit my $500 milestone! 💪',
      lastMessageTime: '2m ago',
      unreadCount: 3,
      category: 'Savings'
    },
    {
      id: '2',
      name: 'Freelancer Finance Squad',
      memberCount: 89,
      lastMessage: 'Anyone have tips for irregular income budgeting?',
      lastMessageTime: '15m ago',
      unreadCount: 0,
      category: 'Income'
    },
    {
      id: '3',
      name: 'Credit Building Champions',
      memberCount: 67,
      lastMessage: 'My score went up 15 points this month!',
      lastMessageTime: '1h ago',
      unreadCount: 1,
      category: 'Credit'
    },
    {
      id: '4',
      name: 'Local - San Francisco',
      memberCount: 34,
      lastMessage: 'Coffee meetup this weekend?',
      lastMessageTime: '3h ago',
      unreadCount: 0,
      category: 'Local'
    }
  ];

  const achievements: Achievement[] = [
    {
      id: '1',
      title: 'First Steps',
      description: 'Completed your first week of tracking',
      icon: '🎯',
      earnedAt: '2025-01-10',
      rarity: 'common'
    },
    {
      id: '2',
      title: 'Savings Streak',
      description: 'Saved money for 30 consecutive days',
      icon: '💰',
      earnedAt: '2025-01-12',
      rarity: 'rare'
    },
    {
      id: '3',
      title: 'Community Helper',
      description: 'Helped 5 community members with advice',
      icon: '🤝',
      earnedAt: '2025-01-14',
      rarity: 'rare'
    }
  ];

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'rare': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'common': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6 p-4 pb-20">
      {/* Header */}
      <div className="space-y-2">
        <h1>Community</h1>
        <p className="text-muted-foreground">Connect with others on similar financial journeys</p>
      </div>

      <Tabs defaultValue="groups" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="groups">Groups</TabsTrigger>
          <TabsTrigger value="discover">Discover</TabsTrigger>
          <TabsTrigger value="achievements">Badges</TabsTrigger>
          <TabsTrigger value="experts">Experts</TabsTrigger>
        </TabsList>

        {/* Group Chats */}
        <TabsContent value="groups" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <MessageCircle className="w-5 h-5" />
                  <span>Your Groups</span>
                </CardTitle>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => setShowGroupDiscovery(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Join Group
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {groupChats.map((chat) => (
                <div 
                  key={chat.id} 
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <div className="relative">
                    <Avatar>
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {chat.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {chat.unreadCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center">
                        {chat.unreadCount}
                      </Badge>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium truncate">{chat.name}</h4>
                      <span className="text-muted-foreground">{chat.lastMessageTime}</span>
                    </div>
                    <p className="text-muted-foreground truncate">{chat.lastMessage}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="outline">
                        {chat.category}
                      </Badge>
                      <span className="text-muted-foreground flex items-center">
                        <Users className="w-3 h-3 mr-1" />
                        {chat.memberCount}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Community Discovery */}
        <TabsContent value="discover" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Search className="w-5 h-5" />
                <span>Find Your Community</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by goals, location, or interests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4>Recommended Groups</h4>
                  <Button 
                    size="sm"
                    onClick={() => setShowGroupDiscovery(true)}
                  >
                    View All
                  </Button>
                </div>

                <div className="grid gap-3">
                  <div className="p-3 border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium">Debt-Free Journey</h5>
                      <Badge>234 members</Badge>
                    </div>
                    <p className="text-muted-foreground">
                      Support group for those paying off debt and building financial freedom
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-muted-foreground">
                        <span className="flex items-center">
                          <MapPin className="w-3 h-3 mr-1" />
                          Global
                        </span>
                        <span>Very Active</span>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => setShowGroupDiscovery(true)}
                      >
                        Preview & Join
                      </Button>
                    </div>
                  </div>
                  
                  <div className="p-3 border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium">Women in Finance</h5>
                      <Badge>156 members</Badge>
                    </div>
                    <p className="text-muted-foreground">
                      Empowering women to take control of their financial futures
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-muted-foreground">
                        <span className="flex items-center">
                          <MapPin className="w-3 h-3 mr-1" />
                          Global
                        </span>
                        <span>Active</span>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => setShowGroupDiscovery(true)}
                      >
                        Preview & Join
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-lg">
                <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-muted-foreground mb-2">
                  Can't find the right community?
                </p>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowGroupDiscovery(true)}
                >
                  Explore All Communities
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Achievements */}
        <TabsContent value="achievements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="w-5 h-5" />
                <span>Your Achievements</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3">
                {achievements.map((achievement) => (
                  <div 
                    key={achievement.id} 
                    className={`p-4 rounded-lg border-2 ${getRarityColor(achievement.rarity)}`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="">{achievement.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{achievement.title}</h4>
                          <Badge className={getRarityColor(achievement.rarity)}>
                            {achievement.rarity}
                          </Badge>
                        </div>
                        <p className="mt-1">{achievement.description}</p>
                        <p className="text-muted-foreground mt-2">
                          Earned on {new Date(achievement.earnedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="text-center p-4 border-2 border-dashed border-gray-300 rounded-lg">
                <Star className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-muted-foreground">
                  Keep working towards your goals to earn more badges!
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expert Sessions */}
        <TabsContent value="experts" className="space-y-4">
          <ExpertSessions />
        </TabsContent>
      </Tabs>

      {/* Group Discovery Modal */}
      <GroupDiscovery 
        isOpen={showGroupDiscovery} 
        onClose={() => setShowGroupDiscovery(false)} 
      />
    </div>
  );
}