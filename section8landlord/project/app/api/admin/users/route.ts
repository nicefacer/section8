import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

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

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'all'
    const search = searchParams.get('search') || ''
    const roleFilter = searchParams.get('role') || ''

    // Build date filter
    let dateFrom: string | null = null
    const now = new Date()
    if (period === 'today') {
      dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
    } else if (period === 'week') {
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - now.getDay())
      weekStart.setHours(0, 0, 0, 0)
      dateFrom = weekStart.toISOString()
    } else if (period === 'month') {
      dateFrom = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    } else if (period === 'year') {
      dateFrom = new Date(now.getFullYear(), 0, 1).toISOString()
    }

    // Build query
    let query = (supabaseAdmin.from('User') as any)
      .select('id, name, email, role, createdAt, serialId')
      .order('createdAt', { ascending: false })

    if (dateFrom) {
      query = query.gte('createdAt', dateFrom)
    }

    if (roleFilter && roleFilter !== 'all') {
      query = query.eq('role', roleFilter)
    }

    // Search by name, email, or serialId
    if (search.trim()) {
      const s = search.trim()
      // Use or() for multi-column search
      query = query.or(`name.ilike.%${s}%,email.ilike.%${s}%,serialId.ilike.%${s}%`)
    }

    const { data: users, error: usersError } = await query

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
