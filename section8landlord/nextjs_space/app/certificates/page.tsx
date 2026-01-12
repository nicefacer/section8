import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { CertificatesClient } from './certificates-client'
import { prisma } from '@/lib/db'

export default async function CertificatesPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/login')
  }

  const userId = (session.user as any).id

  const certificateData = await prisma.certificate.findFirst({
    where: { userId },
    orderBy: { completionDate: 'desc' },
  })

  // Serialize the certificate for client component
  const certificate = certificateData ? {
    id: certificateData.id,
    certificateId: certificateData.certificateId,
    courseName: certificateData.courseName,
    studentName: certificateData.studentName,
    completionDate: certificateData.completionDate.toISOString(),
    hasPaid: certificateData.hasPaid,
    isActive: certificateData.isActive,
    verificationCode: certificateData.verificationCode,
    downloadCount: certificateData.downloadCount,
  } : null

  // Check if user is eligible for a certificate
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

  const isEligible =
    completedLessons >= totalLessons && passedQuizzes.length >= totalQuizzes

  return (
    <CertificatesClient
      certificate={certificate}
      isEligible={isEligible}
      userName={session.user?.name || 'Student'}
      userEmail={session.user?.email || ''}
      completionStats={{
        completedLessons,
        totalLessons,
        passedQuizzes: passedQuizzes.length,
        totalQuizzes
      }}
    />
  )
}
