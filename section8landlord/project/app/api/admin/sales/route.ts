import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

/**
 * Sales Analytics API
 * 
 * GET /api/admin/sales
 * 
 * Returns comprehensive sales analytics including:
 * - Total sales and revenue
 * - Button click analytics
 * - Cart abandonment data
 * - Conversion rates
 * - Sales by time period
 */

interface SalesFilters {
  period?: 'today' | 'week' | 'month' | 'year' | 'all'
  startDate?: string
  endDate?: string
}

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
    const period = searchParams.get('period') || 'month'
    
    // Calculate date range
    const now = new Date()
    let startDate: Date
    
    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        break
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1)
        break
      default:
        startDate = new Date(0) // All time
    }

    const startDateStr = startDate.toISOString()

    // Get sales data
    const { data: salesData, count: totalSalesCount } = await supabaseAdmin
      .from('Sale')
      .select('*', { count: 'exact' })
      .gte('paidAt', startDateStr)
      .order('paidAt', { ascending: false })

    const sales = (salesData || []) as any[]

    // Calculate revenue
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.amount || 0), 0)
    const averageOrderValue = totalSalesCount ? totalRevenue / totalSalesCount : 0

    // Get button click stats
    const { data: buttonClickData, count: totalButtonClicks } = await supabaseAdmin
      .from('PaymentButtonClick')
      .select('*', { count: 'exact' })
      .gte('clickedAt', startDateStr)

    const buttonClicks = (buttonClickData || []) as any[]

    // Get unique clickers
    const uniqueClickers = new Set(buttonClicks.map(c => c.visitorId)).size

    // Button clicks by position
    const buttonClicksByPosition: Record<string, number> = {}
    buttonClicks.forEach(click => {
      const position = click.buttonPosition || 'unknown'
      buttonClicksByPosition[position] = (buttonClicksByPosition[position] || 0) + 1
    })

    // Get converted clicks
    const convertedClicks = buttonClicks.filter(c => c.converted).length

    // Get cart abandonment stats
    const { data: abandonmentData, count: totalAbandoned } = await supabaseAdmin
      .from('CartAbandonment')
      .select('*', { count: 'exact' })
      .eq('status', 'abandoned')

    const abandonments = (abandonmentData || []) as any[]

    const { count: recoveredCount } = await supabaseAdmin
      .from('CartAbandonment')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'purchased')
      .gte('recoveredAt', startDateStr)

    // Calculate conversion rate
    const conversionRate = uniqueClickers > 0 
      ? ((totalSalesCount || 0) / uniqueClickers * 100).toFixed(2)
      : '0'

    // Get sales by day for chart
    const salesByDay: Record<string, { sales: number; revenue: number }> = {}
    sales.forEach(sale => {
      const day = new Date(sale.paidAt).toISOString().split('T')[0]
      if (!salesByDay[day]) {
        salesByDay[day] = { sales: 0, revenue: 0 }
      }
      salesByDay[day].sales += 1
      salesByDay[day].revenue += parseFloat(sale.amount || 0)
    })

    // Get sales by source
    const salesBySource: Record<string, number> = {}
    sales.forEach(sale => {
      const source = sale.utmSource || 'direct'
      salesBySource[source] = (salesBySource[source] || 0) + 1
    })

    // Get sales by price type
    const salesByPriceType: Record<string, number> = {}
    sales.forEach(sale => {
      const priceType = sale.priceType || 'standard'
      salesByPriceType[priceType] = (salesByPriceType[priceType] || 0) + 1
    })

    // Get recent sales
    const recentSales = sales.slice(0, 10).map(sale => ({
      id: sale.id,
      customerEmail: sale.customerEmail,
      customerName: sale.customerName,
      amount: sale.amount,
      paidAt: sale.paidAt,
      utmSource: sale.utmSource,
      priceType: sale.priceType,
    }))

    // Get top clicked buttons
    const topButtons = Object.entries(buttonClicksByPosition)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([position, clicks]) => ({ position, clicks }))

    // Get recent abandonments with high engagement
    const highEngagementAbandonments = abandonments
      .filter(a => (a.totalButtonClicks || 0) >= 1)
      .sort((a, b) => new Date(b.lastSeenAt).getTime() - new Date(a.lastSeenAt).getTime())
      .slice(0, 10)
      .map(a => ({
        id: a.id,
        email: a.email,
        lastButtonClicked: a.lastButtonClicked,
        lastButtonPosition: a.lastButtonPosition,
        totalButtonClicks: a.totalButtonClicks,
        maxScrollPercent: a.maxScrollPercent,
        lastSeenAt: a.lastSeenAt,
        deviceType: a.deviceType,
        utmSource: a.utmSource,
      }))

    return NextResponse.json({
      // Summary stats
      summary: {
        totalSales: totalSalesCount || 0,
        totalRevenue: totalRevenue.toFixed(2),
        averageOrderValue: averageOrderValue.toFixed(2),
        totalButtonClicks: totalButtonClicks || 0,
        uniqueClickers,
        conversionRate,
        totalAbandoned: totalAbandoned || 0,
        recoveredCount: recoveredCount || 0,
      },
      
      // Charts data
      salesByDay,
      salesBySource,
      salesByPriceType,
      
      // Button analytics
      buttonAnalytics: {
        totalClicks: totalButtonClicks || 0,
        uniqueClickers,
        convertedClicks,
        buttonClicksByPosition,
        topButtons,
      },
      
      // Lists
      recentSales,
      highEngagementAbandonments,
      
      // Metadata
      period,
      startDate: startDateStr,
      endDate: now.toISOString(),
    })

  } catch (error) {
    console.error('Error fetching sales analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sales analytics' },
      { status: 500 }
    )
  }
}
