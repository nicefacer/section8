import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * Shared dashboard data loader.
 * Used by /dashboard/free, /dashboard/standard, /dashboard/pro to avoid
 * duplicating the heavy Supabase queries.
 */
export async function loadDashboardData(userId: string) {
  const { data: modules } = await (supabaseAdmin.from('Module') as any)
    .select('*, lessons:Lesson(*)')
    .order('orderIndex', { ascending: true })

  const sortedModules = (modules || []).map((module: any) => ({
    ...module,
    lessons: (module.lessons || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex),
  }))

  const { data: progress } = await (supabaseAdmin.from('Progress') as any)
    .select('*')
    .eq('userId', userId)

  const totalLessons = sortedModules.reduce(
    (sum: number, module: any) => sum + module.lessons.length,
    0
  )
  const completedLessons = (progress || []).filter((p: any) => p.completed).length
  const completionPercentage =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  const { data: quizAttempts } = await (supabaseAdmin.from('QuizAttempt') as any)
    .select('*, quiz:Quiz(*, module:Module(*))')
    .eq('userId', userId)
    .order('completedAt', { ascending: false })

  const { data: certificate } = await (supabaseAdmin.from('Certificate') as any)
    .select('*')
    .eq('userId', userId)
    .limit(1)
    .single()

  const { data: userData } = await (supabaseAdmin.from('User') as any)
    .select('name, serialId, activePlan')
    .eq('id', userId)
    .single()

  // 90-day progress (Standard+ feature; safe to load for FREE — UI hides it).
  const { data: day90Progress } = await (supabaseAdmin.from('Student90DayProgress') as any)
    .select('*')
    .eq('userId', userId)
    .single()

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
    const daysRemaining = Math.max(
      0,
      Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    )
    const daysElapsed = 90 - daysRemaining

    day90Stats = {
      overallPercentage: day90Progress.overallProgress || 0,
      currentWeek: day90Progress.currentWeek || 1,
      daysElapsed,
      daysRemaining,
      completedTasks: completions?.length || 0,
      totalTasks: totalTasks || 48,
      hasIncompleteTasks: (completions?.length || 0) < (totalTasks || 48),
    }
  }

  return {
    modules: sortedModules,
    progress: progress || [],
    stats: {
      totalLessons,
      completedLessons,
      completionPercentage,
    },
    quizAttempts: quizAttempts || [],
    certificate,
    userName: userData?.name || 'Student',
    serialId: userData?.serialId,
    day90Stats,
  }
}

/**
 * Returns the "Module 1" id (lowest chapterNumber + orderIndex).
 * Free users only get access to this module.
 */
export function findFreeModuleId(modules: any[]): string | null {
  if (!modules || modules.length === 0) return null
  // Modules are already sorted by orderIndex ascending.
  return modules[0]?.id ?? null
}
