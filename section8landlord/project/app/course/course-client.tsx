'use client'

import { useState, useEffect } from 'react'
import { NavHeader } from '@/components/nav-header'
import { AITutorBot } from '@/components/ai-tutor-bot'
import { VideoPlayer } from '@/components/video-player'
import { ContentProtection } from '@/components/content-protection'
import { LessonDiscussions } from '@/components/lesson-discussions'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { useRouter } from 'next/navigation'
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion'
import {
  ChevronRight,
  CheckCircle,
  Circle,
  BookOpen,
  PlayCircle,
  Menu,
  X,
} from 'lucide-react'

type Module = {
  id: string
  title: string
  chapterNumber: number
  lessons: Lesson[]
  quizzes: Quiz[]
}

type Lesson = {
  id: string
  title: string
  description: string | null
  videoUrl: string | null
  duration: number | null
}

type Quiz = {
  id: string
  title: string
}

type ProgressItem = {
  lessonId: string
  completed: boolean
}

type LessonProgress = {
  completed: boolean
  lastPosition: number
} | null

type Props = {
  modules: Module[]
  progress: ProgressItem[]
  currentModule: Module | undefined
  currentLesson: Lesson | undefined
  lessonProgress: LessonProgress
}

export function CourseClient({
  modules,
  progress,
  currentModule,
  currentLesson,
  lessonProgress,
}: Props) {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { reportConversion } = useGoogleAdsConversion()

  // Track course page view for Google Ads
  useEffect(() => {
    reportConversion(
      '9guaCN-19ZEcEOLH-55D',
      1.0,
      'USD',
      `course_view_${Date.now()}` // Unique ID for course page view
    )
  }, [reportConversion])

  const progressMap = new Map(progress.map((p) => [p.lessonId, p]))

  const handleLessonSelect = (moduleId: string, lessonId: string) => {
    router.push(`/course?module=${moduleId}&lesson=${lessonId}`)
  }

  const findNextLesson = () => {
    if (!currentModule || !currentLesson) return null

    const currentLessonIndex = currentModule.lessons.findIndex(
      (l) => l.id === currentLesson.id
    )

    // Next lesson in same module
    if (currentLessonIndex < currentModule.lessons.length - 1) {
      return {
        module: currentModule,
        lesson: currentModule.lessons[currentLessonIndex + 1],
      }
    }

    // First lesson of next module
    const currentModuleIndex = modules.findIndex(
      (m) => m.id === currentModule.id
    )
    if (currentModuleIndex < modules.length - 1) {
      const nextModule = modules[currentModuleIndex + 1]
      return {
        module: nextModule,
        lesson: nextModule.lessons[0],
      }
    }

    return null
  }

  const handleLessonComplete = async () => {
    if (!currentLesson) return

    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: currentLesson.id,
          completed: true,
        }),
      })

      // Navigate to next lesson
      const next = findNextLesson()
      if (next) {
        router.push(`/course?module=${next.module.id}&lesson=${next.lesson.id}`)
      } else {
        router.push('/dashboard')
      }
      router.refresh()
    } catch (error) {
      console.error('Failed to mark lesson as complete:', error)
    }
  }

  if (!currentModule || !currentLesson) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <p>No lessons available</p>
        </div>
      </div>
    )
  }

  return (
    <ContentProtection>
    <div className="min-h-screen bg-background">
      <NavHeader />
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Mobile Sidebar Toggle */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild className="lg:hidden fixed bottom-4 right-4 z-50">
            <Button size="icon" className="rounded-full shadow-lg h-12 w-12">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 p-0">
            <SheetHeader className="p-4 border-b">
              <SheetTitle>Course Content</SheetTitle>
            </SheetHeader>
            <div className="p-4 space-y-4 overflow-y-auto h-[calc(100vh-5rem)]">
              {modules.map((module) => {
                const completedLessons = module.lessons.filter((lesson) =>
                  progressMap.get(lesson.id)?.completed
                ).length
                const moduleProgress =
                  (completedLessons / module.lessons.length) * 100

                return (
                  <div key={module.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm">
                        {module.chapterNumber}. {module.title}
                      </h3>
                    </div>
                    <Progress value={moduleProgress} className="h-1" />
                    <div className="space-y-1">
                      {module.lessons.map((lesson) => {
                        const isCompleted = progressMap.get(lesson.id)?.completed
                        const isCurrent = lesson.id === currentLesson?.id

                        return (
                          <button
                            key={lesson.id}
                            onClick={() => {
                              handleLessonSelect(module.id, lesson.id)
                              setSidebarOpen(false)
                            }}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                              isCurrent
                                ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                                : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                            ) : (
                              <Circle className="h-4 w-4 text-slate-400 flex-shrink-0" />
                            )}
                            <span className="flex-1 line-clamp-2">
                              {lesson.title}
                            </span>
                          </button>
                        )
                      })}
                      {module.quizzes.map((quiz) => (
                        <button
                          key={quiz.id}
                          onClick={() => {
                            router.push(`/quiz/${quiz.id}`)
                            setSidebarOpen(false)
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <BookOpen className="h-4 w-4 text-blue-600 flex-shrink-0" />
                          <span className="flex-1">{quiz.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </SheetContent>
        </Sheet>

        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-80 border-r overflow-y-auto">
          <div className="p-4 border-b">
            <h2 className="font-bold text-lg">Course Content</h2>
          </div>
            <div className="p-4 space-y-4">
              {modules.map((module) => {
                const completedLessons = module.lessons.filter((lesson) =>
                  progressMap.get(lesson.id)?.completed
                ).length
                const moduleProgress =
                  (completedLessons / module.lessons.length) * 100

                return (
                  <div key={module.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm">
                        {module.chapterNumber}. {module.title}
                      </h3>
                    </div>
                    <Progress value={moduleProgress} className="h-1" />
                    <div className="space-y-1">
                      {module.lessons.map((lesson) => {
                        const isCompleted = progressMap.get(lesson.id)?.completed
                        const isCurrent = lesson.id === currentLesson.id

                        return (
                          <button
                            key={lesson.id}
                            onClick={() => handleLessonSelect(module.id, lesson.id)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                              isCurrent
                                ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                                : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {isCompleted ? (
                              <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                            ) : (
                              <Circle className="h-4 w-4 text-slate-400 flex-shrink-0" />
                            )}
                            <span className="flex-1 line-clamp-2">
                              {lesson.title}
                            </span>
                          </button>
                        )
                      })}
                      {module.quizzes.map((quiz) => (
                        <button
                          key={quiz.id}
                          onClick={() => router.push(`/quiz/${quiz.id}`)}
                          className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <BookOpen className="h-4 w-4 text-blue-600 flex-shrink-0" />
                          <span className="flex-1">{quiz.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-6 space-y-6">
            {/* Lesson Header */}
            <div>
              <div className="text-sm text-muted-foreground mb-2">
                Module {currentModule.chapterNumber}: {currentModule.title}
              </div>
              <h1 className="text-3xl font-bold mb-2">{currentLesson.title}</h1>
              {currentLesson.description && (
                <p className="text-muted-foreground">
                  {currentLesson.description}
                </p>
              )}
            </div>

            {/* Video Player */}
            {currentLesson.videoUrl ? (
              <VideoPlayer
                videoUrl={currentLesson.videoUrl}
                lessonId={currentLesson.id}
                lastPosition={lessonProgress?.lastPosition || 0}
              />
            ) : (
              <Card className="p-12 text-center bg-slate-50 dark:bg-slate-900">
                <PlayCircle className="h-16 w-16 mx-auto mb-4 text-slate-400" />
                <p className="text-lg font-medium text-slate-600 dark:text-slate-400">
                  Video content will be available soon
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">
                  The video for this lesson is being prepared and will be added shortly.
                </p>
              </Card>
            )}

            {/* Lesson Actions */}
            <div className="flex gap-4">
              {!lessonProgress?.completed && (
                <Button onClick={handleLessonComplete} className="flex-1">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Mark as Complete
                </Button>
              )}
              {findNextLesson() && (
                <Button
                  onClick={() => {
                    const next = findNextLesson()
                    if (next) {
                      router.push(
                        `/course?module=${next.module.id}&lesson=${next.lesson.id}`
                      )
                    }
                  }}
                  variant="outline"
                  className="flex-1"
                >
                  Next Lesson
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Inline Discussions */}
            <LessonDiscussions
              lessonId={currentLesson.id}
              lessonTitle={currentLesson.title}
            />
          </div>
        </main>
      </div>
      <AITutorBot />
    </div>
    </ContentProtection>
  )
}
