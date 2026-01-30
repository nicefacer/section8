import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabase } from '@/lib/supabase-db'

/**
 * Support Tickets Admin API
 * GET /api/admin/support - Get all support tickets with filters
 */
export async function GET(request: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify admin role
    const { data: adminUser } = await supabase
      .from('User')
      .select('role')
      .eq('email', session.user.email)
      .single() as { data: { role: string } | null }

    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'all'
    const search = searchParams.get('search') || ''

    // Build query
    let query = supabase
      .from('SupportTicket' as any)
      .select('*, replies:SupportReply(*)')
      .order('createdAt', { ascending: false })

    // Apply status filter
    if (status !== 'all') {
      query = query.eq('status', status.toUpperCase())
    }

    // Apply search filter
    if (search) {
      query = query.or(`subject.ilike.%${search}%,description.ilike.%${search}%,userEmail.ilike.%${search}%`)
    }

    const { data: tickets, error } = await query as { data: any[] | null, error: any }

    if (error) {
      console.error('Error fetching tickets:', error)
      return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 })
    }

    // Calculate stats
    const stats = {
      total: tickets?.length || 0,
      open: tickets?.filter((t: any) => t.status === 'OPEN').length || 0,
      inProgress: tickets?.filter((t: any) => t.status === 'IN_PROGRESS').length || 0,
      resolved: tickets?.filter((t: any) => t.status === 'RESOLVED').length || 0,
      closed: tickets?.filter((t: any) => t.status === 'CLOSED').length || 0,
    }

    return NextResponse.json({
      success: true,
      tickets: tickets || [],
      stats,
    })
  } catch (error) {
    console.error('Error in support admin API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * POST /api/admin/support - Reply to a ticket or update status
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: adminUser } = await supabase
      .from('User')
      .select('role')
      .eq('email', session.user.email)
      .single() as { data: { role: string } | null }

    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { action, ticketId, content, status } = body

    if (action === 'reply') {
      // Add reply to ticket
      const { error: replyError } = await (supabase as any)
        .from('SupportReply')
        .insert({
          ticketId,
          content,
          isAdmin: true,
          authorEmail: session.user.email,
          authorName: session.user.name || 'Admin',
        })

      if (replyError) {
        console.error('Error adding reply:', replyError)
        return NextResponse.json({ error: 'Failed to add reply' }, { status: 500 })
      }

      // Update ticket status to IN_PROGRESS if OPEN
      await (supabase as any)
        .from('SupportTicket')
        .update({ status: 'IN_PROGRESS', updatedAt: new Date().toISOString() })
        .eq('id', ticketId)
        .eq('status', 'OPEN')

      return NextResponse.json({ success: true, message: 'Reply added' })
    }

    if (action === 'updateStatus') {
      const { error: updateError } = await (supabase as any)
        .from('SupportTicket')
        .update({ status, updatedAt: new Date().toISOString() })
        .eq('id', ticketId)

      if (updateError) {
        console.error('Error updating status:', updateError)
        return NextResponse.json({ error: 'Failed to update status' }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: 'Status updated' })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Error in support admin API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
