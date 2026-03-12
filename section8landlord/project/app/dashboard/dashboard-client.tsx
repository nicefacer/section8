'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { BookOpen, Award, TrendingUp, CheckCircle, Play, Package, Zap } from 'lucide-react'
import { NavHeader } from '@/components/nav-header'
import { AITutorBot } from '@/components/ai-tutor-bot'
import { ProductMarquee } from '@/components/product-marquee'
import { AnnouncementMarquee } from '@/components/announcement-marquee'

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
}

export function DashboardClient({
  modules,
  progress,
  stats,
  quizAttempts,
  certificate,
}: Props) {
  const progressMap = new Map(progress.map((p) => [p.lessonId, p]))

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      
      {/* Announcement Marquee - Shows recent announcements */}
      <AnnouncementMarquee />
      
      {/* Product Marquee - Shows new products */}
      <ProductMarquee />
      
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Welcome Section */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome Back!</h1>
          <p className="text-muted-foreground">
            Continue your Section 8 Landlord Cashflow Academy journey
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completionPercentage}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.completedLessons} of {stats.totalLessons} lessons completed
              </p>
              <Progress value={stats.completionPercentage} className="mt-3" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quizzes Passed</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {quizAttempts.filter((a) => a.passed).length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {quizAttempts.length} total attempts
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Certificate Status</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {certificate ? 'Earned' : 'Not Yet'}
              </div>
              {certificate ? (
                <Link href="/certificates">
                  <Button size="sm" variant="link" className="px-0 h-auto mt-1">
                    View Certificate
                  </Button>
                </Link>
              ) : (
                <p className="text-xs text-muted-foreground mt-1">
                  Complete all lessons and quizzes
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Professional Toolkit Quick Access */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200 dark:border-blue-800">
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                  <Package className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg sm:text-xl">Professional Toolkit</CardTitle>
                  <CardDescription className="text-sm">10 essential tools for building your Section 8 portfolio</CardDescription>
                </div>
              </div>
              <Link href="/toolkits" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto">
                  View All Toolkits
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">1</div>
                <div className="text-xs text-muted-foreground">Calculators</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">4</div>
                <div className="text-xs text-muted-foreground">Checklists</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">4</div>
                <div className="text-xs text-muted-foreground">Templates</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">100%</div>
                <div className="text-xs text-muted-foreground">Ready to Use</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">Free</div>
                <div className="text-xs text-muted-foreground">Downloads</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Deal Engine Quick Access */}
        <Card className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 border-emerald-200 dark:border-emerald-800">
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-emerald-600 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg sm:text-xl">Find A Deal</CardTitle>
                  <CardDescription className="text-sm">Find, analyze, and save Section 8 properties for sale</CardDescription>
                </div>
              </div>
              <Link href="/deal-engine" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700">
                  Find a Deal
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600">Search</div>
                <div className="text-xs text-muted-foreground">Properties</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600">Filter</div>
                <div className="text-xs text-muted-foreground">By Criteria</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600">Analyze</div>
                <div className="text-xs text-muted-foreground">Profitability</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-emerald-600">Grade</div>
                <div className="text-xs text-muted-foreground">A+ to D Deals</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Course Modules */}
        <div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl sm:text-2xl font-bold">Course Modules</h2>
            <Link href="/course" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto">
                <Play className="mr-2 h-4 w-4" />
                Continue Learning
              </Button>
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1">
                            Module {module.chapterNumber}
                          </div>
                          <CardTitle className="text-lg line-clamp-2">
                            {module.title}
                          </CardTitle>
                        </div>
                        <div className="ml-2 flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                          <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                      </div>
                      {module.description && (
                        <CardDescription className="line-clamp-2">
                          {module.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            {completedCount} / {moduleLessons.length} lessons
                          </span>
                          <span className="font-semibold">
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
        </div>

        {/* Recent Quiz Attempts */}
        {quizAttempts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Recent Quiz Results</h2>
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {quizAttempts.slice(0, 5).map((attempt) => (
                    <div
                      key={attempt.id}
                      className="flex items-center justify-between py-3 border-b last:border-0"
                    >
                      <div>
                        <p className="font-medium">{attempt.quiz.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {attempt.quiz.module.title}
                        </p>
                      </div>
                      <div className="text-right">
                        <div
                          className={`text-lg font-bold ${
                            attempt.passed ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {attempt.score}%
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {attempt.passed ? 'Passed' : 'Failed'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      <AITutorBot />
    </div>
  )
}
