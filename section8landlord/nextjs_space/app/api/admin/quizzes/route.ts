import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET - List all quizzes with questions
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

    const quizzes = await prisma.quiz.findMany({
      orderBy: [{ moduleId: 'asc' }, { orderIndex: 'asc' }],
      include: {
        module: {
          select: { id: true, title: true, chapterNumber: true },
        },
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
        _count: {
          select: { attempts: true },
        },
      },
    })

    return NextResponse.json({ quizzes })
  } catch (error) {
    console.error('Error fetching quizzes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quizzes' },
      { status: 500 }
    )
  }
}

// POST - Create a new quiz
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
    const { title, description, moduleId, passingScore, questions } = body

    if (!title || !moduleId) {
      return NextResponse.json(
        { error: 'Title and module are required' },
        { status: 400 }
      )
    }

    // Get the next order index for the module
    const lastQuiz = await prisma.quiz.findFirst({
      where: { moduleId },
      orderBy: { orderIndex: 'desc' },
    })
    const orderIndex = (lastQuiz?.orderIndex || 0) + 1

    const quiz = await prisma.quiz.create({
      data: {
        title,
        description,
        moduleId,
        passingScore: passingScore || 80,
        orderIndex,
        questions: questions?.length > 0 ? {
          create: questions.map((q: any, idx: number) => ({
            question: q.question,
            type: q.type || 'MULTIPLE_CHOICE',
            options: q.options || [],
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            orderIndex: idx,
          })),
        } : undefined,
      },
      include: {
        module: { select: { id: true, title: true } },
        questions: true,
      },
    })

    return NextResponse.json({ quiz }, { status: 201 })
  } catch (error) {
    console.error('Error creating quiz:', error)
    return NextResponse.json(
      { error: 'Failed to create quiz' },
      { status: 500 }
    )
  }
}
