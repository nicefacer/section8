'use client'

import { useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion'
import { ArrowRight, Award, BarChart3, BookOpen, CheckCircle, Package, Play, Sparkles, Trophy, Zap, Target, Calendar } from 'lucide-react'
import { NavHeader } from '@/components/nav-header'
import { AITutorBot } from '@/components/ai-tutor-bot'
import { ProductMarquee } from '@/components/product-marquee'
import { AnnouncementMarquee } from '@/components/announcement-marquee'
import { ContentProtection } from '@/components/content-protection'
import { ProgressBanner } from '@/components/progress-banner'

type Module = {
  id: string
  title: string
  description: string | null
  chapterNumber: number
  lessons: any[]
}

type ProgressType = {
  id: string
  lessonId: string
  completed: boolean
}

type QuizAttempt = {
  id: string
  score: number
  passed: boolean
  quiz: {
    title: string
    module: {
      title: string
    }
  }
}

type Certificate = {
  id: string
  certificateId: string
  completionDate: Date
} | null

type Props = {
  modules: Module[]
  progress: ProgressType[]
  stats: {
    totalLessons: number
    completedLessons: number
    completionPercentage: number
  }
  quizAttempts: QuizAttempt[]
  certificate: Certificate
  userName: string
  serialId?: string
  day90Stats?: {
    overallPercentage: number
    currentWeek: number
    daysElapsed: number
    daysRemaining: number
    completedTasks: number
    totalTasks: number
    hasIncompleteTasks: boolean
  } | null
}

export function DashboardClient({
  modules,
  progress,
  stats,
  quizAttempts,
  certificate,
  userName,
  serialId,
  day90Stats,
}: Props) {
  const { reportConversion } = useGoogleAdsConversion()

  // Track dashboard page view for Google Ads
  useEffect(() => {
    reportConversion(
      '9guaCN-19ZEcEOLH-55D',
      1.0,
      'USD',
      `dashboard_view_${Date.now()}` // Unique ID for dashboard page view
    )
  }, [reportConversion])

  const progressMap = new Map(progress.map((p) => [p.lessonId, p]))
  const passedAttempts = quizAttempts.filter((a) => a.passed)
  const averageQuizScore = quizAttempts.length
    ? Math.round(
        quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) /
          quizAttempts.length
      )
    : 0
  const activeModule = modules.find((module) => {
    const completedCount = module.lessons.filter(
      (lesson) => progressMap.get(lesson.id)?.completed
    ).length
    return completedCount < module.lessons.length
  })

  return (
    <ContentProtection>
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <AnnouncementMarquee />

      {day90Stats && (
        <ProgressBanner
          userName={userName}
          overallPercentage={day90Stats.overallPercentage}
          daysElapsed={day90Stats.daysElapsed}
          daysRemaining={day90Stats.daysRemaining}
          currentWeek={day90Stats.currentWeek}
          completedTasks={day90Stats.completedTasks}
          totalTasks={day90Stats.totalTasks}
          hasIncompleteTasks={day90Stats.hasIncompleteTasks}
          autoRedirect={false}
        />
      )}

      <ProductMarquee />

      <main className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-28 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="absolute top-24 -left-16 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="absolute bottom-20 right-0 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl space-y-8 px-4 py-8">
          <section className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-800 p-6 shadow-[0_25px_70px_-35px_rgba(6,182,212,0.55)] sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-center">
              <div className="space-y-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Student Command Center
                </span>
                <div>
                  <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
                    Welcome {userName}, Let&apos;s Roll, No more time.
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
                    Your mission: Get your first Section 8 property in 90 days. Track your progress, complete weekly tasks, and build generational wealth.
                  </p>
                  {serialId && (
                    <p className="mt-2 text-xs text-amber-400 font-mono tracking-wide">
                      Reg ID: {serialId}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link href="/course" className="w-full sm:w-auto">
                    <Button className="w-full bg-cyan-500 text-slate-950 hover:bg-cyan-400 sm:w-auto">
                      <Play className="mr-2 h-4 w-4" />
                      Continue Learning
                    </Button>
                  </Link>
                  <Link href="/progress-90day" className="w-full sm:w-auto">
                    <Button variant="outline" className="w-full border-amber-500/50 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 hover:text-amber-200 sm:w-auto">
                      <Target className="mr-2 h-4 w-4" />
                      Track Your 90 DAYS Progress
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <Card className="border-slate-700 bg-slate-900/70 backdrop-blur">
                  <CardContent className="p-5">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Current Completion</p>
                    <p className="mt-2 text-3xl font-black text-white">{stats.completionPercentage}%</p>
                    <Progress value={stats.completionPercentage} className="mt-3" />
                    <p className="mt-2 text-xs text-slate-400">
                      {stats.completedLessons} of {stats.totalLessons} lessons complete
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-slate-700 bg-slate-900/70 backdrop-blur">
                  <CardContent className="p-5">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Next Focus Module</p>
                    <p className="mt-2 line-clamp-2 text-lg font-bold text-white">
                      {activeModule ? `Module ${activeModule.chapterNumber}: ${activeModule.title}` : 'All modules complete'}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      {activeModule
                        ? 'Keep your weekly pace and finish this module next.'
                        : 'Outstanding work. Review lessons or grab your certificate.'}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="border-slate-800 bg-slate-900/80">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm text-slate-300">Overall Progress</CardTitle>
                <BarChart3 className="h-4 w-4 text-cyan-300" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-white">{stats.completionPercentage}%</div>
                <p className="mt-1 text-xs text-slate-400">
                  {stats.completedLessons}/{stats.totalLessons} lessons done
                </p>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-900/80">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm text-slate-300">Quizzes Passed</CardTitle>
                <CheckCircle className="h-4 w-4 text-emerald-300" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-white">{passedAttempts.length}</div>
                <p className="mt-1 text-xs text-slate-400">{quizAttempts.length} total attempts</p>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-900/80">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm text-slate-300">Average Quiz Score</CardTitle>
                <Trophy className="h-4 w-4 text-amber-300" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-white">{averageQuizScore}%</div>
                <p className="mt-1 text-xs text-slate-400">Based on all completed attempts</p>
              </CardContent>
            </Card>

            <Card className="border-slate-800 bg-slate-900/80">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm text-slate-300">Certificate</CardTitle>
                <Award className="h-4 w-4 text-indigo-300" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black text-white">{certificate ? 'Earned' : 'In Progress'}</div>
                {certificate ? (
                  <Link href="/certificates" className="mt-1 inline-block text-xs font-medium text-cyan-300 hover:text-cyan-200">
                    View certificate
                  </Link>
                ) : (
                  <p className="mt-1 text-xs text-slate-400">Complete all lessons and quizzes</p>
                )}
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <Card className="border-cyan-900/60 bg-gradient-to-br from-cyan-950/30 to-slate-900">
              <CardHeader>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
                      <Package className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-white sm:text-xl">Professional Toolkit</CardTitle>
                      <CardDescription className="text-slate-300">
                        Your calculators, checklists, and templates in one place
                      </CardDescription>
                    </div>
                  </div>
                  <Link href="/toolkits" className="w-full sm:w-auto">
                    <Button className="w-full bg-cyan-500 text-slate-950 hover:bg-cyan-400 sm:w-auto">
                      View Toolkits
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <p className="text-xl font-black text-cyan-300">1</p>
                    <p className="text-slate-400">Calculator</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <p className="text-xl font-black text-cyan-300">4</p>
                    <p className="text-slate-400">Checklists</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <p className="text-xl font-black text-cyan-300">4</p>
                    <p className="text-slate-400">Templates</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <p className="text-xl font-black text-emerald-300">Free</p>
                    <p className="text-slate-400">Downloads</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-emerald-900/60 bg-gradient-to-br from-emerald-950/35 to-slate-900">
              <CardHeader>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
                      <Zap className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-white sm:text-xl">Find a Deal</CardTitle>
                      <CardDescription className="text-slate-300">
                        Search and score Section 8 opportunities with confidence
                      </CardDescription>
                    </div>
                  </div>
                  <Link href="/deal-engine" className="w-full sm:w-auto">
                    <Button className="w-full bg-emerald-500 text-slate-950 hover:bg-emerald-400 sm:w-auto">
                      Launch Engine
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <p className="text-lg font-black text-emerald-300">Search</p>
                    <p className="text-slate-400">Properties</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <p className="text-lg font-black text-emerald-300">Filter</p>
                    <p className="text-slate-400">By Criteria</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <p className="text-lg font-black text-emerald-300">Analyze</p>
                    <p className="text-slate-400">Profitability</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                    <p className="text-lg font-black text-emerald-300">Grade</p>
                    <p className="text-slate-400">A+ to D</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-black text-white sm:text-2xl">Course Modules</h2>
              <Link href="/course" className="w-full sm:w-auto">
                <Button className="w-full bg-cyan-500 text-slate-950 hover:bg-cyan-400 sm:w-auto">
                  <Play className="mr-2 h-4 w-4" />
                  Continue Learning
                </Button>
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {modules.map((module) => {
                const moduleLessons = module.lessons
                const completedCount = moduleLessons.filter(
                  (lesson) => progressMap.get(lesson.id)?.completed
                ).length
                const moduleProgress =
                  moduleLessons.length > 0
                    ? (completedCount / moduleLessons.length) * 100
                    : 0

                return (
                  <Link key={module.id} href={`/course?module=${module.id}`}>
                    <Card className="h-full cursor-pointer border-slate-800 bg-slate-900/80 transition duration-200 hover:-translate-y-1 hover:border-cyan-600/60 hover:shadow-[0_20px_45px_-30px_rgba(6,182,212,0.9)]">
                      <CardHeader>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-cyan-300">
                              Module {module.chapterNumber}
                            </p>
                            <CardTitle className="line-clamp-2 text-lg text-white">
                              {module.title}
                            </CardTitle>
                          </div>
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                            <BookOpen className="h-5 w-5" />
                          </div>
                        </div>
                        {module.description && (
                          <CardDescription className="line-clamp-2 text-slate-400">
                            {module.description}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-400">
                              {completedCount} / {moduleLessons.length} lessons
                            </span>
                            <span className="font-bold text-white">
                              {Math.round(moduleProgress)}%
                            </span>
                          </div>
                          <Progress value={moduleProgress} />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          </section>

          {quizAttempts.length > 0 && (
            <section>
              <h2 className="mb-6 text-xl font-black text-white sm:text-2xl">Recent Quiz Results</h2>
              <Card className="border-slate-800 bg-slate-900/80">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {quizAttempts.slice(0, 5).map((attempt) => (
                      <div
                        key={attempt.id}
                        className="flex items-center justify-between border-b border-slate-800 py-3 last:border-0"
                      >
                        <div>
                          <p className="font-semibold text-white">{attempt.quiz.title}</p>
                          <p className="text-sm text-slate-400">{attempt.quiz.module.title}</p>
                        </div>
                        <div className="text-right">
                          <div
                            className={`text-lg font-black ${
                              attempt.passed ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {attempt.score}%
                          </div>
                          <div className="text-xs text-slate-400">
                            {attempt.passed ? 'Passed' : 'Failed'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>
          )}
        </div>
      </main>
      <AITutorBot />
    </div>
    </ContentProtection>
  )
}
