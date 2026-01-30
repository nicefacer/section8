import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// GET - List all lessons (grouped by module)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data: modules, error } = await supabaseAdmin
      .from('Module')
      .select(`
        id, title, chapterNumber, description, orderIndex,
        lessons:Lesson (id, title, description, videoUrl, cloudStoragePath, duration, orderIndex)
      `)
      .order('orderIndex', { ascending: true }) as { data: any[] | null, error: any }

    if (error) throw error

    // Sort lessons within each module
    const modulesWithSortedLessons = (modules || []).map((mod: any) => ({
      ...mod,
      lessons: (mod.lessons || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex)
    }))

    return NextResponse.json({ modules: modulesWithSortedLessons })
  } catch (error) {
    console.error('Error fetching lessons:', error)
    return NextResponse.json(
      { error: 'Failed to fetch lessons' },
      { status: 500 }
    )
  }
}

// POST - Create a new lesson
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { title, description, moduleId, videoUrl, cloudStoragePath, duration } = body

    if (!title || !moduleId) {
      return NextResponse.json(
        { error: 'Title and module are required' },
        { status: 400 }
      )
    }

    // Get the next order index for the module
    const { data: lastLesson } = await supabaseAdmin
      .from('Lesson')
      .select('orderIndex')
      .eq('moduleId', moduleId)
      .order('orderIndex', { ascending: false })
      .limit(1)
      .single() as { data: { orderIndex: number } | null }

    const orderIndex = (lastLesson?.orderIndex || 0) + 1

    const { data: lesson, error } = await (supabaseAdmin
      .from('Lesson') as any)
      .insert({
        id: generateId(),
        title,
        description,
        moduleId,
        videoUrl,
        cloudStoragePath,
        duration,
        orderIndex,
      })
      .select(`
        *,
        module:Module!moduleId (id, title)
      `)
      .single()

    if (error) throw error

    return NextResponse.json({ lesson }, { status: 201 })
  } catch (error) {
    console.error('Error creating lesson:', error)
    return NextResponse.json(
      { error: 'Failed to create lesson' },
      { status: 500 }
    )
  }
}
