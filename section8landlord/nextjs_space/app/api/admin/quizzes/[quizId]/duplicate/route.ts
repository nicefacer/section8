import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

// POST - Duplicate/clone a quiz
export async function POST(
  request: NextRequest,
  { params }: { params: { quizId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { quizId } = params
    const body = await request.json()
    const { targetModuleId, newTitle } = body

    // Get the original quiz with questions
    const originalQuiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: { orderBy: { orderIndex: 'asc' } } },
    })

    if (!originalQuiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    const moduleId = targetModuleId || originalQuiz.moduleId

    // Get the next order index for the target module
    const lastQuiz = await prisma.quiz.findFirst({
      where: { moduleId },
      orderBy: { orderIndex: 'desc' },
    })
    const orderIndex = (lastQuiz?.orderIndex || 0) + 1

    // Create the duplicated quiz
    const newQuiz = await prisma.quiz.create({
      data: {
        title: newTitle || `${originalQuiz.title} (Copy)`,
        description: originalQuiz.description,
        moduleId,
        passingScore: originalQuiz.passingScore,
        orderIndex,
        questions: {
          create: originalQuiz.questions.map((q, idx) => ({
            question: q.question,
            type: q.type,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            orderIndex: idx,
          })),
        },
      },
      include: {
        module: { select: { id: true, title: true } },
        questions: true,
      },
    })

    return NextResponse.json({ quiz: newQuiz }, { status: 201 })
  } catch (error) {
    console.error('Error duplicating quiz:', error)
    return NextResponse.json(
      { error: 'Failed to duplicate quiz' },
      { status: 500 }
    )
  }
}
