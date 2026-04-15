import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * POST /api/progress-90day/tasks
 * Complete or uncomplete a task
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { taskId, week, isCompleted, notes } = await request.json()

    if (!taskId || !week) {
      return NextResponse.json(
        { error: 'Missing required fields: taskId and week' },
        { status: 400 }
      )
    }

    // Check if completion record exists
    const { data: existingCompletion } = await (supabaseAdmin.from('StudentTaskCompletion') as any)
      .select('*')
      .eq('userId', userId)
      .eq('taskId', taskId)
      .single()

    let result
    if (existingCompletion) {
      // Update existing completion
      const { data, error } = await (supabaseAdmin.from('StudentTaskCompletion') as any)
        .update({
          isCompleted,
          completedAt: isCompleted ? new Date().toISOString() : null,
          notes: notes || existingCompletion.notes,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', existingCompletion.id)
        .select()
        .single()

      if (error) throw error
      result = data
    } else {
      // Create new completion record
      const { data, error } = await (supabaseAdmin.from('StudentTaskCompletion') as any)
        .insert({
          userId,
          taskId,
          week,
          isCompleted,
          completedAt: isCompleted ? new Date().toISOString() : null,
          notes: notes || null,
        })
        .select()
        .single()

      if (error) throw error
      result = data
    }

    // Log the activity
    await (supabaseAdmin.from('StudentActivity') as any)
      .insert({
        userId,
        activityType: 'task_complete',
        activityData: {
          taskId,
          week,
          isCompleted,
          title: 'Task completion updated',
        },
      })

    // Update student progress
    await updateStudentProgress(userId)

    return NextResponse.json({
      success: true,
      completion: result,
      message: isCompleted ? 'Task completed! Great job!' : 'Task marked as incomplete',
    })
  } catch (error: any) {
    console.error('Error updating task completion:', error)
    return NextResponse.json(
      { error: 'Failed to update task', details: error.message },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/progress-90day/tasks
 * Update task notes
 */
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { taskId, notes } = await request.json()

    if (!taskId) {
      return NextResponse.json(
        { error: 'Missing required field: taskId' },
        { status: 400 }
      )
    }

    const { data, error } = await (supabaseAdmin.from('StudentTaskCompletion') as any)
      .update({
        notes,
        updatedAt: new Date().toISOString(),
      })
      .eq('userId', userId)
      .eq('taskId', taskId)
      .select()
      .single()

    if (error) {
      return NextResponse.json(
        { error: 'Completion record not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      completion: data,
    })
  } catch (error: any) {
    console.error('Error updating task notes:', error)
    return NextResponse.json(
      { error: 'Failed to update notes', details: error.message },
      { status: 500 }
    )
  }
}

// Helper function to recalculate and update student progress
async function updateStudentProgress(userId: string) {
  try {
    // Get all tasks
    const { data: allTasks } = await (supabaseAdmin.from('WeeklyTask') as any)
      .select('*')

    // Get completions
    const { data: completions } = await (supabaseAdmin.from('StudentTaskCompletion') as any)
      .select('*')
      .eq('userId', userId)
      .eq('isCompleted', true)

    const completedCount = completions?.length || 0
    const totalCount = allTasks?.length || 0
    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

    // Calculate current week (which week they should be on)
    const completedTaskIds = new Set(completions?.map((c: any) => c.taskId) || [])
    let currentWeek = 1
    for (let week = 1; week <= 12; week++) {
      const weekTasks = allTasks?.filter((t: any) => t.week === week) || []
      const weekCompleted = weekTasks.filter((t: any) => completedTaskIds.has(t.id)).length
      if (weekCompleted < weekTasks.length) {
        currentWeek = week
        break
      }
      if (week === 12 && weekCompleted >= weekTasks.length) {
        currentWeek = 12
      }
    }

    // Get progress record
    const { data: progress } = await (supabaseAdmin.from('Student90DayProgress') as any)
      .select('*')
      .eq('userId', userId)
      .single()

    if (progress) {
      const isCompleted = percentage === 100
      await (supabaseAdmin.from('Student90DayProgress') as any)
        .update({
          overallProgress: percentage,
          currentWeek,
          isCompleted,
          completedAt: isCompleted && !progress.completedAt ? new Date().toISOString() : progress.completedAt,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', progress.id)
    }
  } catch (error) {
    console.error('Error updating progress:', error)
  }
}
