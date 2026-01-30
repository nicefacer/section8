import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    // Fetch progress with lesson and module data
    const { data: progress, error } = await (supabaseAdmin.from('Progress') as any)
      .select(`
        *,
        lesson:Lesson(
          *,
          module:Module(*)
        )
      `)
      .eq('userId', userId)

    if (error) {
      console.error('Error fetching progress:', error)
      return NextResponse.json(
        { error: 'Failed to fetch progress' },
        { status: 500 }
      )
    }

    return NextResponse.json({ progress: progress || [] })
  } catch (error) {
    console.error('Error fetching progress:', error)
    return NextResponse.json(
      { error: 'Failed to fetch progress' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { lessonId, completed, watchTime, lastPosition } = body

    // Check if progress exists
    const { data: existingProgress } = await (supabaseAdmin.from('Progress') as any)
      .select('*')
      .eq('userId', userId)
      .eq('lessonId', lessonId)
      .single()

    let progress
    if (existingProgress) {
      // Update existing progress
      const { data, error } = await (supabaseAdmin.from('Progress') as any)
        .update({
          completed: completed ?? existingProgress.completed,
          watchTime: watchTime ?? existingProgress.watchTime,
          lastPosition: lastPosition ?? existingProgress.lastPosition,
          completedAt: completed ? new Date().toISOString() : existingProgress.completedAt,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', existingProgress.id)
        .select()
        .single()

      if (error) throw error
      progress = data
    } else {
      // Create new progress
      const { data, error } = await (supabaseAdmin.from('Progress') as any)
        .insert({
          id: generateId(),
          userId,
          lessonId,
          completed: completed || false,
          watchTime: watchTime || 0,
          lastPosition: lastPosition || 0,
          completedAt: completed ? new Date().toISOString() : null,
        })
        .select()
        .single()

      if (error) throw error
      progress = data
    }

    return NextResponse.json({ progress })
  } catch (error) {
    console.error('Error updating progress:', error)
    return NextResponse.json(
      { error: 'Failed to update progress' },
      { status: 500 }
    )
  }
}
