'use client'

import { useState, useEffect } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Trophy,
  Medal,
  Award,
  Crown,
  Star,
  RefreshCw,
  ArrowLeft,
  LayoutDashboard,
  TrendingUp,
  BookOpen,
  MessageSquare,
  Target,
  Flame
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

interface LeaderboardEntry {
  rank: number
  user: {
    id: string
    name: string
    email: string
    role: string
  }
  score: number
  metric: string
  streak?: number
}

type LeaderboardType = 'points' | 'progress' | 'quizzes' | 'discussions' | 'streaks'

const leaderboardConfig = {
  points: { title: 'Total Points', icon: Star, color: 'text-yellow-500' },
  progress: { title: 'Course Progress', icon: BookOpen, color: 'text-blue-500' },
  quizzes: { title: 'Quiz Performance', icon: Target, color: 'text-green-500' },
  discussions: { title: 'Community Engagement', icon: MessageSquare, color: 'text-purple-500' },
  streaks: { title: 'Learning Streaks', icon: Flame, color: 'text-orange-500' },
}

export default function AdminLeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [leaderboardType, setLeaderboardType] = useState<LeaderboardType>('points')
  const [timeframe, setTimeframe] = useState('all')

  useEffect(() => {
    fetchLeaderboard()
  }, [leaderboardType, timeframe])

  const fetchLeaderboard = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        type: leaderboardType,
        timeframe,
      })
      const res = await fetch(`/api/leaderboard?${params}`)
      const data = await res.json()
      if (data.leaderboard) {
        setLeaderboard(data.leaderboard)
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
      toast.error('Failed to load leaderboard')
    } finally {
      setLoading(false)
    }
  }

  const getInitials = (name: string | undefined | null) => {
    if (!name) return 'N/A'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-6 w-6 text-yellow-500" />
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />
      case 3:
        return <Medal className="h-6 w-6 text-amber-600" />
      default:
        return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>
    }
  }

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <Badge className="bg-yellow-500 text-white">🥇 1st Place</Badge>
      case 2:
        return <Badge className="bg-gray-400 text-white">🥈 2nd Place</Badge>
      case 3:
        return <Badge className="bg-amber-600 text-white">🥉 3rd Place</Badge>
      default:
        return null
    }
  }

  const config = leaderboardConfig[leaderboardType]
  const Icon = config.icon

  // Stats for top performers
  const topPerformer = leaderboard[0]
  const totalParticipants = leaderboard.length
  const avgScore = leaderboard.length > 0 
    ? Math.round(leaderboard.reduce((acc, e) => acc + e.score, 0) / leaderboard.length)
    : 0

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Navigation */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <Link href="/admin">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden xs:inline">Back to Admin</span>
              <span className="xs:hidden">Admin</span>
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2">
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden xs:inline">Main Dashboard</span>
              <span className="xs:hidden">Dashboard</span>
            </Button>
          </Link>
        </div>

        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 sm:gap-3">
            <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500" />
            Leaderboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Track student performance and engagement across different metrics
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900 border-yellow-200">
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <Crown className="h-8 w-8 text-yellow-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Top Performer</p>
                  <p className="font-bold">{topPerformer?.user?.name || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{totalParticipants}</div>
              <p className="text-xs text-muted-foreground">Total Participants</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{topPerformer?.score || 0}</div>
              <p className="text-xs text-muted-foreground">Highest Score</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{avgScore}</div>
              <p className="text-xs text-muted-foreground">Average Score</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex flex-wrap gap-2">
                <Select value={leaderboardType} onValueChange={(v) => setLeaderboardType(v as LeaderboardType)}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="points">
                      <span className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" /> Total Points
                      </span>
                    </SelectItem>
                    <SelectItem value="progress">
                      <span className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-blue-500" /> Course Progress
                      </span>
                    </SelectItem>
                    <SelectItem value="quizzes">
                      <span className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-green-500" /> Quiz Performance
                      </span>
                    </SelectItem>
                    <SelectItem value="discussions">
                      <span className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-purple-500" /> Discussions
                      </span>
                    </SelectItem>
                    <SelectItem value="streaks">
                      <span className="flex items-center gap-2">
                        <Flame className="h-4 w-4 text-orange-500" /> Streaks
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" onClick={fetchLeaderboard} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Top 3 Podium - Mobile: stacked vertically with 1st on top, Desktop: traditional podium */}
        {leaderboard.length >= 3 && (
          <>
            {/* Mobile View: Vertical stack with 1st place prominent */}
            <div className="flex flex-col gap-3 md:hidden">
              {/* 1st Place */}
              <Card className="border-yellow-400 border-2 bg-gradient-to-b from-yellow-50 to-white dark:from-yellow-950 dark:to-background">
                <CardContent className="py-4 flex items-center gap-4">
                  <div className="flex-shrink-0">
                    <Crown className="h-10 w-10 text-yellow-500" />
                  </div>
                  <Avatar className="h-12 w-12 ring-2 ring-yellow-400 flex-shrink-0">
                    <AvatarFallback className="text-sm bg-yellow-100">{getInitials(leaderboard[0]?.user?.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-yellow-500 text-white text-xs">🥇 1st</Badge>
                    </div>
                    <p className="font-bold truncate">{leaderboard[0]?.user?.name || 'N/A'}</p>
                    <p className="text-xs text-muted-foreground truncate">{leaderboard[0]?.user?.email || 'N/A'}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xl font-bold text-yellow-600">{leaderboard[0].score}</p>
                    <p className="text-xs text-muted-foreground">{leaderboard[0].metric}</p>
                  </div>
                </CardContent>
              </Card>

              {/* 2nd Place */}
              <Card className="border-gray-300">
                <CardContent className="py-3 flex items-center gap-3">
                  <Medal className="h-8 w-8 text-gray-400 flex-shrink-0" />
                  <Avatar className="h-10 w-10 flex-shrink-0">
                    <AvatarFallback className="text-xs bg-gray-100">{getInitials(leaderboard[1]?.user?.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <Badge className="bg-gray-400 text-white text-xs">🥈 2nd</Badge>
                    <p className="font-medium text-sm truncate">{leaderboard[1]?.user?.name || 'N/A'}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-bold">{leaderboard[1].score}</p>
                    <p className="text-xs text-muted-foreground">{leaderboard[1].metric}</p>
                  </div>
                </CardContent>
              </Card>

              {/* 3rd Place */}
              <Card className="border-amber-400">
                <CardContent className="py-3 flex items-center gap-3">
                  <Medal className="h-7 w-7 text-amber-600 flex-shrink-0" />
                  <Avatar className="h-10 w-10 flex-shrink-0">
                    <AvatarFallback className="text-xs bg-amber-100">{getInitials(leaderboard[2]?.user?.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <Badge className="bg-amber-600 text-white text-xs">🥉 3rd</Badge>
                    <p className="font-medium text-sm truncate">{leaderboard[2]?.user?.name || 'N/A'}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-bold">{leaderboard[2].score}</p>
                    <p className="text-xs text-muted-foreground">{leaderboard[2].metric}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Desktop View: Traditional podium layout */}
            <div className="hidden md:grid gap-4 md:grid-cols-3">
              {/* 2nd Place */}
              <Card className="md:mt-8 border-gray-300">
                <CardContent className="pt-6 text-center">
                  <Medal className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <Avatar className="h-16 w-16 mx-auto mb-2">
                    <AvatarFallback className="text-xl bg-gray-100">{getInitials(leaderboard[1]?.user?.name)}</AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold">{leaderboard[1]?.user?.name || 'N/A'}</h3>
                  <p className="text-sm text-muted-foreground">{leaderboard[1]?.user?.email || 'N/A'}</p>
                  <div className="mt-2">
                    <Badge className="bg-gray-400 text-white">🥈 2nd Place</Badge>
                  </div>
                  <p className="text-2xl font-bold mt-2">{leaderboard[1].score}</p>
                  <p className="text-xs text-muted-foreground">{leaderboard[1].metric}</p>
                </CardContent>
              </Card>

              {/* 1st Place */}
              <Card className="border-yellow-400 border-2 bg-gradient-to-b from-yellow-50 to-white dark:from-yellow-950 dark:to-background">
                <CardContent className="pt-6 text-center">
                  <Crown className="h-16 w-16 text-yellow-500 mx-auto mb-2" />
                  <Avatar className="h-20 w-20 mx-auto mb-2 ring-4 ring-yellow-400">
                    <AvatarFallback className="text-2xl bg-yellow-100">{getInitials(leaderboard[0]?.user?.name)}</AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold text-lg">{leaderboard[0]?.user?.name || 'N/A'}</h3>
                  <p className="text-sm text-muted-foreground">{leaderboard[0]?.user?.email || 'N/A'}</p>
                  <div className="mt-2">
                    <Badge className="bg-yellow-500 text-white">🥇 1st Place</Badge>
                  </div>
                  <p className="text-3xl font-bold mt-2 text-yellow-600">{leaderboard[0].score}</p>
                  <p className="text-xs text-muted-foreground">{leaderboard[0].metric}</p>
                </CardContent>
              </Card>

              {/* 3rd Place */}
              <Card className="md:mt-12 border-amber-400">
                <CardContent className="pt-6 text-center">
                  <Medal className="h-10 w-10 text-amber-600 mx-auto mb-2" />
                  <Avatar className="h-14 w-14 mx-auto mb-2">
                    <AvatarFallback className="text-lg bg-amber-100">{getInitials(leaderboard[2]?.user?.name)}</AvatarFallback>
                  </Avatar>
                  <h3 className="font-bold">{leaderboard[2]?.user?.name || 'N/A'}</h3>
                  <p className="text-sm text-muted-foreground">{leaderboard[2]?.user?.email || 'N/A'}</p>
                  <div className="mt-2">
                    <Badge className="bg-amber-600 text-white">🥉 3rd Place</Badge>
                  </div>
                  <p className="text-xl font-bold mt-2">{leaderboard[2].score}</p>
                  <p className="text-xs text-muted-foreground">{leaderboard[2].metric}</p>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {/* Full Leaderboard Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Icon className={`h-5 w-5 ${config.color}`} />
              {config.title} Rankings
            </CardTitle>
            <CardDescription>Complete leaderboard with all participants</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No data available for this leaderboard</p>
              </div>
            ) : (
              <>
                {/* Mobile View: Card-based list */}
                <div className="space-y-2 md:hidden">
                {leaderboard.map((entry) => (
                  <div 
                    key={entry.user?.id || entry.rank} 
                    className={`flex items-center gap-3 p-3 rounded-lg border ${entry.rank <= 3 ? 'bg-muted/50' : ''}`}
                  >
                    <div className="w-8 flex-shrink-0 text-center">
                      {getRankIcon(entry.rank)}
                    </div>
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarFallback className="text-xs">{getInitials(entry.user?.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{entry.user?.name || 'N/A'}</p>
                      <p className="text-xs text-muted-foreground truncate">{entry.user?.email || 'N/A'}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold">{entry.score}</p>
                      <p className="text-xs text-muted-foreground">{entry.metric}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop View: Table layout */}
              <div className="hidden md:block border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Rank</TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-right">Score</TableHead>
                      <TableHead className="text-right">Metric</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaderboard.map((entry) => (
                      <TableRow key={entry.user?.id || entry.rank} className={entry.rank <= 3 ? 'bg-muted/50' : ''}>
                        <TableCell>
                          <div className="flex items-center justify-center">
                            {getRankIcon(entry.rank)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">{getInitials(entry.user?.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{entry.user?.name || 'N/A'}</p>
                              {entry.rank <= 3 && getRankBadge(entry.rank)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{entry.user?.email || 'N/A'}</TableCell>
                        <TableCell className="text-right font-bold">{entry.score}</TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground">{entry.metric}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
