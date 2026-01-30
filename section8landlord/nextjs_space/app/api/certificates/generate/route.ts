import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { randomBytes } from 'crypto'

export async function POST() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userName = session.user?.name || 'Student'

    // Check if user has completed all lessons
    const { count: totalLessons } = await supabaseAdmin
      .from('Lesson')
      .select('*', { count: 'exact', head: true })
    
    const { count: completedLessons } = await supabaseAdmin
      .from('Progress')
      .select('*', { count: 'exact', head: true })
      .eq('userId', userId)
      .eq('completed', true)

    if ((completedLessons || 0) < (totalLessons || 0)) {
      return NextResponse.json(
        { error: 'Not all lessons completed' },
        { status: 400 }
      )
    }

    // Check if user has passed all quizzes
    const { count: totalQuizzes } = await supabaseAdmin
      .from('Quiz')
      .select('*', { count: 'exact', head: true })
    
    const { data: passedQuizzes } = await supabaseAdmin
      .from('QuizAttempt')
      .select('quizId')
      .eq('userId', userId)
      .eq('passed', true) as { data: { quizId: string }[] | null }
    
    // Get unique passed quiz IDs
    const uniquePassedQuizIds = [...new Set(passedQuizzes?.map(q => q.quizId) || [])]

    if (uniquePassedQuizIds.length < (totalQuizzes || 0)) {
      return NextResponse.json(
        { error: 'Not all quizzes passed' },
        { status: 400 }
      )
    }

    // Check if certificate already exists
    const { data: existingCertificate } = await supabaseAdmin
      .from('Certificate')
      .select('*')
      .eq('userId', userId)
      .single() as { data: any; error?: any }

    if (existingCertificate) {
      return NextResponse.json({ certificate: existingCertificate })
    }

    // Generate unique certificate ID
    const certificateId = randomBytes(16).toString('hex')

    // Create certificate
    const { data: certificate, error } = await (supabaseAdmin
      .from('Certificate') as any)
      .insert({
        id: generateId(),
        userId,
        certificateId,
        studentName: userName,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ certificate })
  } catch (error) {
    console.error('Error generating certificate:', error)
    return NextResponse.json(
      { error: 'Failed to generate certificate' },
      { status: 500 }
    )
  }
}
