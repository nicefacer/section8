import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * Export Leads to CSV
 * GET /api/admin/leads/export?status=confirmed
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
    const status = searchParams.get('status') || 'confirmed' // confirmed, all, pending

    // Build query
    let query = supabaseAdmin
      .from('EmailLead' as any)
      .select('email, name, source, leadMagnet, isConfirmed, createdAt, confirmedAt')
      .eq('unsubscribed', false)

    if (status === 'confirmed') {
      query = query.eq('isConfirmed', true)
    } else if (status === 'pending') {
      query = query.eq('isConfirmed', false)
    }
    // 'all' includes both

    query = query.order('createdAt', { ascending: false })

    const { data: leads, error } = await query as { data: any[], error: any }

    if (error) {
      console.error('Error exporting leads:', error)
      return NextResponse.json({ error: 'Failed to export leads' }, { status: 500 })
    }

    // Generate CSV
    const headers = ['Email', 'Name', 'Source', 'Lead Magnet', 'Confirmed', 'Signup Date', 'Confirmed Date']
    const rows = leads.map(lead => [
      lead.email,
      lead.name || '',
      lead.source || '',
      lead.leadMagnet || '',
      lead.isConfirmed ? 'Yes' : 'No',
      new Date(lead.createdAt).toLocaleDateString(),
      lead.confirmedAt ? new Date(lead.confirmedAt).toLocaleDateString() : '',
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(','))
    ].join('\n')

    // Return CSV file
    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="leads-${status}-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })

  } catch (error) {
    console.error('Export leads error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
