import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase-db'
import { QuizClient } from './quiz-client'

export default async function QuizPage({
  params,
}: {
  params: Promise<{ quizId: string }>
}) {
  const { quizId } = await params
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  const userId = (session.user as any).id

  const { data: quiz } = await (supabaseAdmin.from('Quiz') as any)
    .select('*, questions:QuizQuestion(*), module:Module(*, lessons:Lesson(id))')
    .eq('id', quizId)
    .single()

  if (!quiz) {
    redirect('/dashboard')
  }

  // Sort questions by orderIndex
  quiz.questions = (quiz.questions || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex)

  // Check if module lessons are completed
  const moduleLessonIds = quiz.module?.lessons?.map((l: any) => l.id) || []
  
  let completedLessons = 0
  if (moduleLessonIds.length > 0) {
    const { count } = await (supabaseAdmin.from('Progress') as any)
      .select('id', { count: 'exact', head: true })
      .eq('userId', userId)
      .eq('completed', true)
      .in('lessonId', moduleLessonIds)
    completedLessons = count || 0
  }

  const moduleCompleted = moduleLessonIds.length > 0 && completedLessons >= moduleLessonIds.length

  // Get previous attempts
  const { data: attempts } = await (supabaseAdmin.from('QuizAttempt') as any)
    .select('*')
    .eq('userId', userId)
    .eq('quizId', quizId)
    .order('completedAt', { ascending: false })

  return <QuizClient 
    quiz={quiz} 
    attempts={attempts || []} 
    moduleCompleted={moduleCompleted}
    completedLessons={completedLessons}
    totalLessons={moduleLessonIds.length}
  />
}
