import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * Admin Leads API
 * GET /api/admin/leads - Fetch all leads with filtering
 */

export async function GET(request: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get query parameters
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'all' // all, confirmed, pending, unsubscribed
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Build query
    let query = supabaseAdmin
      .from('EmailLead' as any)
      .select('*', { count: 'exact' })

    // Apply status filter
    if (status === 'confirmed') {
      query = query.eq('isConfirmed', true).eq('unsubscribed', false)
    } else if (status === 'pending') {
      query = query.eq('isConfirmed', false).eq('unsubscribed', false)
    } else if (status === 'unsubscribed') {
      query = query.eq('unsubscribed', true)
    }
    // 'all' - no filter

    // Apply search filter
    if (search) {
      query = query.or(`email.ilike.%${search}%,name.ilike.%${search}%`)
    }

    // Apply sorting and pagination
    query = query
      .order(sortBy, { ascending: sortOrder === 'asc' })
      .range((page - 1) * limit, page * limit - 1)

    const { data: leads, count, error } = await query as { data: any[], count: number | null, error: any }

    if (error) {
      console.error('Error fetching leads:', error)
      return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
    }

    // Get summary stats
    const { data: stats } = await supabaseAdmin
      .from('EmailLead' as any)
      .select('isConfirmed, unsubscribed', { count: 'exact' }) as { data: any[] }

    const totalLeads = stats?.length || 0
    const confirmedLeads = stats?.filter(l => l.isConfirmed && !l.unsubscribed).length || 0
    const pendingLeads = stats?.filter(l => !l.isConfirmed && !l.unsubscribed).length || 0
    const unsubscribedLeads = stats?.filter(l => l.unsubscribed).length || 0

    return NextResponse.json({
      success: true,
      leads: leads || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
      stats: {
        total: totalLeads,
        confirmed: confirmedLeads,
        pending: pendingLeads,
        unsubscribed: unsubscribedLeads,
      },
    })

  } catch (error) {
    console.error('Admin leads error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
