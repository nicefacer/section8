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
    if (userRole !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get users
    const { data: users, error: usersError } = await supabaseAdmin
      .from('User')
      .select('id, name, email, role, createdAt')
      .order('createdAt', { ascending: false }) as { data: any[] | null; error: any }

    if (usersError) throw usersError

    // Get counts for each user
    const usersWithCounts = await Promise.all(
      (users || []).map(async (user: any) => {
        const [progressResult, quizAttemptsResult, discussionsResult] = await Promise.all([
          supabaseAdmin.from('Progress').select('id', { count: 'exact', head: true }).eq('userId', user.id),
          supabaseAdmin.from('QuizAttempt').select('id', { count: 'exact', head: true }).eq('userId', user.id),
          supabaseAdmin.from('Discussion').select('id', { count: 'exact', head: true }).eq('userId', user.id),
        ])

        return {
          ...user,
          _count: {
            progress: progressResult.count || 0,
            quizAttempts: quizAttemptsResult.count || 0,
            discussions: discussionsResult.count || 0,
          },
        }
      })
    )

    return NextResponse.json({ users: usersWithCounts })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}
