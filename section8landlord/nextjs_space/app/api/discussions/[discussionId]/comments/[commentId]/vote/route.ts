import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

// Vote on a comment
export async function POST(
  request: NextRequest,
  { params }: { params: { discussionId: string; commentId: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { value } = await request.json()

    // Validate vote value
    if (value !== 1 && value !== -1) {
      return NextResponse.json({ error: 'Invalid vote value' }, { status: 400 })
    }

    // Check if user already voted
    const existingVote = await prisma.vote.findUnique({
      where: {
        commentId_userId: {
          commentId: params.commentId,
          userId,
        },
      },
    })

    if (existingVote) {
      if (existingVote.value === value) {
        // Same vote - remove it (toggle off)
        await prisma.vote.delete({
          where: { id: existingVote.id },
        })
      } else {
        // Different vote - update it
        await prisma.vote.update({
          where: { id: existingVote.id },
          data: { value },
        })
      }
    } else {
      // New vote
      await prisma.vote.create({
        data: {
          commentId: params.commentId,
          userId,
          value,
        },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to vote:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
