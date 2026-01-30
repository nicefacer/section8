import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// POST - Vote on a discussion (upvote or downvote)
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

    const { value } = await request.json() // 1 for upvote, -1 for downvote, 0 to remove vote

    const userId = (session.user as any).id

    // Check if user has already voted
    const { data: existingVote } = await (supabaseAdmin.from('DiscussionVote') as any)
      .select('*')
      .eq('discussionId', discussionId)
      .eq('userId', userId)
      .single()

    // Get current discussion counts
    const { data: discussion } = await (supabaseAdmin.from('Discussion') as any)
      .select('upvotes, downvotes')
      .eq('id', discussionId)
      .single()

    const currentUpvotes = discussion?.upvotes || 0
    const currentDownvotes = discussion?.downvotes || 0

    if (value === 0 && existingVote) {
      // Remove vote
      await (supabaseAdmin.from('DiscussionVote') as any)
        .delete()
        .eq('id', existingVote.id)

      // Update counts
      if (existingVote.value === 1) {
        await (supabaseAdmin.from('Discussion') as any)
          .update({ upvotes: Math.max(0, currentUpvotes - 1) })
          .eq('id', discussionId)
      } else {
        await (supabaseAdmin.from('Discussion') as any)
          .update({ downvotes: Math.max(0, currentDownvotes - 1) })
          .eq('id', discussionId)
      }
    } else if (existingVote) {
      // Update existing vote
      const oldValue = existingVote.value
      await (supabaseAdmin.from('DiscussionVote') as any)
        .update({ value })
        .eq('id', existingVote.id)

      // Update counts
      if (oldValue === 1 && value === -1) {
        await (supabaseAdmin.from('Discussion') as any)
          .update({
            upvotes: Math.max(0, currentUpvotes - 1),
            downvotes: currentDownvotes + 1,
          })
          .eq('id', discussionId)
      } else if (oldValue === -1 && value === 1) {
        await (supabaseAdmin.from('Discussion') as any)
          .update({
            upvotes: currentUpvotes + 1,
            downvotes: Math.max(0, currentDownvotes - 1),
          })
          .eq('id', discussionId)
      }
    } else {
      // Create new vote
      await (supabaseAdmin.from('DiscussionVote') as any)
        .insert({
          id: generateId(),
          discussionId,
          userId,
          value,
        })

      // Update counts
      if (value === 1) {
        await (supabaseAdmin.from('Discussion') as any)
          .update({ upvotes: currentUpvotes + 1 })
          .eq('id', discussionId)
      } else {
        await (supabaseAdmin.from('Discussion') as any)
          .update({ downvotes: currentDownvotes + 1 })
          .eq('id', discussionId)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to vote:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
