import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { CertificatesClient } from './certificates-client'
import { supabaseAdmin } from '@/lib/supabase-db'

export default async function CertificatesPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  const userId = (session.user as any).id

  const { data: certificateData } = await (supabaseAdmin.from('Certificate') as any)
    .select('*')
    .eq('userId', userId)
    .order('completionDate', { ascending: false })
    .limit(1)
    .single()

  // Serialize the certificate for client component
  const certificate = certificateData ? {
    id: certificateData.id,
    certificateId: certificateData.certificateId,
    courseName: certificateData.courseName,
    studentName: certificateData.studentName,
    completionDate: new Date(certificateData.completionDate).toISOString(),
    hasPaid: certificateData.hasPaid,
    isActive: certificateData.isActive,
    verificationCode: certificateData.verificationCode,
    downloadCount: certificateData.downloadCount,
  } : null

  // Check if user is eligible for a certificate
  const { count: totalLessons } = await (supabaseAdmin.from('Lesson') as any)
    .select('id', { count: 'exact', head: true })

  const { count: completedLessons } = await (supabaseAdmin.from('Progress') as any)
    .select('id', { count: 'exact', head: true })
    .eq('userId', userId)
    .eq('completed', true)

  const { count: totalQuizzes } = await (supabaseAdmin.from('Quiz') as any)
    .select('id', { count: 'exact', head: true })

  // Get distinct passed quizzes for user
  const { data: passedQuizzesData } = await (supabaseAdmin.from('QuizAttempt') as any)
    .select('quizId')
    .eq('userId', userId)
    .eq('passed', true)

  const passedQuizzes = [...new Set((passedQuizzesData || []).map((q: any) => q.quizId))]

  const isEligible =
    (completedLessons || 0) >= (totalLessons || 0) && passedQuizzes.length >= (totalQuizzes || 0)

  return (
    <CertificatesClient
      certificate={certificate}
      isEligible={isEligible}
      userName={session.user?.name || 'Student'}
      userEmail={session.user?.email || ''}
      completionStats={{
        completedLessons: completedLessons || 0,
        totalLessons: totalLessons || 0,
        passedQuizzes: passedQuizzes.length,
        totalQuizzes: totalQuizzes || 0
      }}
    />
  )
}
