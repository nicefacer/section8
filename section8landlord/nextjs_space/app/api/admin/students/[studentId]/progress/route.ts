import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(
  request: NextRequest,
  { params }: { params: { studentId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'TEACHING_ASSISTANT') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { studentId } = params

    // Get student info
    const student = await prisma.user.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    // Get progress
    const progress = await prisma.progress.findMany({
      where: { userId: studentId },
      include: {
        lesson: {
          include: {
            module: true,
          },
        },
      },
      orderBy: {
        lesson: {
          orderIndex: 'asc',
        },
      },
    })

    // Get quiz attempts
    const quizAttempts = await prisma.quizAttempt.findMany({
      where: { userId: studentId },
      include: {
        quiz: {
          include: {
            module: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Get certificates
    const certificates = await prisma.certificate.findMany({
      where: { userId: studentId },
    })

    // Calculate statistics
    const totalLessons = await prisma.lesson.count()
    const completedLessons = progress.filter((p) => p.completed).length
    const completionPercentage =
      totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0

    return NextResponse.json({
      student,
      progress,
      quizAttempts,
      certificates,
      stats: {
        totalLessons,
        completedLessons,
        completionPercentage: Math.round(completionPercentage),
      },
    })
  } catch (error) {
    console.error('Error fetching student progress:', error)
    return NextResponse.json(
      { error: 'Failed to fetch student progress' },
      { status: 500 }
    )
  }
}
