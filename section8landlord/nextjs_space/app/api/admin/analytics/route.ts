import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'TEACHING_ASSISTANT') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get total counts
    const totalStudents = await prisma.user.count({
      where: { role: 'STUDENT' },
    })

    const totalLessons = await prisma.lesson.count()
    const totalModules = await prisma.module.count()

    // Get completion statistics
    const completedLessons = await prisma.progress.count({
      where: { completed: true },
    })

    const certificates = await prisma.certificate.count()

    // Get quiz statistics
    const quizAttempts = await prisma.quizAttempt.findMany({
      select: {
        score: true,
        passed: true,
      },
    })

    const averageQuizScore =
      quizAttempts.length > 0
        ? quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) /
          quizAttempts.length
        : 0

    const passedQuizzes = quizAttempts.filter((a) => a.passed).length
    const passRate =
      quizAttempts.length > 0
        ? (passedQuizzes / quizAttempts.length) * 100
        : 0

    // Get engagement metrics
    const totalDiscussions = await prisma.discussion.count()
    const totalComments = await prisma.comment.count()

    // Get recent activity
    const recentProgress = await prisma.progress.findMany({
      where: { completed: true },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        lesson: {
          select: {
            title: true,
          },
        },
      },
      orderBy: { completedAt: 'desc' },
      take: 10,
    })

    return NextResponse.json({
      totalStudents,
      totalLessons,
      totalModules,
      completedLessons,
      certificates,
      averageQuizScore: Math.round(averageQuizScore),
      passRate: Math.round(passRate),
      totalDiscussions,
      totalComments,
      recentProgress,
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
