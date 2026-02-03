import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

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

    const { data: quizzes, error } = await supabaseAdmin
      .from('Quiz')
      .select(`
        *,
        module:Module!moduleId (id, title, chapterNumber),
        questions:Question (*)
      `)
      .order('moduleId', { ascending: true })
      .order('orderIndex', { ascending: true }) as { data: any[] | null; error: any }

    if (error) throw error

    // Sort questions by orderIndex and get attempt counts
    const quizzesWithCounts = await Promise.all(
      (quizzes || []).map(async (quiz: any) => {
        const { count } = await supabaseAdmin
          .from('QuizAttempt')
          .select('id', { count: 'exact', head: true })
          .eq('quizId', quiz.id)

        return {
          ...quiz,
          questions: (quiz.questions || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex),
          _count: { attempts: count || 0 }
        }
      })
    )

    return NextResponse.json({ quizzes: quizzesWithCounts })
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
    const { data: lastQuiz } = await supabaseAdmin
      .from('Quiz')
      .select('orderIndex')
      .eq('moduleId', moduleId)
      .order('orderIndex', { ascending: false })
      .limit(1)
      .single() as { data: { orderIndex: number } | null }

    const orderIndex = (lastQuiz?.orderIndex || 0) + 1
    const quizId = generateId()

    // Create the quiz
    const { data: quiz, error: quizError } = await (supabaseAdmin
      .from('Quiz') as any)
      .insert({
        id: quizId,
        title,
        description,
        moduleId,
        passingScore: passingScore || 80,
        orderIndex,
      })
      .select(`
        *,
        module:Module!moduleId (id, title)
      `)
      .single()

    if (quizError) throw quizError

    // Create questions if provided
    let createdQuestions: any[] = []
    if (questions?.length > 0) {
      const questionsToInsert = questions.map((q: any, idx: number) => ({
        id: generateId(),
        quizId,
        question: q.question,
        type: q.type || 'MULTIPLE_CHOICE',
        options: q.options || [],
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        orderIndex: idx,
      }))

      const { data: insertedQuestions, error: questionsError } = await supabaseAdmin
        .from('Question')
        .insert(questionsToInsert)
        .select()

      if (questionsError) throw questionsError
      createdQuestions = insertedQuestions || []
    }

    return NextResponse.json({ 
      quiz: { ...quiz, questions: createdQuestions } 
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating quiz:', error)
    return NextResponse.json(
      { error: 'Failed to create quiz' },
      { status: 500 }
    )
  }
}
