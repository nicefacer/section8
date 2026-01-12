import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { quizId, answers } = body

    // Get quiz and questions
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: true,
      },
    })

    if (!quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    // Calculate score
    let correctCount = 0
    const answerResults = []

    for (const answer of answers) {
      const question = quiz.questions.find((q) => q.id === answer.questionId)
      if (!question) continue

      const isCorrect = answer.selectedAnswer === question.correctAnswer
      if (isCorrect) correctCount++

      answerResults.push({
        questionId: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
      })
    }

    const score = Math.round((correctCount / quiz.questions.length) * 100)
    const passed = score >= quiz.passingScore

    // Create quiz attempt
    const attempt = await prisma.quizAttempt.create({
      data: {
        userId,
        quizId,
        score,
        passed,
        answers: {
          create: answerResults.map((result) => ({
            questionId: result.questionId,
            selectedAnswer: result.selectedAnswer,
            isCorrect: result.isCorrect,
          })),
        },
      },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
    })

    return NextResponse.json({ attempt, score, passed })
  } catch (error) {
    console.error('Error submitting quiz:', error)
    return NextResponse.json(
      { error: 'Failed to submit quiz' },
      { status: 500 }
    )
  }
}
