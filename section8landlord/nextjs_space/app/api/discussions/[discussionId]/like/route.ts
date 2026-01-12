import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

// POST - Like/unlike a discussion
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
    const userId = (session.user as any).id

    // Check if user has already liked
    const existingLike = await prisma.discussionLike.findUnique({
      where: {
        discussionId_userId: {
          discussionId,
          userId,
        },
      },
    })

    if (existingLike) {
      // Unlike
      await prisma.discussionLike.delete({
        where: { id: existingLike.id },
      })
    } else {
      // Like
      await prisma.discussionLike.create({
        data: {
          discussionId,
          userId,
        },
      })
    }

    // Get updated like count
    const likeCount = await prisma.discussionLike.count({
      where: { discussionId },
    })

    return NextResponse.json({ success: true, likeCount, liked: !existingLike })
  } catch (error) {
    console.error('Failed to like:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
