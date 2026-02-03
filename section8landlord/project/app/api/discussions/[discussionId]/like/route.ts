import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// POST - Like/unlike a discussion
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ discussionId: string }> }
) {
  try {
    const { discussionId } = await params
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    // Check if user has already liked
    const { data: existingLike } = await (supabaseAdmin.from('DiscussionLike') as any)
      .select('*')
      .eq('discussionId', discussionId)
      .eq('userId', userId)
      .single()

    if (existingLike) {
      // Unlike
      await (supabaseAdmin.from('DiscussionLike') as any)
        .delete()
        .eq('id', existingLike.id)
    } else {
      // Like
      await (supabaseAdmin.from('DiscussionLike') as any)
        .insert({
          id: generateId(),
          discussionId,
          userId,
        })
    }

    // Get updated like count
    const { count: likeCount } = await (supabaseAdmin.from('DiscussionLike') as any)
      .select('id', { count: 'exact', head: true })
      .eq('discussionId', discussionId)

    return NextResponse.json({ success: true, likeCount: likeCount || 0, liked: !existingLike })
  } catch (error) {
    console.error('Failed to like:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
