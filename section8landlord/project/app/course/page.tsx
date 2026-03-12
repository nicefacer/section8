import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase-db'
import { CourseClient } from './course-client'

export default async function CoursePage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string; lesson?: string }>
}) {
  const { module: moduleParam, lesson: lessonParam } = await searchParams
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  const userId = (session.user as any).id

  // Fetch all modules with lessons and quizzes
  const { data: modules } = await (supabaseAdmin.from('Module') as any)
    .select('*, lessons:Lesson(*), quizzes:Quiz(*)')
    .order('orderIndex', { ascending: true })

  // Sort lessons and quizzes within each module
  const sortedModules = (modules || []).map((module: any) => ({
    ...module,
    lessons: (module.lessons || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex),
    quizzes: (module.quizzes || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex)
  }))

  // Fetch user progress
  const { data: progress } = await (supabaseAdmin.from('Progress') as any)
    .select('*')
    .eq('userId', userId)

  // Determine current module and lesson
  let currentModule = sortedModules[0]
  let currentLesson = currentModule?.lessons?.[0]

  if (moduleParam) {
    const foundModule = sortedModules.find((m: any) => m.id === moduleParam)
    if (foundModule) {
      currentModule = foundModule
      currentLesson = foundModule.lessons[0]
    }
  }

  if (lessonParam) {
    const foundLesson = currentModule?.lessons.find(
      (l: any) => l.id === lessonParam
    )
    if (foundLesson) {
      currentLesson = foundLesson
    }
  }

  // Find lesson progress
  let lessonProgress = null
  if (currentLesson) {
    const { data } = await (supabaseAdmin.from('Progress') as any)
      .select('*')
      .eq('userId', userId)
      .eq('lessonId', currentLesson.id)
      .single()
    lessonProgress = data
  }

  return (
    <CourseClient
      modules={sortedModules}
      progress={progress || []}
      currentModule={currentModule}
      currentLesson={currentLesson}
      lessonProgress={lessonProgress}
    />
  )
}
