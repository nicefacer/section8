import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * POST /api/progress-90day/activity
 * Log student activity for automatic progress detection
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { activityType, activityData } = await request.json()

    if (!activityType) {
      return NextResponse.json(
        { error: 'Missing required field: activityType' },
        { status: 400 }
      )
    }

    // Validate activity type
    const validTypes = ['video_watch', 'tool_download', 'quiz_complete', 'login', 'task_complete', 'milestone_reached']
    if (!validTypes.includes(activityType)) {
      return NextResponse.json(
        { error: 'Invalid activity type', validTypes },
        { status: 400 }
      )
    }

    // Log the activity
    const { data: activity, error } = await (supabaseAdmin.from('StudentActivity') as any)
      .insert({
        userId,
        activityType,
        activityData: activityData || {},
      })
      .select()
      .single()

    if (error) throw error

    // Update days active count if this is a login or significant activity
    if (activityType === 'login' || activityType === 'video_watch') {
      await updateDaysActive(userId)
    }

    // Check for automatic task completion
    const autoCompletedTasks = await checkForAutoTaskCompletion(userId, activityType, activityData)

    return NextResponse.json({
      success: true,
      activity,
      autoCompletedTasks,
    })
  } catch (error: any) {
    console.error('Error logging activity:', error)
    return NextResponse.json(
      { error: 'Failed to log activity', details: error.message },
      { status: 500 }
    )
  }
}

/**
 * GET /api/progress-90day/activity
 * Get recent activity for the student
 */
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const type = searchParams.get('type')

    let query = (supabaseAdmin.from('StudentActivity') as any)
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: false })
      .limit(Math.min(limit, 100))

    if (type) {
      query = query.eq('activityType', type)
    }

    const { data: activities, error } = await query

    if (error) throw error

    return NextResponse.json({ activities: activities || [] })
  } catch (error: any) {
    console.error('Error fetching activity:', error)
    return NextResponse.json(
      { error: 'Failed to fetch activity', details: error.message },
      { status: 500 }
    )
  }
}

// Helper to update days active count
async function updateDaysActive(userId: string) {
  try {
    const { data: progress } = await (supabaseAdmin.from('Student90DayProgress') as any)
      .select('*')
      .eq('userId', userId)
      .single()

    if (!progress) return

    // Check if there's already activity today
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const { data: todayActivity } = await (supabaseAdmin.from('StudentActivity') as any)
      .select('id')
      .eq('userId', userId)
      .gte('createdAt', today.toISOString())
      .limit(1)

    // If this is the first activity today, increment days active
    if (!todayActivity || todayActivity.length === 0) {
      await (supabaseAdmin.from('Student90DayProgress') as any)
        .update({
          daysActive: (progress.daysActive || 0) + 1,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', progress.id)
    }
  } catch (error) {
    console.error('Error updating days active:', error)
  }
}

// Helper to check if activity should auto-complete any tasks
async function checkForAutoTaskCompletion(userId: string, activityType: string, activityData: any) {
  const autoCompleted: any[] = []

  try {
    // Find matching tasks for this activity
    const { data: matchingTasks } = await (supabaseAdmin.from('WeeklyTask') as any)
      .select('*')
      .eq('category', activityType === 'video_watch' ? 'video' : activityType === 'tool_download' ? 'tool' : 'action')

    if (!matchingTasks || matchingTasks.length === 0) return autoCompleted

    for (const task of matchingTasks) {
      // Check if this task matches the activity data
      let shouldComplete = false

      if (activityType === 'video_watch' && activityData?.lessonId && task.lessonId === activityData.lessonId) {
        shouldComplete = true
      }

      if (activityType === 'tool_download' && activityData?.toolName && task.toolName === activityData.toolName) {
        shouldComplete = true
      }

      // Check if already completed
      if (shouldComplete) {
        const { data: existing } = await (supabaseAdmin.from('StudentTaskCompletion') as any)
          .select('*')
          .eq('userId', userId)
          .eq('taskId', task.id)
          .single()

        if (!existing || !existing.isCompleted) {
          // Complete the task
          if (existing) {
            await (supabaseAdmin.from('StudentTaskCompletion') as any)
              .update({
                isCompleted: true,
                completedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              })
              .eq('id', existing.id)
          } else {
            await (supabaseAdmin.from('StudentTaskCompletion') as any)
              .insert({
                userId,
                taskId: task.id,
                week: task.week,
                isCompleted: true,
                completedAt: new Date().toISOString(),
              })
          }

          autoCompleted.push(task)
        }
      }
    }
  } catch (error) {
    console.error('Error checking auto-completion:', error)
  }

  return autoCompleted
}
