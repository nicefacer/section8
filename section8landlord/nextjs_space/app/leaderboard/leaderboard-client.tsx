'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Trophy, Medal, Award, TrendingUp, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { NavHeader } from '@/components/nav-header'

interface LeaderboardEntry {
  id: string
  name: string
  email: string
  score: number
  metric: string
  rank: number
}

export default function LeaderboardClient() {
  const { data: session } = useSession()
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('progress')

  const currentUserEmail = session?.user?.email

  useEffect(() => {
    fetchLeaderboard()
  }, [category])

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
    <div className="min-h-screen bg-background">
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
                          className={`flex items-center gap-4 p-4 rounded-lg border ${
                            isCurrentUser ? 'bg-blue-50 dark:bg-blue-950 border-blue-300' : 'bg-card'
                          }`}
                        >
                          <div className="flex-shrink-0 w-12 flex justify-center">
                            {getRankIcon(entry.rank)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">
                                {entry.name}
                                {isCurrentUser && (
                                  <span className="ml-2 text-sm text-blue-600 font-normal">(You)</span>
                                )}
                              </h3>
                              {entry.rank <= 10 && (
                                <Badge variant={getRankBadge(entry.rank)}>Top {entry.rank}</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{entry.metric}</p>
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
