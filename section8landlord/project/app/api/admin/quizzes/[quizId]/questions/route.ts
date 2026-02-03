import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// GET - Get all questions for a quiz
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ quizId: string }> }
) {
  try {
    const { quizId } = await params
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data: questions, error } = await supabaseAdmin
      .from('Question')
      .select('*')
      .eq('quizId', quizId)
      .order('orderIndex', { ascending: true })

    if (error) throw error

    return NextResponse.json({ questions: questions || [] })
  } catch (error) {
    console.error('Error fetching questions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    )
  }
}

// POST - Create a new question
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ quizId: string }> }
) {
  try {
    const { quizId } = await params
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    const body = await request.json()
    const { question, type, options, correctAnswer, explanation } = body

    if (!question || !correctAnswer) {
      return NextResponse.json(
        { error: 'Question and correct answer are required' },
        { status: 400 }
      )
    }

    // Get the next order index
    const { data: lastQuestion } = await supabaseAdmin
      .from('Question')
      .select('orderIndex')
      .eq('quizId', quizId)
      .order('orderIndex', { ascending: false })
      .limit(1)
      .single() as { data: { orderIndex: number } | null; error: any }

    const orderIndex = (lastQuestion?.orderIndex || 0) + 1

    const { data: newQuestion, error } = await (supabaseAdmin
      .from('Question') as any)
      .insert({
        id: generateId(),
        quizId,
        question,
        type: type || 'MULTIPLE_CHOICE',
        options: options || [],
        correctAnswer,
        explanation,
        orderIndex,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ question: newQuestion }, { status: 201 })
  } catch (error) {
    console.error('Error creating question:', error)
    return NextResponse.json(
      { error: 'Failed to create question' },
      { status: 500 }
    )
  }
}
