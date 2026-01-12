import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

// Delete a comment
export async function DELETE(
  request: NextRequest,
  { params }: { params: { discussionId: string; commentId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    const userId = (session.user as any).id
    const isAdmin =
      userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

    const comment = await prisma.comment.findUnique({
      where: { id: params.commentId },
    })

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    // Only admin or the comment owner can delete
    if (!isAdmin && comment.userId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Delete votes and replies first, then the comment
    await prisma.$transaction([
      prisma.vote.deleteMany({ where: { commentId: params.commentId } }),
      prisma.comment.deleteMany({ where: { parentId: params.commentId } }),
      prisma.comment.delete({ where: { id: params.commentId } }),
    ])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete comment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
