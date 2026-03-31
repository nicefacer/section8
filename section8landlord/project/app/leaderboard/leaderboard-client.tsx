'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Trophy, Medal, Award, TrendingUp, ArrowLeft, Users, Flame, Activity, Circle } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { NavHeader } from '@/components/nav-header'
import { activityFeed, getOnlineCount } from '@/lib/seed-data'

interface LeaderboardEntry {
  id: string
  name: string
  email: string
  score: number
  metric: string
  rank: number
  city?: string
  avatar?: string
  isMock?: boolean
}

export default function LeaderboardClient() {
  const { data: session } = useSession()
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('progress')
  const [onlineUsers, setOnlineUsers] = useState(getOnlineCount())
  const [activityIndex, setActivityIndex] = useState(0)

  const currentUserEmail = session?.user?.email

  useEffect(() => {
    fetchLeaderboard()
  }, [category])

  // Simulate live online count
  useEffect(() => {
    const interval = setInterval(() => {
      setOnlineUsers(prev => {
        const change = Math.floor(Math.random() * 3) - 1
        return Math.max(8, Math.min(35, prev + change))
      })
    }, 15000)
    return () => clearInterval(interval)
  }, [])

  // Rotate activity feed
  useEffect(() => {
    const interval = setInterval(() => {
      setActivityIndex(prev => (prev + 1) % activityFeed.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchLeaderboard = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/leaderboard?category=${category}`)
      if (res.ok) {
        const data = await res.json()
        setLeaderboard(data.leaderboard)
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
      toast.error('Failed to load leaderboard')
    } finally {
      setLoading(false)
    }
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-6 w-6 text-yellow-500" />
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />
    if (rank === 3) return <Award className="h-6 w-6 text-amber-600" />
    return <div className="h-6 w-6 flex items-center justify-center text-sm font-bold">{rank}</div>
  }

  const getRankBadge = (rank: number) => {
    if (rank <= 3) return 'default'
    if (rank <= 10) return 'secondary'
    return 'outline'
  }

  return (
    <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <NavHeader />
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <TrendingUp className="h-8 w-8" />
            Leaderboard
          </h1>
          <p className="text-muted-foreground mt-1">
            See how you rank against other students
          </p>
        </div>

        {/* Live Activity Bar */}
        <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="relative">
                <Users className="h-8 w-8 text-green-500" />
                <Circle className="absolute -top-1 -right-1 h-3 w-3 text-green-500 fill-green-500 animate-pulse" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{onlineUsers}</p>
                <p className="text-sm text-muted-foreground">Students Online Now</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 border-orange-500/20">
            <CardContent className="p-4 flex items-center gap-3">
              <Flame className="h-8 w-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{leaderboard.length}</p>
                <p className="text-sm text-muted-foreground">Active Members</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border-blue-500/20">
            <CardContent className="p-4 flex items-center gap-3">
              <Activity className="h-8 w-8 text-blue-500" />
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">
                  <span className="text-blue-600 dark:text-blue-400">{activityFeed[activityIndex].user}</span>
                  {' '}{activityFeed[activityIndex].text}
                </p>
                <p className="text-xs text-muted-foreground">{activityFeed[activityIndex].time}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={category} onValueChange={setCategory} className="space-y-4">
          <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-3 gap-2">
            <TabsTrigger value="progress">Course Progress</TabsTrigger>
            <TabsTrigger value="quizzes">Quiz Scores</TabsTrigger>
            <TabsTrigger value="engagement">Engagement</TabsTrigger>
          </TabsList>

        {['progress', 'quizzes', 'engagement'].map((cat) => (
          <TabsContent key={cat} value={cat}>
            <Card>
              <CardHeader>
                <CardTitle>
                  {cat === 'progress' && 'Top Students by Course Progress'}
                  {cat === 'quizzes' && 'Top Students by Quiz Performance'}
                  {cat === 'engagement' && 'Most Active Students'}
                </CardTitle>
                <CardDescription>
                  {cat === 'progress' && 'Ranked by number of lessons completed'}
                  {cat === 'quizzes' && 'Ranked by average quiz scores'}
                  {cat === 'engagement' && 'Ranked by discussion participation'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded animate-pulse" />
                    ))}
                  </div>
                ) : leaderboard.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No data available yet
                  </div>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.map((entry) => {
                      const isCurrentUser = entry.email === currentUserEmail
                      return (
                        <div
                          key={entry.id}
                          className={`flex items-center gap-4 p-4 rounded-lg border transition-all hover:shadow-md ${
                            isCurrentUser ? 'bg-blue-50 dark:bg-blue-950 border-blue-300 ring-2 ring-blue-500/20' : 'bg-card hover:bg-accent/50'
                          }`}
                        >
                          <div className="flex-shrink-0 w-12 flex justify-center">
                            {getRankIcon(entry.rank)}
                          </div>
                          <div className="flex-shrink-0">
                            {entry.avatar ? (
                              <span className="text-3xl">{entry.avatar}</span>
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                                {entry.name?.charAt(0) || '?'}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold truncate">
                                {entry.name}
                                {isCurrentUser && (
                                  <span className="ml-2 text-sm text-blue-600 font-normal">(You)</span>
                                )}
                              </h3>
                              {entry.rank <= 3 && (
                                <Badge variant={getRankBadge(entry.rank)} className="flex-shrink-0">
                                  {entry.rank === 1 ? '🥇 Champion' : entry.rank === 2 ? '🥈 Runner-up' : '🥉 Top 3'}
                                </Badge>
                              )}
                              {entry.rank > 3 && entry.rank <= 10 && (
                                <Badge variant="secondary" className="flex-shrink-0">Top 10</Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span>{entry.metric}</span>
                              {entry.city && (
                                <>
                                  <span>•</span>
                                  <span className="truncate">{entry.city}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="text-2xl font-bold text-muted-foreground">
                            #{entry.rank}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
        </Tabs>
      </div>
    </div>
  )
}
