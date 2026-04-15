import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase-db'
import { Progress90DayClient } from './progress-90day-client'

export const metadata = {
  title: '90-Day Property Journey | Section 8 Landlord Academy',
  description: 'Track your 90-day journey to your first Section 8 property',
}

export default async function Progress90DayPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  const userId = (session.user as any).id
  const userName = (session.user as any).name || 'Student'

  // Fetch user data including serialId
  const { data: userData } = await (supabaseAdmin.from('User') as any)
    .select('serialId')
    .eq('id', userId)
    .single()

  // Get or create student progress
  let { data: progress } = await (supabaseAdmin.from('Student90DayProgress') as any)
    .select('*')
    .eq('userId', userId)
    .single()

  if (!progress) {
    // Create new progress record
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + 90)
    
    const { data: newProgress } = await (supabaseAdmin.from('Student90DayProgress') as any)
      .insert({
        userId,
        startDate: new Date().toISOString(),
        endDate: endDate.toISOString(),
        currentWeek: 1,
        overallProgress: 0,
        daysActive: 1,
        lastActiveAt: new Date().toISOString(),
      })
      .select()
      .single()
    
    progress = newProgress
  }

  // Get all weekly tasks
  const { data: allTasks } = await (supabaseAdmin.from('WeeklyTask') as any)
    .select('*')
    .order('week', { ascending: true })
    .order('sortOrder', { ascending: true })

  // Get student's task completions
  const { data: completions } = await (supabaseAdmin.from('StudentTaskCompletion') as any)
    .select('*')
    .eq('userId', userId)

  const completionMap = new Map<string, any>(completions?.map((c: any) => [c.taskId, c]) || [])

  // Get all badges
  const { data: allBadges } = await (supabaseAdmin.from('Badge') as any)
    .select('*')
    .order('createdAt', { ascending: true })

  // Get student's earned badges
  const { data: earnedBadges } = await (supabaseAdmin.from('StudentBadge') as any)
    .select('*, badge:Badge(*)')
    .eq('userId', userId)

  const earnedBadgeIds = new Set(earnedBadges?.map((eb: any) => eb.badgeId) || [])

  // Calculate days remaining
  const endDate = new Date(progress.endDate)
  const now = new Date()
  const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
  const totalDays = 90
  const daysElapsed = totalDays - daysRemaining

  // Calculate completion stats
  const totalTasks = allTasks?.length || 0
  const completedTasks = completions?.filter((c: any) => c.isCompleted).length || 0
  const overallPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  // Get recent activity
  const { data: recentActivity } = await (supabaseAdmin.from('StudentActivity') as any)
    .select('*')
    .eq('userId', userId)
    .order('createdAt', { ascending: false })
    .limit(5)

  return (
    <Progress90DayClient
      progress={{
        ...progress,
        daysRemaining,
        daysElapsed,
        totalTasks,
        completedTasks,
        overallPercentage,
      }}
      tasks={allTasks?.map((task: any) => {
        const completion = completionMap.get(task.id)
        return {
          ...task,
          completion: completion || null,
          isCompleted: completion?.isCompleted || false,
        }
      }) || []}
      badges={allBadges?.map((badge: any) => ({
        ...badge,
        isEarned: earnedBadgeIds.has(badge.id),
        earnedAt: earnedBadges?.find((eb: any) => eb.badgeId === badge.id)?.earnedAt,
      })) || []}
      recentActivity={recentActivity || []}
      userName={userName}
      serialId={userData?.serialId}
    />
  )
}
