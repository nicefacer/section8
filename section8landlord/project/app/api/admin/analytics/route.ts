import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'TEACHING_ASSISTANT' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get total counts
    const { count: totalStudents } = await supabaseAdmin
      .from('User')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'STUDENT')

    const { count: totalLessons } = await supabaseAdmin
      .from('Lesson')
      .select('id', { count: 'exact', head: true })

    const { count: totalModules } = await supabaseAdmin
      .from('Module')
      .select('id', { count: 'exact', head: true })

    // Get completion statistics
    const { count: completedLessons } = await supabaseAdmin
      .from('Progress')
      .select('id', { count: 'exact', head: true })
      .eq('completed', true)

    const { count: certificates } = await supabaseAdmin
      .from('Certificate')
      .select('id', { count: 'exact', head: true })

    // Get quiz statistics
    const { data: quizAttempts } = await supabaseAdmin
      .from('QuizAttempt')
      .select('score, passed') as { data: { score: number; passed: boolean }[] | null }

    const averageQuizScore =
      quizAttempts && quizAttempts.length > 0
        ? quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) /
          quizAttempts.length
        : 0

    const passedQuizzes = quizAttempts?.filter((a) => a.passed).length || 0
    const passRate =
      quizAttempts && quizAttempts.length > 0
        ? (passedQuizzes / quizAttempts.length) * 100
        : 0

    // Get engagement metrics
    const { count: totalDiscussions } = await supabaseAdmin
      .from('Discussion')
      .select('id', { count: 'exact', head: true })

    const { count: totalComments } = await supabaseAdmin
      .from('Comment')
      .select('id', { count: 'exact', head: true })

    // Get recent activity
    const { data: recentProgress } = await supabaseAdmin
      .from('Progress')
      .select(`
        *,
        user:User!userId (name, email),
        lesson:Lesson!lessonId (title)
      `)
      .eq('completed', true)
      .order('completedAt', { ascending: false })
      .limit(10)

    return NextResponse.json({
      totalStudents: totalStudents || 0,
      totalLessons: totalLessons || 0,
      totalModules: totalModules || 0,
      completedLessons: completedLessons || 0,
      certificates: certificates || 0,
      averageQuizScore: Math.round(averageQuizScore),
      passRate: Math.round(passRate),
      totalDiscussions: totalDiscussions || 0,
      totalComments: totalComments || 0,
      recentProgress: recentProgress || [],
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}
