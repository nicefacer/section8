import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { DashboardClient } from './dashboard-client'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/login')
  }

  const userId = (session.user as any).id

  // Fetch modules with lessons
  const modules = await prisma.module.findMany({
    orderBy: { orderIndex: 'asc' },
    include: {
      lessons: {
        orderBy: { orderIndex: 'asc' },
      },
    },
  })

  // Fetch user progress
  const progress = await prisma.progress.findMany({
    where: { userId },
  })

  // Calculate statistics
  const totalLessons = modules.reduce((sum, module) => sum + module.lessons.length, 0)
  const completedLessons = progress.filter((p) => p.completed).length
  const completionPercentage =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  // Get quiz attempts
  const quizAttempts = await prisma.quizAttempt.findMany({
    where: { userId },
    include: {
      quiz: {
        include: {
          module: true,
        },
      },
    },
    orderBy: { completedAt: 'desc' },
  })

  // Check if user has certificate
  const certificate = await prisma.certificate.findFirst({
    where: { userId },
  })

  return (
    <DashboardClient
      modules={modules}
      progress={progress}
      stats={{
        totalLessons,
        completedLessons,
        completionPercentage,
      }}
      quizAttempts={quizAttempts}
      certificate={certificate}
    />
  )
}
