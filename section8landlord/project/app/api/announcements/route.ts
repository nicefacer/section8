import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// Get announcements for the current student (last 60 days)
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    // Get announcements from last 60 days (unread stay 60 days, read stay 30 days)
    const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

    const { data: tickets, error } = await (supabaseAdmin
      .from('SupportTicket') as any)
      .select('id, subject, description, status, createdAt')
      .eq('userId', userId)
      .like('subject', '📢%')
      .gte('createdAt', sixtyDaysAgo)
      .order('createdAt', { ascending: false })

    if (error) throw error

    // Filter: read announcements only show for 30 days, unread for 60 days
    const filtered = ((tickets || []) as any[]).filter((t: any) => {
      const isRead = t.status === 'RESOLVED' || t.status === 'CLOSED'
      if (isRead) {
        return t.createdAt >= thirtyDaysAgo
      }
      return true // unread: show for full 60 days
    })

    return NextResponse.json({ announcements: filtered })
  } catch (error) {
    console.error('Failed to fetch announcements:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
