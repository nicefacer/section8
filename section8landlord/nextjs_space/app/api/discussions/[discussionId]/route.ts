import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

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
    const discussion = await prisma.discussion.findUnique({
      where: { id: discussionId }
    })

    if (!discussion) {
      return NextResponse.json({ error: 'Discussion not found' }, { status: 404 })
    }

    // Only admin or the owner can delete
    if (!isAdmin && discussion.userId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Delete comments first, then the discussion
    await prisma.$transaction([
      prisma.comment.deleteMany({ where: { discussionId } }),
      prisma.discussion.delete({ where: { id: discussionId } })
    ])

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
    await prisma.discussion.update({
      where: { id: discussionId },
      data: { viewCount: { increment: 1 } },
    })

    const discussion = await prisma.discussion.findUnique({
      where: { id: discussionId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        lesson: {
          select: {
            id: true,
            title: true,
          },
        },
        comments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
            votes: true,
          },
          orderBy: { createdAt: 'asc' }
        },
        _count: {
          select: {
            comments: true,
            likes: true,
            votes: true,
          },
        },
        votes: userId
          ? {
              where: { userId },
              select: { value: true },
            }
          : false,
        likes: userId
          ? {
              where: { userId },
              select: { id: true },
            }
          : false,
      },
    })

    if (!discussion) {
      return NextResponse.json({ error: 'Discussion not found' }, { status: 404 })
    }

    // Check isHidden only if the field exists (post-migration)
    if ((discussion as any).isHidden && !isAdmin) {
      return NextResponse.json({ error: 'Discussion not found' }, { status: 404 })
    }

    return NextResponse.json({ discussion })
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

    const updated = await prisma.discussion.update({
      where: { id: params.discussionId },
      data: {
        ...(typeof isHidden === 'boolean' ? { isHidden } : {}),
      },
    })

    return NextResponse.json({ discussion: updated })
  } catch (error) {
    console.error('Failed to update discussion:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
