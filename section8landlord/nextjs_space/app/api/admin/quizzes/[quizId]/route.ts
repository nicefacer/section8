import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// GET - Get a specific quiz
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

    const { data: quiz, error } = await supabaseAdmin
      .from('Quiz')
      .select(`
        *,
        module:Module!moduleId (id, title, chapterNumber),
        questions:Question (*)
      `)
      .eq('id', quizId)
      .single() as { data: any; error: any }

    if (error || !quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    // Sort questions and get attempt count
    const { count } = await supabaseAdmin
      .from('QuizAttempt')
      .select('id', { count: 'exact', head: true })
      .eq('quizId', quizId)

    const quizWithCounts = {
      ...quiz,
      questions: (quiz.questions || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex),
      _count: { attempts: count || 0 }
    }

    return NextResponse.json({ quiz: quizWithCounts })
  } catch (error) {
    console.error('Error fetching quiz:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quiz' },
      { status: 500 }
    )
  }
}

// PATCH - Update a quiz
export async function PATCH(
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
    const { title, description, moduleId, passingScore } = body

    const updateData: any = {}
    if (title) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (moduleId) updateData.moduleId = moduleId
    if (passingScore !== undefined) updateData.passingScore = passingScore

    const { data: quiz, error } = await (supabaseAdmin
      .from('Quiz') as any)
      .update(updateData)
      .eq('id', quizId)
      .select(`
        *,
        module:Module!moduleId (id, title),
        questions:Question (*)
      `)
      .single()

    if (error) throw error

    // Sort questions
    const quizWithSortedQuestions = {
      ...quiz,
      questions: (quiz.questions || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex)
    }

    return NextResponse.json({ quiz: quizWithSortedQuestions })
  } catch (error) {
    console.error('Error updating quiz:', error)
    return NextResponse.json(
      { error: 'Failed to update quiz' },
      { status: 500 }
    )
  }
}

// DELETE - Delete a quiz
export async function DELETE(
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

    const { error } = await supabaseAdmin
      .from('Quiz')
      .delete()
      .eq('id', quizId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting quiz:', error)
    return NextResponse.json(
      { error: 'Failed to delete quiz' },
      { status: 500 }
    )
  }
}
