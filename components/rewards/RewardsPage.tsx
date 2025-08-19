import React, { useState, useEffect } from 'react'
import { useSupabaseClient, useUser } from '@supabase/auth-helpers-react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { 
  Trophy, 
  Star, 
  Award, 
  TrendingUp, 
  Users, 
  Zap,
  Crown,
  Medal,
  Target,
  Gift
} from 'lucide-react'
import type { Database } from '@/types/supabase'

interface UserStats {
  points: number
  rank: number
  totalUsers: number
}

interface Reward {
  id: string
  badge_type: 'streak' | 'referral' | 'achievement' | 'milestone'
  badge_name: string
  badge_description: string | null
  points_awarded: number
  created_at: string
  metadata: any
}

interface LeaderboardEntry {
  rank: number
  points: number
  user: {
    id: string
    name: string | null
    email: string
  }
}

export const RewardsPage: React.FC = () => {
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [rewards, setRewards] = useState<Reward[]>([])
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  
  const supabase = useSupabaseClient<Database>()
  const user = useUser()

  useEffect(() => {
    if (user) {
      fetchRewardsData()
    } else {
      // If no user, set loading to false to prevent infinite loading state
      setLoading(false)
    }
  }, [user])

  const fetchRewardsData = async () => {
    try {
      setLoading(true)
      
      // Get user stats
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('points')
        .eq('id', user?.id || '')
        .single()

      if (userError) {
        console.error('Error fetching user data:', userError)
        // Set loading to false and return early
        setLoading(false)
        return
      }

      // Get user's rank
      const { data: rankData, error: rankError } = await supabase
        .from('leaderboards')
        .select('rank')
        .eq('user_id', user?.id || '')
        .single()

      if (rankError) {
        console.error('Error fetching rank data:', rankError)
        // Continue with partial data
      }

      // Get total users count
      const { count: totalUsers, error: countError } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })

      if (countError) {
        console.error('Error fetching total users:', countError)
        // Continue with partial data
      }

      // Set user stats with real data from API
      setUserStats({
        points: userData?.points || 0,
        rank: rankData?.rank || 0,
        totalUsers: totalUsers || 0 
      })

      // Get user's rewards
      const { data: rewardsData, error: rewardsError } = await supabase
        .from('rewards')
        .select('*')
        .eq('user_id', user?.id || '')
        .order('created_at', { ascending: false })

      if (rewardsError) {
        console.error('Error fetching rewards:', rewardsError)
        setRewards([]) // Set empty array instead of throwing
      } else {
        setRewards(rewardsData || [])
      }

      // Get leaderboard
      const { data: leaderboardData, error: leaderboardError } = await supabase
        .from('leaderboards')
        .select(`
          rank,
          points,
          user:users (
            id,
            name,
            email
          )
        `)
        .order('rank', { ascending: true })
        .limit(50)

      if (leaderboardError) {
        console.error('Error fetching leaderboard:', leaderboardError)
        // Set empty leaderboard as fallback
        setLeaderboard([])
      } else {
        setLeaderboard((leaderboardData || []).map(entry => ({
          ...entry,
          rank: entry.rank || 0
        })))
      }
    } catch (error) {
      console.error('Failed to fetch rewards data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getBadgeIcon = (badgeType: string) => {
    switch (badgeType) {
      case 'streak':
        return <Zap className="w-5 h-5" />
      case 'referral':
        return <Users className="w-5 h-5" />
      case 'achievement':
        return <Trophy className="w-5 h-5" />
      case 'milestone':
        return <Target className="w-5 h-5" />
      default:
        return <Star className="w-5 h-5" />
    }
  }

  const getBadgeColor = (badgeType: string) => {
    switch (badgeType) {
      case 'streak':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'referral':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'achievement':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'milestone':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />
    if (rank === 3) return <Award className="w-5 h-5 text-amber-600" />
    return null
  }

  if (loading) {
    return (
      <div className="space-y-6 p-4 pb-20">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 pb-20">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Trophy className="w-6 h-6" />
          Rewards & Leaderboard
        </h1>
        <p className="text-muted-foreground">
          Track your progress and compete with others
        </p>
      </div>

      {/* User Stats Card */}
      {userStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="w-5 h-5" />
              Your Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {userStats.points}
                </p>
                <p className="text-sm text-muted-foreground">Total Points</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  #{userStats.rank}
                </p>
                <p className="text-sm text-muted-foreground">Current Rank</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {userStats.totalUsers}
                </p>
                <p className="text-sm text-muted-foreground">Total Users</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="rewards" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="rewards">Your Rewards</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="rewards" className="space-y-4">
          {/* Rewards List */}
          {rewards.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Your Badges & Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {rewards.map((reward) => (
                    <div
                      key={reward.id}
                      className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg"
                    >
                      <div className={`p-2 rounded-full ${getBadgeColor(reward.badge_type)}`}>
                        {getBadgeIcon(reward.badge_type)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{reward.badge_name}</h4>
                        {reward.badge_description && (
                          <p className="text-sm text-muted-foreground">
                            {reward.badge_description}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Earned {new Date(reward.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      {reward.points_awarded > 0 && (
                        <Badge variant="secondary">
                          +{reward.points_awarded} pts
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Gift className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-2">No rewards yet</h3>
                <p className="text-sm text-muted-foreground">
                  Start using the app to earn badges and points!
                </p>
              </CardContent>
            </Card>
          )}

          {/* Available Badges */}
          <Card>
            <CardHeader>
              <CardTitle>Available Badges</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg opacity-60">
                  <div className="p-2 rounded-full bg-gray-100">
                    <Zap className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-500">7-Day Streak</h4>
                    <p className="text-sm text-muted-foreground">
                      Use the app for 7 consecutive days
                    </p>
                  </div>
                  <Badge variant="outline">Locked</Badge>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg opacity-60">
                  <div className="p-2 rounded-full bg-gray-100">
                    <Users className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-500">Referral Master</h4>
                    <p className="text-sm text-muted-foreground">
                      Refer 5 friends to the platform
                    </p>
                  </div>
                  <Badge variant="outline">Locked</Badge>
                </div>
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg opacity-60">
                  <div className="p-2 rounded-full bg-gray-100">
                    <Trophy className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-500">Top 10</h4>
                    <p className="text-sm text-muted-foreground">
                      Reach the top 10 on the leaderboard
                    </p>
                  </div>
                  <Badge variant="outline">Locked</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-4">
          {/* Leaderboard */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Global Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {leaderboard.map((entry) => (
                  <div
                    key={entry.user.id}
                    className={`flex items-center gap-4 p-3 rounded-lg ${
                      entry.user.id === user?.id 
                        ? 'bg-blue-50 border border-blue-200' 
                        : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-[60px]">
                      {getRankIcon(entry.rank)}
                      <span className="font-bold text-lg">#{entry.rank}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">
                        {entry.user.name || entry.user.email}
                        {entry.user.id === user?.id && (
                          <Badge variant="secondary" className="ml-2">
                            You
                          </Badge>
                        )}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">{entry.points}</p>
                      <p className="text-xs text-muted-foreground">points</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Leaderboard Info */}
          <Card>
            <CardHeader>
              <CardTitle>How to Climb the Leaderboard</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-bold text-blue-600">1</span>
                </div>
                <div>
                  <p className="font-medium">Use AI interactions</p>
                  <p className="text-sm text-muted-foreground">
                    Each AI interaction earns you points
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-bold text-blue-600">2</span>
                </div>
                <div>
                  <p className="font-medium">Refer friends</p>
                  <p className="text-sm text-muted-foreground">
                    Earn 50 points for each successful referral
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-bold text-blue-600">3</span>
                </div>
                <div>
                  <p className="font-medium">Complete achievements</p>
                  <p className="text-sm text-muted-foreground">
                    Unlock badges for bonus points
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
