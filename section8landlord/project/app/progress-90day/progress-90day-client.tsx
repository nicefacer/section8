'use client'

import { useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { NavHeader } from '@/components/nav-header'
import { 
  Target, 
  Calendar, 
  CheckCircle2, 
  Circle, 
  ChevronDown, 
  ChevronUp, 
  Play, 
  Download, 
  ExternalLink,
  Award,
  Zap,
  TrendingUp,
  Clock,
  RotateCcw,
  ArrowLeft,
  Sparkles,
  Trophy,
  Flame,
  Star,
  Crown,
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { WEEK_THEMES, ENCOURAGEMENT_MESSAGES, type TaskWithCompletion, type StudentBadge, type WeekProgress } from '@/lib/90day-progress-types'

interface Props {
  progress: {
    id: string
    userId: string
    startDate: string
    endDate: string
    currentWeek: number
    overallProgress: number
    daysActive: number
    lastActiveAt: string
    isCompleted: boolean
    completedAt?: string
    daysRemaining: number
    daysElapsed: number
    totalTasks: number
    completedTasks: number
    overallPercentage: number
  }
  tasks: TaskWithCompletion[]
  badges: StudentBadge[]
  recentActivity: any[]
  userName: string
  serialId?: string
}

export function Progress90DayClient({
  progress,
  tasks,
  badges,
  recentActivity,
  userName,
  serialId,
}: Props) {
  const [localTasks, setLocalTasks] = useState(tasks)
  const [localProgress, setLocalProgress] = useState(progress)
  const [expandedWeeks, setExpandedWeeks] = useState<number[]>([progress.currentWeek])
  const [isLoading, setIsLoading] = useState<string | null>(null)

  // Calculate week progress
  const weekProgress: WeekProgress[] = Array.from({ length: 12 }, (_, i) => i + 1).map(week => {
    const weekTasks = localTasks.filter(t => t.week === week)
    const completedCount = weekTasks.filter(t => t.isCompleted).length
    return {
      week,
      tasks: weekTasks,
      completedCount,
      totalCount: weekTasks.length,
      percentage: weekTasks.length > 0 ? Math.round((completedCount / weekTasks.length) * 100) : 0,
    }
  })

  // Get random encouragement message
  const encouragementMessage = ENCOURAGEMENT_MESSAGES[Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length)]

  // Calculate stats
  const completedWeeks = weekProgress.filter(w => w.percentage === 100).length
  const inProgressWeeks = weekProgress.filter(w => w.percentage > 0 && w.percentage < 100).length

  // Get earned badges
  const earnedBadges = badges.filter(b => b.isEarned)
  const unearnedBadges = badges.filter(b => !b.isEarned)

  const toggleTask = useCallback(async (taskId: string, week: number, currentStatus: boolean) => {
    setIsLoading(taskId)
    
    try {
      const response = await fetch('/api/progress-90day/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          week,
          isCompleted: !currentStatus,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update task')
      }

      const data = await response.json()

      // Update local state
      setLocalTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, isCompleted: !currentStatus, completion: data.completion }
          : task
      ))

      // Update progress
      const completedCount = localTasks.filter(t => t.id === taskId ? !currentStatus : t.isCompleted).length
      const newPercentage = Math.round((completedCount / localTasks.length) * 100)
      
      setLocalProgress(prev => ({
        ...prev,
        completedTasks: completedCount,
        overallPercentage: newPercentage,
      }))

      toast.success(!currentStatus ? '✅ Task completed! Great job!' : 'Task marked incomplete')
    } catch (error) {
      console.error('Error toggling task:', error)
      toast.error('Failed to update task. Please try again.')
    } finally {
      setIsLoading(null)
    }
  }, [localTasks])

  const toggleWeekExpansion = (week: number) => {
    setExpandedWeeks(prev => 
      prev.includes(week) 
        ? prev.filter(w => w !== week)
        : [...prev, week]
    )
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'video': return <Play className="h-4 w-4 text-blue-500" />
      case 'tool': return <Download className="h-4 w-4 text-green-500" />
      case 'action': return <ExternalLink className="h-4 w-4 text-amber-500" />
      case 'milestone': return <Trophy className="h-4 w-4 text-purple-500" />
      default: return <Circle className="h-4 w-4" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'video': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
      case 'tool': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
      case 'action': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
      case 'milestone': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
      default: return 'bg-slate-100 text-slate-700'
    }
  }

  const getBadgeIcon = (iconName: string | undefined | null) => {
    const safeIconName = iconName || 'Award'
    const icons: Record<string, React.ReactNode> = {
      'Zap': <Zap className="h-5 w-5" />,
      'CheckCircle': <CheckCircle2 className="h-5 w-5" />,
      'MapPin': <Target className="h-5 w-5" />,
      'Home': <Trophy className="h-5 w-5" />,
      'CheckSquare': <CheckCircle2 className="h-5 w-5" />,
      'Trophy': <Trophy className="h-5 w-5" />,
      'Users': <Award className="h-5 w-5" />,
      'Award': <Award className="h-5 w-5" />,
      'Flame': <Flame className="h-5 w-5" />,
      'Package': <Star className="h-5 w-5" />,
    }
    return icons[safeIconName] || <Award className="h-5 w-5" />
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="relative">
        {/* Background Effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/10 blur-3xl" />
          <div className="absolute top-40 right-0 h-96 w-96 rounded-full bg-gradient-to-bl from-cyan-500/15 to-blue-500/10 blur-3xl" />
          <div className="absolute bottom-20 left-0 h-96 w-96 rounded-full bg-gradient-to-tr from-emerald-500/10 to-teal-500/5 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="border-slate-700 text-slate-300 hover:text-white">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-300">
                    <Target className="h-3.5 w-3.5" />
                    90-Day Mission
                  </span>
                  {serialId && (
                    <span className="text-xs text-amber-400/80 font-mono">
                      Reg ID: {serialId}
                    </span>
                  )}
                </div>
                
                <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {userName}, Your 90-Day Property Journey
                </h1>
                
                <p className="text-lg text-slate-400 max-w-2xl">
                  {encouragementMessage}
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link href="/course">
                    <Button className="bg-amber-500 text-slate-950 hover:bg-amber-400">
                      <Play className="mr-2 h-4 w-4" />
                      Continue Course
                    </Button>
                  </Link>
                  <Link href="/deal-engine">
                    <Button variant="outline" className="border-slate-600 text-slate-300 hover:text-white hover:border-slate-500">
                      <Target className="mr-2 h-4 w-4" />
                      Find Properties
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Progress Overview Card */}
              <Card className="border-slate-800 bg-slate-900/80 backdrop-blur">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-emerald-500" />
                    Journey Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Overall Completion</span>
                      <span className="text-2xl font-bold text-white">{localProgress.overallPercentage}%</span>
                    </div>
                    <Progress value={localProgress.overallPercentage} className="h-3" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="text-center p-3 bg-slate-800/50 rounded-lg">
                      <div className="text-2xl font-bold text-emerald-400">{localProgress.daysElapsed}</div>
                      <div className="text-xs text-slate-400">Days In</div>
                    </div>
                    <div className="text-center p-3 bg-slate-800/50 rounded-lg">
                      <div className="text-2xl font-bold text-amber-400">{localProgress.daysRemaining}</div>
                      <div className="text-xs text-slate-400">Days Left</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-lg font-semibold text-white">{completedWeeks}</div>
                      <div className="text-xs text-slate-400">Weeks Done</div>
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-white">{inProgressWeeks}</div>
                      <div className="text-xs text-slate-400">In Progress</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid gap-4 md:grid-cols-4 mb-8">
            <Card className="border-slate-800 bg-slate-900/60">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{localProgress.completedTasks}</div>
                  <div className="text-xs text-slate-400">Tasks Completed</div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-900/60">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-amber-500/20 rounded-lg">
                  <Calendar className="h-5 w-5 text-amber-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{localProgress.daysActive}</div>
                  <div className="text-xs text-slate-400">Days Active</div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-900/60">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Award className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{earnedBadges.length}</div>
                  <div className="text-xs text-slate-400">Badges Earned</div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-900/60">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <Clock className="h-5 w-5 text-emerald-400" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{progress.currentWeek}</div>
                  <div className="text-xs text-slate-400">Current Week</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            {/* Weekly Tasks */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Weekly Tasks</h2>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setExpandedWeeks(Array.from({ length: 12 }, (_, i) => i + 1))}
                    className="border-slate-700 text-slate-300"
                  >
                    Expand All
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setExpandedWeeks([progress.currentWeek])}
                    className="border-slate-700 text-slate-300"
                  >
                    Collapse All
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                {weekProgress.map((week) => {
                  const theme = WEEK_THEMES[week.week]
                  const isExpanded = expandedWeeks.includes(week.week)
                  const isCurrentWeek = week.week === progress.currentWeek

                  return (
                    <Collapsible
                      key={week.week}
                      open={isExpanded}
                      onOpenChange={() => toggleWeekExpansion(week.week)}
                    >
                      <Card className={cn(
                        "border-slate-800 overflow-hidden transition-all",
                        isCurrentWeek && "border-amber-500/50 ring-1 ring-amber-500/20"
                      )}>
                        <CollapsibleTrigger asChild>
                          <CardHeader className={cn(
                            "cursor-pointer hover:bg-slate-800/50 transition-colors py-4",
                            isCurrentWeek && "bg-amber-500/5"
                          )}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                <div className={cn(
                                  "w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg",
                                  theme.color
                                )}>
                                  {week.week}
                                </div>
                                <div>
                                  <CardTitle className="text-base text-white">
                                    Week {week.week}: {theme.title}
                                  </CardTitle>
                                  <CardDescription className="text-slate-400">
                                    {theme.focus} • {week.completedCount}/{week.totalCount} tasks
                                  </CardDescription>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-right">
                                  <div className={cn(
                                    "text-lg font-bold",
                                    week.percentage === 100 ? "text-emerald-400" : "text-white"
                                  )}>
                                    {week.percentage}%
                                  </div>
                                  <Progress value={week.percentage} className="w-24 h-2" />
                                </div>
                                {isExpanded ? (
                                  <ChevronUp className="h-5 w-5 text-slate-400" />
                                ) : (
                                  <ChevronDown className="h-5 w-5 text-slate-400" />
                                )}
                              </div>
                            </div>
                          </CardHeader>
                        </CollapsibleTrigger>

                        <CollapsibleContent>
                          <CardContent className="pt-0 pb-4">
                            <div className="space-y-2">
                              {week.tasks.map((task) => (
                                <div
                                  key={task.id}
                                  className={cn(
                                    "flex items-start gap-3 p-3 rounded-lg transition-all",
                                    task.isCompleted 
                                      ? "bg-emerald-500/5 border border-emerald-500/20" 
                                      : "bg-slate-800/30 border border-slate-700/50 hover:bg-slate-800/50"
                                  )}
                                >
                                  <Checkbox
                                    checked={task.isCompleted}
                                    onCheckedChange={() => toggleTask(task.id, week.week, task.isCompleted)}
                                    disabled={isLoading === task.id}
                                    className={cn(
                                      "mt-0.5 h-5 w-5 border-2",
                                      task.isCompleted 
                                        ? "bg-emerald-500 border-emerald-500 text-white" 
                                        : "border-slate-500"
                                    )}
                                  />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className={cn(
                                        "text-xs px-2 py-0.5 rounded-full font-medium",
                                        getCategoryColor(task.category)
                                      )}>
                                        {task.category}
                                      </span>
                                      {task.estimatedMinutes && (
                                        <span className="text-xs text-slate-500">
                                          ~{task.estimatedMinutes} min
                                        </span>
                                      )}
                                    </div>
                                    <p className={cn(
                                      "font-medium mt-1",
                                      task.isCompleted ? "text-slate-400 line-through" : "text-slate-200"
                                    )}>
                                      {task.title}
                                    </p>
                                    {task.description && (
                                      <p className="text-sm text-slate-500 mt-1">
                                        {task.description}
                                      </p>
                                    )}
                                  </div>
                                  <div className="flex-shrink-0">
                                    {getCategoryIcon(task.category)}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </CollapsibleContent>
                      </Card>
                    </Collapsible>
                  )
                })}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Badges Section */}
              <Card className="border-slate-800 bg-slate-900/80">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-500" />
                    Your Badges
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {earnedBadges.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-4">
                      Complete tasks to earn your first badge!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {earnedBadges.map(badge => (
                        <div
                          key={badge.id}
                          className="flex items-center gap-3 p-3 bg-gradient-to-r from-amber-500/10 to-yellow-500/5 rounded-lg border border-amber-500/20"
                        >
                          <div className="p-2 bg-amber-500/20 rounded-lg">
                            {getBadgeIcon(badge.icon || 'Award')}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-amber-200">{badge.name || 'Badge'}</p>
                            <p className="text-xs text-slate-500">{badge.description || ''}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {unearnedBadges.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-800">
                      <p className="text-xs text-slate-500 mb-3">Next badges to earn:</p>
                      <div className="space-y-2">
                        {unearnedBadges.slice(0, 3).map(badge => (
                          <div
                            key={badge.id}
                            className="flex items-center gap-3 p-2 opacity-50"
                          >
                            <div className="p-1.5 bg-slate-800 rounded-lg">
                              {getBadgeIcon(badge.icon || 'Award')}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm text-slate-400">{badge.name || 'Badge'}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="border-slate-800 bg-slate-900/80">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-cyan-500" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recentActivity.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-4">
                      No recent activity. Start completing tasks!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {recentActivity.map((activity, idx) => (
                        <div
                          key={activity.id || idx}
                          className="flex items-start gap-2 text-sm"
                        >
                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 mt-2 flex-shrink-0" />
                          <div>
                            <p className="text-slate-300">
                              {activity.activityType === 'task_complete' && 'Completed a task'}
                              {activity.activityType === 'video_watch' && 'Watched a video lesson'}
                              {activity.activityType === 'tool_download' && 'Downloaded a tool'}
                              {activity.activityType === 'quiz_complete' && 'Completed a quiz'}
                              {activity.activityType === 'login' && 'Logged in'}
                              {activity.activityType === 'milestone_reached' && 'Reached a milestone!'}
                            </p>
                            <p className="text-xs text-slate-500">
                              {new Date(activity.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Mission Card */}
              <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-orange-500/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Crown className="h-6 w-6 text-amber-500" />
                    <h3 className="font-bold text-amber-300">90-Day Mission</h3>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Help you get your first property in 90 days and get the house ready for inspection approval.
                  </p>
                  <div className="mt-4 pt-4 border-t border-amber-500/20">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Target Date:</span>
                      <span className="text-amber-300 font-medium">
                        {new Date(progress.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
