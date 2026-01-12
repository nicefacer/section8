import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET - List all lessons (grouped by module)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const modules = await prisma.module.findMany({
      orderBy: { orderIndex: 'asc' },
      select: {
        id: true,
        title: true,
        chapterNumber: true,
        description: true,
        orderIndex: true,
        lessons: {
          orderBy: { orderIndex: 'asc' },
          select: {
            id: true,
            title: true,
            description: true,
            videoUrl: true,
            cloudStoragePath: true,
            duration: true,
            orderIndex: true,
          },
        },
      },
    })

    return NextResponse.json({ modules })
  } catch (error) {
    console.error('Error fetching lessons:', error)
    return NextResponse.json(
      { error: 'Failed to fetch lessons' },
      { status: 500 }
    )
  }
}

// POST - Create a new lesson
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { title, description, moduleId, videoUrl, cloudStoragePath, duration } = body

    if (!title || !moduleId) {
      return NextResponse.json(
        { error: 'Title and module are required' },
        { status: 400 }
      )
    }

    // Get the next order index for the module
    const lastLesson = await prisma.lesson.findFirst({
      where: { moduleId },
      orderBy: { orderIndex: 'desc' },
    })
    const orderIndex = (lastLesson?.orderIndex || 0) + 1

    const lesson = await prisma.lesson.create({
      data: {
        title,
        description,
        moduleId,
        videoUrl,
        cloudStoragePath,
        duration,
        orderIndex,
      },
      include: {
        module: { select: { id: true, title: true } },
      },
    })

    return NextResponse.json({ lesson }, { status: 201 })
  } catch (error) {
    console.error('Error creating lesson:', error)
    return NextResponse.json(
      { error: 'Failed to create lesson' },
      { status: 500 }
    )
  }
}
