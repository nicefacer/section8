import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase-db'
import { DashboardClient } from './dashboard-client'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  const userId = (session.user as any).id

  // Fetch modules with lessons
  const { data: modules } = await (supabaseAdmin.from('Module') as any)
    .select('*, lessons:Lesson(*)')
    .order('orderIndex', { ascending: true })

  // Sort lessons within each module
  const sortedModules = (modules || []).map((module: any) => ({
    ...module,
    lessons: (module.lessons || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex)
  }))

  // Fetch user progress
  const { data: progress } = await (supabaseAdmin.from('Progress') as any)
    .select('*')
    .eq('userId', userId)

  // Calculate statistics
  const totalLessons = sortedModules.reduce((sum: number, module: any) => sum + module.lessons.length, 0)
  const completedLessons = (progress || []).filter((p: any) => p.completed).length
  const completionPercentage =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  // Get quiz attempts with quiz and module info
  const { data: quizAttempts } = await (supabaseAdmin.from('QuizAttempt') as any)
    .select('*, quiz:Quiz(*, module:Module(*))')
    .eq('userId', userId)
    .order('completedAt', { ascending: false })

  // Check if user has certificate
  const { data: certificate } = await (supabaseAdmin.from('Certificate') as any)
    .select('*')
    .eq('userId', userId)
    .limit(1)
    .single()

  return (
    <DashboardClient
      modules={sortedModules}
      progress={progress || []}
      stats={{
        totalLessons,
        completedLessons,
        completionPercentage,
      }}
      quizAttempts={quizAttempts || []}
      certificate={certificate}
    />
  )
}
