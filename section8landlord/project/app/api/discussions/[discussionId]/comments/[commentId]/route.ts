import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// Delete a comment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ discussionId: string; commentId: string }> }
) {
  try {
    const { commentId } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    const userId = (session.user as any).id
    const isAdmin =
      userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

    const { data: comment, error: fetchError } = await (supabaseAdmin.from('Comment') as any)
      .select('*')
      .eq('id', commentId)
      .single()

    if (fetchError || !comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    // Only admin or the comment owner can delete
    if (!isAdmin && comment.userId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Delete votes on replies first
    const { data: replies } = await (supabaseAdmin.from('Comment') as any)
      .select('id')
      .eq('parentId', commentId)

    if (replies && replies.length > 0) {
      const replyIds = replies.map((r: any) => r.id)
      await (supabaseAdmin.from('Vote') as any).delete().in('commentId', replyIds)
    }

    // Delete votes, replies, then the comment
    await (supabaseAdmin.from('Vote') as any).delete().eq('commentId', commentId)
    await (supabaseAdmin.from('Comment') as any).delete().eq('parentId', commentId)
    await (supabaseAdmin.from('Comment') as any).delete().eq('id', commentId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete comment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
