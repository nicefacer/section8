import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import { getFileUrl } from '@/lib/s3'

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
    const { cloudStoragePath, isPublic, lessonId } = body

    // Update lesson with video information
    if (lessonId) {
      const videoUrl = await getFileUrl(cloudStoragePath, isPublic || false)

      await supabaseAdmin
        .from('Lesson')
        .update({
          cloudStoragePath,
          videoUrl,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', lessonId)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error completing upload:', error)
    return NextResponse.json(
      { error: 'Failed to complete upload' },
      { status: 500 }
    )
  }
}
