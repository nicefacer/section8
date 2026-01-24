import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// Delete a discussion (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { discussionId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    const userId = (session.user as any).id
    const discussionId = params.discussionId

    const isAdmin =
      userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

    // Get the discussion first
    const { data: discussion, error: fetchError } = await supabaseAdmin
      .from('Discussion')
      .select('*')
      .eq('id', discussionId)
      .single()

    if (fetchError || !discussion) {
      return NextResponse.json({ error: 'Discussion not found' }, { status: 404 })
    }

    // Only admin or the owner can delete
    if (!isAdmin && discussion.userId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Delete related data first, then the discussion
    // Delete votes on comments first
    const { data: comments } = await supabaseAdmin
      .from('Comment')
      .select('id')
      .eq('discussionId', discussionId)

    if (comments && comments.length > 0) {
      const commentIds = comments.map((c: any) => c.id)
      await supabaseAdmin.from('Vote').delete().in('commentId', commentIds)
    }

    // Delete comments, votes, likes, then discussion
    await supabaseAdmin.from('Comment').delete().eq('discussionId', discussionId)
    await supabaseAdmin.from('DiscussionVote').delete().eq('discussionId', discussionId)
    await supabaseAdmin.from('DiscussionLike').delete().eq('discussionId', discussionId)
    await supabaseAdmin.from('Discussion').delete().eq('id', discussionId)

    return NextResponse.json({ success: true, message: 'Discussion deleted' })
  } catch (error) {
    console.error('Failed to delete discussion:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Get a specific discussion
export async function GET(
  request: NextRequest,
  { params }: { params: { discussionId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id
    const userRole = (session?.user as any)?.role
    const isAdmin =
      userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

    const discussionId = params.discussionId

    // Increment view count
    const { data: currentDiscussion } = await supabaseAdmin
      .from('Discussion')
      .select('viewCount')
      .eq('id', discussionId)
      .single()

    if (currentDiscussion) {
      await supabaseAdmin
        .from('Discussion')
        .update({ viewCount: (currentDiscussion.viewCount || 0) + 1 })
        .eq('id', discussionId)
    }

    // Fetch discussion with related data
    const { data: discussion, error } = await supabaseAdmin
      .from('Discussion')
      .select(`
        *,
        user:User!Discussion_userId_fkey(id, name, email, role),
        lesson:Lesson(id, title),
        comments:Comment(
          *,
          user:User!Comment_userId_fkey(id, name, role),
          votes:Vote(*)
        )
      `)
      .eq('id', discussionId)
      .single()

    if (error || !discussion) {
      return NextResponse.json({ error: 'Discussion not found' }, { status: 404 })
    }

    // Check isHidden only if the field exists (post-migration)
    if ((discussion as any).isHidden && !isAdmin) {
      return NextResponse.json({ error: 'Discussion not found' }, { status: 404 })
    }

    // Get counts
    const [commentsCount, likesCount, votesCount] = await Promise.all([
      supabaseAdmin.from('Comment').select('id', { count: 'exact', head: true }).eq('discussionId', discussionId),
      supabaseAdmin.from('DiscussionLike').select('id', { count: 'exact', head: true }).eq('discussionId', discussionId),
      supabaseAdmin.from('DiscussionVote').select('id', { count: 'exact', head: true }).eq('discussionId', discussionId),
    ])

    // Get user's vote and like if logged in
    let userVotes: any[] = []
    let userLikes: any[] = []
    if (userId) {
      const [voteResult, likeResult] = await Promise.all([
        supabaseAdmin.from('DiscussionVote').select('value').eq('discussionId', discussionId).eq('userId', userId),
        supabaseAdmin.from('DiscussionLike').select('id').eq('discussionId', discussionId).eq('userId', userId),
      ])
      userVotes = voteResult.data || []
      userLikes = likeResult.data || []
    }

    // Sort comments by createdAt ascending
    const sortedComments = (discussion.comments || []).sort((a: any, b: any) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )

    const discussionWithCounts = {
      ...discussion,
      comments: sortedComments,
      _count: {
        comments: commentsCount.count || 0,
        likes: likesCount.count || 0,
        votes: votesCount.count || 0,
      },
      votes: userVotes,
      likes: userLikes,
    }

    return NextResponse.json({ discussion: discussionWithCounts })
  } catch (error) {
    console.error('Failed to fetch discussion:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { discussionId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    const isAdmin =
      userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { isHidden } = await request.json()

    const updateData: any = {}
    if (typeof isHidden === 'boolean') {
      updateData.isHidden = isHidden
    }

    const { data: updated, error } = await supabaseAdmin
      .from('Discussion')
      .update(updateData)
      .eq('id', params.discussionId)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ discussion: updated })
  } catch (error) {
    console.error('Failed to update discussion:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
