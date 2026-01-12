import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

// POST - Vote on a discussion (upvote or downvote)
export async function POST(
  request: NextRequest,
  { params }: { params: { discussionId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { discussionId } = params
    const { value } = await request.json() // 1 for upvote, -1 for downvote, 0 to remove vote

    const userId = (session.user as any).id

    // Check if user has already voted
    const existingVote = await prisma.discussionVote.findUnique({
      where: {
        discussionId_userId: {
          discussionId,
          userId,
        },
      },
    })

    if (value === 0 && existingVote) {
      // Remove vote
      await prisma.discussionVote.delete({
        where: { id: existingVote.id },
      })

      // Update counts
      if (existingVote.value === 1) {
        await prisma.discussion.update({
          where: { id: discussionId },
          data: { upvotes: { decrement: 1 } },
        })
      } else {
        await prisma.discussion.update({
          where: { id: discussionId },
          data: { downvotes: { decrement: 1 } },
        })
      }
    } else if (existingVote) {
      // Update existing vote
      const oldValue = existingVote.value
      await prisma.discussionVote.update({
        where: { id: existingVote.id },
        data: { value },
      })

      // Update counts
      if (oldValue === 1 && value === -1) {
        await prisma.discussion.update({
          where: { id: discussionId },
          data: {
            upvotes: { decrement: 1 },
            downvotes: { increment: 1 },
          },
        })
      } else if (oldValue === -1 && value === 1) {
        await prisma.discussion.update({
          where: { id: discussionId },
          data: {
            upvotes: { increment: 1 },
            downvotes: { decrement: 1 },
          },
        })
      }
    } else {
      // Create new vote
      await prisma.discussionVote.create({
        data: {
          discussionId,
          userId,
          value,
        },
      })

      // Update counts
      if (value === 1) {
        await prisma.discussion.update({
          where: { id: discussionId },
          data: { upvotes: { increment: 1 } },
        })
      } else {
        await prisma.discussion.update({
          where: { id: discussionId },
          data: { downvotes: { increment: 1 } },
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to vote:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
