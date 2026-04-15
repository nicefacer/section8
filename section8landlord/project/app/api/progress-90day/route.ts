import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * GET /api/progress-90day
 * Fetches the student's 90-day progress data including tasks, badges, and activity
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    // Get or create student progress record
    let { data: progress } = await (supabaseAdmin.from('Student90DayProgress') as any)
      .select('*')
      .eq('userId', userId)
      .single()

    if (!progress) {
      // Create new progress record for first-time access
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
    } else {
      // Update last active timestamp
      await (supabaseAdmin.from('Student90DayProgress') as any)
        .update({ lastActiveAt: new Date().toISOString() })
        .eq('id', progress.id)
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

    const earnedBadgeIds = new Set<string>(earnedBadges?.map((eb: any) => eb.badgeId) || [])

    // Calculate days remaining
    const endDate = new Date(progress.endDate)
    const now = new Date()
    const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))

    // Get recent activity
    const { data: recentActivity } = await (supabaseAdmin.from('StudentActivity') as any)
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: false })
      .limit(10)

    // Get reminder settings
    let { data: reminderSettings } = await (supabaseAdmin.from('StudentReminder') as any)
      .select('*')
      .eq('userId', userId)
      .single()

    if (!reminderSettings) {
      // Create default reminder settings
      const { data: newReminder } = await (supabaseAdmin.from('StudentReminder') as any)
        .insert({
          userId,
          emailEnabled: true,
          browserEnabled: true,
          reminderFrequency: 'daily',
        })
        .select()
        .single()
      reminderSettings = newReminder
    }

    // Calculate completion stats
    const totalTasks = allTasks?.length || 0
    const completedTasks = completions?.filter((c: any) => c.isCompleted).length || 0
    const overallPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    // Update overall progress
    if (progress.overallProgress !== overallPercentage) {
      await (supabaseAdmin.from('Student90DayProgress') as any)
        .update({ 
          overallProgress: overallPercentage,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', progress.id)
      progress.overallProgress = overallPercentage
    }

    // Check for new badges to award
    const newBadges = await checkAndAwardBadges(userId, progress, completions || [], allBadges || [], earnedBadgeIds)

    return NextResponse.json({
      progress: {
        ...progress,
        daysRemaining,
        totalTasks,
        completedTasks,
      },
      tasks: allTasks?.map((task: any) => {
        const completion = completionMap.get(task.id)
        return {
          ...task,
          completion: completion || null,
          isCompleted: completion?.isCompleted || false,
        }
      }) || [],
      badges: allBadges?.map((badge: any) => ({
        ...badge,
        isEarned: earnedBadgeIds.has(badge.id),
        earnedAt: earnedBadges?.find((eb: any) => eb.badgeId === badge.id)?.earnedAt,
      })) || [],
      newBadges,
      recentActivity: recentActivity || [],
      reminderSettings,
    })
  } catch (error: any) {
    console.error('Error fetching 90-day progress:', error)
    return NextResponse.json(
      { error: 'Failed to fetch progress', details: error.message },
      { status: 500 }
    )
  }
}

/**
 * POST /api/progress-90day
 * Initialize or reset 90-day progress
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { action } = await request.json()

    if (action === 'reset') {
      // Delete existing progress and completions
      await (supabaseAdmin.from('StudentTaskCompletion') as any)
        .delete()
        .eq('userId', userId)

      await (supabaseAdmin.from('StudentBadge') as any)
        .delete()
        .eq('userId', userId)

      await (supabaseAdmin.from('StudentActivity') as any)
        .delete()
        .eq('userId', userId)

      // Delete and recreate progress
      await (supabaseAdmin.from('Student90DayProgress') as any)
        .delete()
        .eq('userId', userId)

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

      return NextResponse.json({ success: true, progress: newProgress })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error: any) {
    console.error('Error in 90-day progress POST:', error)
    return NextResponse.json(
      { error: 'Failed to process request', details: error.message },
      { status: 500 }
    )
  }
}

// Helper function to check and award badges
async function checkAndAwardBadges(
  userId: string,
  progress: any,
  completions: any[],
  allBadges: any[],
  earnedBadgeIds: Set<string>
) {
  const newBadges: any[] = []
  const completedTasks = completions.filter((c: any) => c.isCompleted)

  for (const badge of allBadges) {
    if (earnedBadgeIds.has(badge.id)) continue // Already earned

    let shouldAward = false

    switch (badge.requirementType) {
      case 'weeks_completed':
        // Check if specific week tasks are completed
        const weekTasks = completions.filter((c: any) => c.week === badge.requirementValue && c.isCompleted)
        const totalWeekTasks = allBadges.filter((t: any) => t.week === badge.requirementValue).length
        if (weekTasks.length >= totalWeekTasks && totalWeekTasks > 0) {
          shouldAward = true
        }
        // Also check for "all weeks up to X" type badges
        if (badge.requirementValue > 1 && badge.name.includes('Halfway')) {
          const weeksUpToX = Array.from({ length: badge.requirementValue }, (_, i) => i + 1)
          const allWeeksComplete = weeksUpToX.every(week => {
            const weekCompletions = completions.filter((c: any) => c.week === week && c.isCompleted).length
            const weekTotal = allBadges.filter((t: any) => t.week === week).length
            return weekCompletions >= weekTotal && weekTotal > 0
          })
          if (allWeeksComplete) shouldAward = true
        }
        break

      case 'tasks_count':
        if (completedTasks.length >= badge.requirementValue) {
          shouldAward = true
        }
        break

      case 'milestone':
        if ((progress as any).isCompleted && badge.requirementValue === 12) {
          shouldAward = true
        }
        break

      case 'streak':
        // Check for consecutive login days
        const loginActivity = await (supabaseAdmin.from('StudentActivity') as any)
          .select('*')
          .eq('userId', userId)
          .eq('activityType', 'login')
          .order('createdAt', { ascending: false })
          .limit(7)

        if (loginActivity?.data?.length >= badge.requirementValue) {
          // Check if they're consecutive
          const dates = loginActivity.data.map((a: any) => new Date(a.createdAt).toDateString())
          const uniqueDates = [...new Set(dates)]
          if (uniqueDates.length >= badge.requirementValue) {
            shouldAward = true
          }
        }
        break
    }

    if (shouldAward) {
      const { data: awarded } = await (supabaseAdmin.from('StudentBadge') as any)
        .insert({
          userId,
          badgeId: badge.id,
          earnedAt: new Date().toISOString(),
        })
        .select('*, badge:Badge(*)')
        .single()

      if (awarded) {
        newBadges.push(awarded)
        earnedBadgeIds.add(badge.id)
      }
    }
  }

  return newBadges
}
