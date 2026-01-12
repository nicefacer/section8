import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id
    const userRole = (session?.user as any)?.role
    const isAdmin =
      userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

    const { searchParams } = new URL(request.url)
    const lessonId = searchParams.get('lessonId')
    const sort = searchParams.get('sort') || 'new' // new, trending, popular

    // Determine order by based on sort parameter
    let orderBy: any = [
      { isPinned: 'desc' },
      { createdAt: 'desc' },
    ]

    if (sort === 'trending') {
      // Trending: Recent + high engagement (upvotes + comments)
      orderBy = [
        { isPinned: 'desc' },
        { upvotes: 'desc' },
        { createdAt: 'desc' },
      ]
    } else if (sort === 'popular') {
      // Popular: Most upvotes and views
      orderBy = [
        { isPinned: 'desc' },
        { upvotes: 'desc' },
        { viewCount: 'desc' },
      ]
    }

    const discussions = await prisma.discussion.findMany({
      where: {
        ...(lessonId ? { lessonId } : {}),
        ...(isAdmin ? {} : { isHidden: false }),
      },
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
      orderBy,
    })

    return NextResponse.json({ discussions })
  } catch (error) {
    console.error('Error fetching discussions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch discussions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { title, content, lessonId } = body

    const discussion = await prisma.discussion.create({
      data: {
        title,
        content,
        lessonId: lessonId || null,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
    })

    return NextResponse.json({ discussion })
  } catch (error) {
    console.error('Error creating discussion:', error)
    return NextResponse.json(
      { error: 'Failed to create discussion' },
      { status: 500 }
    )
  }
}
