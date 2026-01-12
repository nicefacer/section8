import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'
import { randomBytes } from 'crypto'

export async function POST() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userName = session.user?.name || 'Student'

    // Check if user has completed all lessons
    const totalLessons = await prisma.lesson.count()
    const completedLessons = await prisma.progress.count({
      where: {
        userId,
        completed: true,
      },
    })

    if (completedLessons < totalLessons) {
      return NextResponse.json(
        { error: 'Not all lessons completed' },
        { status: 400 }
      )
    }

    // Check if user has passed all quizzes
    const totalQuizzes = await prisma.quiz.count()
    const passedQuizzes = await prisma.quizAttempt.groupBy({
      by: ['quizId'],
      where: {
        userId,
        passed: true,
      },
    })

    if (passedQuizzes.length < totalQuizzes) {
      return NextResponse.json(
        { error: 'Not all quizzes passed' },
        { status: 400 }
      )
    }

    // Check if certificate already exists
    const existingCertificate = await prisma.certificate.findFirst({
      where: { userId },
    })

    if (existingCertificate) {
      return NextResponse.json({ certificate: existingCertificate })
    }

    // Generate unique certificate ID
    const certificateId = randomBytes(16).toString('hex')

    // Create certificate
    const certificate = await prisma.certificate.create({
      data: {
        userId,
        certificateId,
        studentName: userName,
      },
    })

    return NextResponse.json({ certificate })
  } catch (error) {
    console.error('Error generating certificate:', error)
    return NextResponse.json(
      { error: 'Failed to generate certificate' },
      { status: 500 }
    )
  }
}
