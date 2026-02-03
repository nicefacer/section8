import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// POST - Duplicate/clone a quiz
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
    const { targetModuleId, newTitle } = body

    // Get the original quiz with questions
    const { data: originalQuiz, error: quizError } = await supabaseAdmin
      .from('Quiz')
      .select(`
        *,
        questions:Question (*)
      `)
      .eq('id', quizId)
      .single() as { data: { moduleId: string; title: string; description: string; passingScore: number; questions: any[] } | null; error: any }

    if (quizError || !originalQuiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    const moduleId = targetModuleId || originalQuiz.moduleId

    // Get the next order index for the target module
    const { data: lastQuiz } = await supabaseAdmin
      .from('Quiz')
      .select('orderIndex')
      .eq('moduleId', moduleId)
      .order('orderIndex', { ascending: false })
      .limit(1)
      .single() as { data: { orderIndex: number } | null; error: any }

    const orderIndex = (lastQuiz?.orderIndex || 0) + 1
    const newQuizId = generateId()

    // Create the duplicated quiz
    const { data: newQuiz, error: createError } = await (supabaseAdmin
      .from('Quiz') as any)
      .insert({
        id: newQuizId,
        title: newTitle || `${originalQuiz.title} (Copy)`,
        description: originalQuiz.description,
        moduleId,
        passingScore: originalQuiz.passingScore,
        orderIndex,
      })
      .select(`
        *,
        module:Module!moduleId (id, title)
      `)
      .single()

    if (createError) throw createError

    // Duplicate questions
    const sortedQuestions = (originalQuiz.questions || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex)
    let createdQuestions: any[] = []

    if (sortedQuestions.length > 0) {
      const questionsToInsert = sortedQuestions.map((q: any, idx: number) => ({
        id: generateId(),
        quizId: newQuizId,
        question: q.question,
        type: q.type,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        orderIndex: idx,
      }))

      const { data: insertedQuestions, error: questionsError } = await (supabaseAdmin
        .from('Question') as any)
        .insert(questionsToInsert)
        .select()

      if (questionsError) throw questionsError
      createdQuestions = insertedQuestions || []
    }

    return NextResponse.json({ 
      quiz: { ...newQuiz, questions: createdQuestions } 
    }, { status: 201 })
  } catch (error) {
    console.error('Error duplicating quiz:', error)
    return NextResponse.json(
      { error: 'Failed to duplicate quiz' },
      { status: 500 }
    )
  }
}
