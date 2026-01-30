import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ studentId: string }> }
) {
  try {
    const { studentId } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'TEACHING_ASSISTANT') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get student info
    const { data: student, error: studentError } = await supabaseAdmin
      .from('User')
      .select('id, name, email, role, createdAt')
      .eq('id', studentId)
      .single()

    if (studentError || !student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      )
    }

    // Get progress with lesson and module info
    const { data: progress, error: progressError } = await supabaseAdmin
      .from('Progress')
      .select(`
        *,
        lesson:Lesson!lessonId (
          *,
          module:Module!moduleId (*)
        )
      `)
      .eq('userId', studentId)

    if (progressError) throw progressError

    // Sort progress by lesson orderIndex
    const sortedProgress = (progress || []).sort((a: any, b: any) => 
      (a.lesson?.orderIndex || 0) - (b.lesson?.orderIndex || 0)
    )

    // Get quiz attempts
    const { data: quizAttempts, error: attemptsError } = await supabaseAdmin
      .from('QuizAttempt')
      .select(`
        *,
        quiz:Quiz!quizId (
          *,
          module:Module!moduleId (*)
        )
      `)
      .eq('userId', studentId)
      .order('createdAt', { ascending: false })

    if (attemptsError) throw attemptsError

    // Get certificates
    const { data: certificates, error: certsError } = await supabaseAdmin
      .from('Certificate')
      .select('*')
      .eq('userId', studentId)

    if (certsError) throw certsError

    // Calculate statistics
    const { count: totalLessons } = await supabaseAdmin
      .from('Lesson')
      .select('id', { count: 'exact', head: true })

    const completedLessons = (progress || []).filter((p: any) => p.completed).length
    const completionPercentage =
      totalLessons && totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0

    return NextResponse.json({
      student,
      progress: sortedProgress,
      quizAttempts: quizAttempts || [],
      certificates: certificates || [],
      stats: {
        totalLessons: totalLessons || 0,
        completedLessons,
        completionPercentage: Math.round(completionPercentage),
      },
    })
  } catch (error) {
    console.error('Error fetching student progress:', error)
    return NextResponse.json(
      { error: 'Failed to fetch student progress' },
      { status: 500 }
    )
  }
}
