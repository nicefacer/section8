import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// GET - Fetch email analytics data
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin
    const { data: user } = await (supabaseAdmin.from('User') as any)
      .select('role')
      .eq('email', session.user.email)
      .single()
    
    if (!user || !['ADMIN', 'INSTRUCTOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || '7d' // 7d, 30d, 90d
    const eventType = searchParams.get('eventType') // Optional filter
    
    // Calculate date range
    const days = period === '90d' ? 90 : period === '30d' ? 30 : 7
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)
    const startDateStr = startDate.toISOString().split('T')[0]

    // Fetch daily stats
    const { data: dailyStats, error: statsError } = await (supabaseAdmin.from('DailyEmailStats') as any)
      .select('*')
      .gte('date', startDateStr)
      .order('date', { ascending: true })

    if (statsError) {
      console.error('Error fetching daily stats:', statsError)
    }

    // Fetch recent events (last 100)
    let eventsQuery = (supabaseAdmin.from('EmailEvent') as any)
      .select('id, messageId, destination, eventType, subType, bounceType, complaintFeedbackType, subject, eventTimestamp, createdAt')
      .gte('eventTimestamp', startDate.toISOString())
      .order('eventTimestamp', { ascending: false })
      .limit(100)
    
    if (eventType) {
      eventsQuery = eventsQuery.eq('eventType', eventType)
    }
    
    const { data: recentEvents, error: eventsError } = await eventsQuery

    if (eventsError) {
      console.error('Error fetching events:', eventsError)
    }

    // Fetch suppression list stats
    const { data: suppressionStats, error: suppressionError } = await (supabaseAdmin.from('EmailSuppressionList') as any)
      .select('reason')
    
    const suppressionCounts = {
      bounce: 0,
      complaint: 0,
      manual: 0,
      total: suppressionStats?.length || 0
    }
    
    suppressionStats?.forEach((item: any) => {
      if (item.reason === 'bounce') suppressionCounts.bounce++
      else if (item.reason === 'complaint') suppressionCounts.complaint++
      else if (item.reason === 'manual') suppressionCounts.manual++
    })

    // Calculate totals from daily stats
    const totals = {
      sent: 0,
      delivered: 0,
      bounced: 0,
      complaints: 0,
      opens: 0,
      clicks: 0,
      rejected: 0,
    }

    dailyStats?.forEach((day: any) => {
      totals.sent += day.totalSent || 0
      totals.delivered += day.totalDelivered || 0
      totals.bounced += day.totalBounced || 0
      totals.complaints += day.totalComplaints || 0
      totals.opens += day.uniqueOpens || 0
      totals.clicks += day.uniqueClicks || 0
      totals.rejected += day.totalRejected || 0
    })

    // Calculate rates
    const rates = {
      delivery: totals.sent > 0 ? ((totals.delivered / totals.sent) * 100).toFixed(2) : '0',
      bounce: totals.sent > 0 ? ((totals.bounced / totals.sent) * 100).toFixed(2) : '0',
      complaint: totals.delivered > 0 ? ((totals.complaints / totals.delivered) * 100).toFixed(4) : '0',
      open: totals.delivered > 0 ? ((totals.opens / totals.delivered) * 100).toFixed(2) : '0',
      click: totals.delivered > 0 ? ((totals.clicks / totals.delivered) * 100).toFixed(2) : '0',
    }

    // Event type breakdown for the period
    const eventBreakdown: Record<string, number> = {}
    recentEvents?.forEach((event: any) => {
      eventBreakdown[event.eventType] = (eventBreakdown[event.eventType] || 0) + 1
    })

    return NextResponse.json({
      success: true,
      period,
      totals,
      rates,
      dailyStats: dailyStats || [],
      recentEvents: recentEvents || [],
      eventBreakdown,
      suppressionStats: suppressionCounts,
    })
  } catch (error) {
    console.error('Email analytics error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Manually refresh daily stats
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin
    const { data: user } = await (supabaseAdmin.from('User') as any)
      .select('role')
      .eq('email', session.user.email)
      .single()
    
    if (!user || !['ADMIN', 'INSTRUCTOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { date } = body
    
    // Call the stored function to update stats
    const { error } = await (supabaseAdmin.rpc as any)('update_daily_email_stats', {
      target_date: date || new Date().toISOString().split('T')[0]
    })

    if (error) {
      console.error('Error updating daily stats:', error)
      return NextResponse.json({ error: 'Failed to update stats' }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: 'Stats updated successfully' })
  } catch (error) {
    console.error('Email analytics refresh error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
