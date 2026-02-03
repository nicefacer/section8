import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { quizId, answers } = body

    // Get quiz
    const { data: quiz, error: quizError } = await (supabaseAdmin.from('Quiz') as any)
      .select('*')
      .eq('id', quizId)
      .single()

    if (quizError || !quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    // Get questions
    const { data: questions } = await (supabaseAdmin.from('Question') as any)
      .select('*')
      .eq('quizId', quizId)

    if (!questions || questions.length === 0) {
      return NextResponse.json({ error: 'Quiz has no questions' }, { status: 400 })
    }

    // Calculate score
    let correctCount = 0
    const answerResults = []

    for (const answer of answers) {
      const question = questions.find((q: any) => q.id === answer.questionId)
      if (!question) continue

      const isCorrect = answer.selectedAnswer === question.correctAnswer
      if (isCorrect) correctCount++

      answerResults.push({
        questionId: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
      })
    }

    const score = Math.round((correctCount / questions.length) * 100)
    const passed = score >= quiz.passingScore

    // Create quiz attempt
    const attemptId = generateId()
    const { data: attempt, error: attemptError } = await (supabaseAdmin.from('QuizAttempt') as any)
      .insert({
        id: attemptId,
        userId,
        quizId,
        score,
        passed,
      })
      .select()
      .single()

    if (attemptError) {
      console.error('Error creating attempt:', attemptError)
      throw attemptError
    }

    // Create quiz answers
    const answerInserts = answerResults.map((result) => ({
      id: generateId(),
      attemptId,
      questionId: result.questionId,
      selectedAnswer: result.selectedAnswer,
      isCorrect: result.isCorrect,
    }))

    const { error: answersError } = await (supabaseAdmin.from('QuizAnswer') as any)
      .insert(answerInserts)

    if (answersError) {
      console.error('Error creating answers:', answersError)
    }

    // Fetch answers with questions for response
    const { data: attemptAnswers } = await (supabaseAdmin.from('QuizAnswer') as any)
      .select(`
        *,
        question:Question(*)
      `)
      .eq('attemptId', attemptId)

    return NextResponse.json({ 
      attempt: {
        ...attempt,
        answers: attemptAnswers || []
      }, 
      score, 
      passed 
    })
  } catch (error) {
    console.error('Error submitting quiz:', error)
    return NextResponse.json(
      { error: 'Failed to submit quiz' },
      { status: 500 }
    )
  }
}
