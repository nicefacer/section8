import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { QuizClient } from './quiz-client'

export default async function QuizPage({
  params,
}: {
  params: { quizId: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/login')
  }

  const userId = (session.user as any).id
  const { quizId } = params

  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: {
        orderBy: { orderIndex: 'asc' },
      },
      module: {
        include: {
          lessons: {
            select: { id: true }
          }
        }
      },
    },
  })

  if (!quiz) {
    redirect('/dashboard')
  }

  // Check if module lessons are completed
  const moduleLessonIds = quiz.module?.lessons.map(l => l.id) || []
  const completedLessons = await prisma.progress.count({
    where: {
      userId,
      lessonId: { in: moduleLessonIds },
      completed: true
    }
  })

  const moduleCompleted = moduleLessonIds.length > 0 && completedLessons >= moduleLessonIds.length

  // Get previous attempts
  const attempts = await prisma.quizAttempt.findMany({
    where: {
      userId,
      quizId,
    },
    orderBy: { completedAt: 'desc' },
  })

  return <QuizClient 
    quiz={quiz} 
    attempts={attempts} 
    moduleCompleted={moduleCompleted}
    completedLessons={completedLessons}
    totalLessons={moduleLessonIds.length}
  />
}
