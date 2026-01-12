import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { paymentMethod, amount, certificateType } = await req.json()

    // Verify all modules completed
    const totalLessons = await prisma.lesson.count()
    const completedLessons = await prisma.progress.count({
      where: {
        userId,
        completed: true,
      },
    })

    const totalQuizzes = await prisma.quiz.count()
    const passedQuizzes = await prisma.quizAttempt.groupBy({
      by: ['quizId'],
      where: {
        userId,
        passed: true,
      },
    })

    // Check if user has completed all requirements
    if (completedLessons < totalLessons || passedQuizzes.length < totalQuizzes) {
      return NextResponse.json(
        { 
          error: 'You must complete all modules and pass all quizzes before requesting a certificate',
          completionStats: {
            completedLessons,
            totalLessons,
            passedQuizzes: passedQuizzes.length,
            totalQuizzes
          }
        },
        { status: 400 }
      )
    }

    // Check if certificate already exists
    let certificate = await prisma.certificate.findFirst({
      where: { userId },
    })

    const certificateId = `SECTION8-${Date.now()}-${userId.slice(0, 8).toUpperCase()}`

    if (certificate) {
      // Update existing certificate with payment info
      certificate = await prisma.certificate.update({
        where: { id: certificate.id },
        data: {
          hasPaid: true,
          paymentDate: new Date(),
          paymentAmount: amount,
          paymentMethod,
          // isActive remains false until admin activates it
        },
      })
    } else {
      // Create new certificate with payment info
      certificate = await prisma.certificate.create({
        data: {
          userId,
          certificateId,
          studentName: session.user?.name || 'Student',
          hasPaid: true,
          paymentDate: new Date(),
          paymentAmount: amount,
          paymentMethod,
          isActive: false, // Will be activated by admin
        },
      })
    }

    // If requesting physical certificate, create request
    if (certificateType === 'physical') {
      await prisma.physicalCertificateRequest.create({
        data: {
          userId,
          certificateId: certificate.id,
          fullName: session.user?.name || 'Student',
          addressLine1: 'Pending',
          city: 'Pending',
          state: 'Pending',
          zipCode: 'Pending',
          status: 'PENDING',
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Payment received. Your certificate will be activated by admin within 24 hours.',
      certificate: {
        id: certificate.id,
        certificateId: certificate.certificateId,
        hasPaid: certificate.hasPaid,
        isActive: certificate.isActive,
      },
    })
  } catch (error) {
    console.error('Certificate payment error:', error)
    return NextResponse.json(
      { error: 'Failed to process payment' },
      { status: 500 }
    )
  }
}
