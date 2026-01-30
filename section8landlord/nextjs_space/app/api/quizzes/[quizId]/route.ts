import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

export async function GET(
  request: NextRequest,
  { params }: { params: { quizId: string } }
) {
  try {
    const { quizId } = params

    // Fetch quiz
    const { data: quiz, error } = await (supabaseAdmin.from('Quiz') as any)
      .select('*')
      .eq('id', quizId)
      .single()

    if (error || !quiz) {
      return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })
    }

    // Fetch questions separately
    const { data: questions } = await (supabaseAdmin.from('Question') as any)
      .select('*')
      .eq('quizId', quizId)
      .order('orderIndex', { ascending: true })

    return NextResponse.json({ 
      quiz: {
        ...quiz,
        questions: questions || []
      }
    })
  } catch (error) {
    console.error('Error fetching quiz:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quiz' },
      { status: 500 }
    )
  }
}
