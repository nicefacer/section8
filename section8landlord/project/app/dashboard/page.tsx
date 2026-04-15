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

  // Fetch user data for personalized greeting
  const { data: userData } = await (supabaseAdmin.from('User') as any)
    .select('name, serialId')
    .eq('id', userId)
    .single()

  // Fetch 90-day progress for banner
  const { data: day90Progress } = await (supabaseAdmin.from('Student90DayProgress') as any)
    .select('*')
    .eq('userId', userId)
    .single()

  // Get 90-day task completion stats
  let day90Stats = null
  if (day90Progress) {
    const { data: completions } = await (supabaseAdmin.from('StudentTaskCompletion') as any)
      .select('*')
      .eq('userId', userId)
      .eq('isCompleted', true)
    
    const { count: totalTasks } = await (supabaseAdmin.from('WeeklyTask') as any)
      .select('*', { count: 'exact', head: true })

    const endDate = new Date(day90Progress.endDate)
    const now = new Date()
    const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
    const daysElapsed = 90 - daysRemaining

    day90Stats = {
      overallPercentage: day90Progress.overallProgress || 0,
      currentWeek: day90Progress.currentWeek || 1,
      daysElapsed,
      daysRemaining,
      completedTasks: completions?.length || 0,
      totalTasks: totalTasks || 48, // Default to 48 tasks (12 weeks × 4 tasks)
      hasIncompleteTasks: (completions?.length || 0) < (totalTasks || 48),
    }
  }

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
      userName={userData?.name || 'Student'}
      serialId={userData?.serialId}
      day90Stats={day90Stats}
    />
  )
}
