import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * Analytics Stats API
 * 
 * GET /api/analytics/stats
 * 
 * Returns analytics data for admin dashboard
 */

interface StatsQuery {
  page?: string
  pageType?: string
  startDate?: string
  endDate?: string
  period?: 'today' | '7days' | '30days' | 'custom'
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = searchParams.get('page') || undefined
    const pageType = searchParams.get('pageType') || undefined
    const period = searchParams.get('period') || '7days'
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    
    // Calculate date range
    let fromDate: Date
    let toDate = new Date()
    
    switch (period) {
      case 'today':
        fromDate = new Date()
        fromDate.setHours(0, 0, 0, 0)
        break
      case '7days':
        fromDate = new Date()
        fromDate.setDate(fromDate.getDate() - 7)
        break
      case '30days':
        fromDate = new Date()
        fromDate.setDate(fromDate.getDate() - 30)
        break
      case 'custom':
        fromDate = startDate ? new Date(startDate) : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        toDate = endDate ? new Date(endDate) : new Date()
        break
      default:
        fromDate = new Date()
        fromDate.setDate(fromDate.getDate() - 7)
    }
    
    // Build query
    let query = supabaseAdmin
      .from('PageVisit' as any)
      .select('*')
      .gte('visitStartedAt', fromDate.toISOString())
      .lte('visitStartedAt', toDate.toISOString())
    
    if (page) {
      query = query.eq('page', page)
    }
    if (pageType) {
      query = query.eq('pageType', pageType)
    }
    
    const { data: visits, error } = await query as { data: any[], error: any }
    
    if (error) throw error
    
    // Calculate statistics
    const stats = calculateStats(visits || [])
    
    // Get daily breakdown
    const dailyStats = getDailyBreakdown(visits || [], fromDate, toDate)
    
    // Get funnel data
    const funnelData = await getFunnelData(fromDate, toDate)
    
    // Get top sources
    const topSources = getTopSources(visits || [])
    
    // Get device breakdown
    const deviceBreakdown = getDeviceBreakdown(visits || [])
    
    // Get popup performance
    const popupPerformance = getPopupPerformance(visits || [])
    
    // Get geographic breakdown
    const geoBreakdown = getGeoBreakdown(visits || [])
    
    return NextResponse.json({
      success: true,
      period,
      dateRange: {
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
      },
      overview: stats,
      dailyStats,
      funnelData,
      topSources,
      deviceBreakdown,
      popupPerformance,
      geoBreakdown,
    })
    
  } catch (error) {
    console.error('Analytics stats error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}

// Calculate overall statistics
function calculateStats(visits: any[]) {
  const totalVisits = visits.length
  const uniqueVisitors = new Set(visits.map(v => v.visitorId)).size
  const newVisitors = visits.filter(v => v.isNewVisitor).length
  const returningVisitors = totalVisits - newVisitors
  
  const bounces = visits.filter(v => v.isBounce).length
  const bounceRate = totalVisits > 0 ? (bounces / totalVisits * 100).toFixed(2) : 0
  
  const totalTimeOnPage = visits.reduce((sum, v) => sum + (v.timeOnPageSeconds || 0), 0)
  const avgTimeOnPage = totalVisits > 0 ? Math.round(totalTimeOnPage / totalVisits) : 0
  
  const scrollSum = visits.reduce((sum, v) => sum + (v.maxScrollPercent || 0), 0)
  const avgScrollPercent = totalVisits > 0 ? Math.round(scrollSum / totalVisits) : 0
  
  const scrollMilestones = {
    reached25: visits.filter(v => (v.maxScrollPercent || 0) >= 25).length,
    reached50: visits.filter(v => (v.maxScrollPercent || 0) >= 50).length,
    reached75: visits.filter(v => (v.maxScrollPercent || 0) >= 75).length,
    reached100: visits.filter(v => (v.maxScrollPercent || 0) >= 100).length,
  }
  
  return {
    totalVisits,
    uniqueVisitors,
    newVisitors,
    returningVisitors,
    bounces,
    bounceRate: parseFloat(bounceRate as string),
    totalTimeOnPage,
    avgTimeOnPage,
    avgScrollPercent,
    scrollMilestones,
  }
}

// Get daily breakdown
function getDailyBreakdown(visits: any[], fromDate: Date, toDate: Date) {
  const dailyMap = new Map<string, any>()
  
  // Initialize all days in range
  const current = new Date(fromDate)
  while (current <= toDate) {
    const dateStr = current.toISOString().split('T')[0]
    dailyMap.set(dateStr, {
      date: dateStr,
      visits: 0,
      uniqueVisitors: new Set(),
      bounces: 0,
      totalTime: 0,
      totalScroll: 0,
      scrollPopupShown: 0,
      scrollPopupConverted: 0,
      exitPopupShown: 0,
      exitPopupConverted: 0,
    })
    current.setDate(current.getDate() + 1)
  }
  
  // Populate with actual data
  visits.forEach(visit => {
    const dateStr = new Date(visit.visitStartedAt).toISOString().split('T')[0]
    const day = dailyMap.get(dateStr)
    if (day) {
      day.visits++
      day.uniqueVisitors.add(visit.visitorId)
      if (visit.isBounce) day.bounces++
      day.totalTime += visit.timeOnPageSeconds || 0
      day.totalScroll += visit.maxScrollPercent || 0
      if (visit.scrollPopupShown) day.scrollPopupShown++
      if (visit.scrollPopupConverted) day.scrollPopupConverted++
      if (visit.exitPopupShown) day.exitPopupShown++
      if (visit.exitPopupConverted) day.exitPopupConverted++
    }
  })
  
  // Convert to array and calculate derived stats
  return Array.from(dailyMap.values()).map(day => ({
    date: day.date,
    visits: day.visits,
    uniqueVisitors: day.uniqueVisitors.size,
    bounceRate: day.visits > 0 ? parseFloat((day.bounces / day.visits * 100).toFixed(2)) : 0,
    avgTimeOnPage: day.visits > 0 ? Math.round(day.totalTime / day.visits) : 0,
    avgScrollPercent: day.visits > 0 ? Math.round(day.totalScroll / day.visits) : 0,
    scrollPopupShown: day.scrollPopupShown,
    scrollPopupConverted: day.scrollPopupConverted,
    scrollPopupConversionRate: day.scrollPopupShown > 0 
      ? parseFloat((day.scrollPopupConverted / day.scrollPopupShown * 100).toFixed(2)) : 0,
    exitPopupShown: day.exitPopupShown,
    exitPopupConverted: day.exitPopupConverted,
    exitPopupConversionRate: day.exitPopupShown > 0 
      ? parseFloat((day.exitPopupConverted / day.exitPopupShown * 100).toFixed(2)) : 0,
  }))
}

// Get funnel data
async function getFunnelData(fromDate: Date, toDate: Date) {
  try {
    const { data: conversions } = await supabaseAdmin
      .from('FunnelConversion' as any)
      .select('*')
      .gte('createdAt', fromDate.toISOString())
      .lte('createdAt', toDate.toISOString()) as { data: any[] }
    
    if (!conversions || conversions.length === 0) {
      return {
        landingPageVisits: 0,
        scrollPopupSeen: 0,
        exitPopupSeen: 0,
        leadsCapture: 0,
        emailsConfirmed: 0,
        salesPageVisits: 0,
        purchases: 0,
        landingToLeadRate: 0,
        leadToSalesRate: 0,
        salesToPurchaseRate: 0,
      }
    }
    
    const landingPageVisits = conversions.filter(c => c.landingPageVisit).length
    const scrollPopupSeen = conversions.filter(c => c.scrollPopupSeen).length
    const exitPopupSeen = conversions.filter(c => c.exitPopupSeen).length
    const leadsCapture = conversions.filter(c => c.leadCaptured).length
    const emailsConfirmed = conversions.filter(c => c.emailConfirmed).length
    const salesPageVisits = conversions.filter(c => c.salesPageVisit).length
    const purchases = conversions.filter(c => c.purchaseCompleted).length
    
    return {
      landingPageVisits,
      scrollPopupSeen,
      exitPopupSeen,
      leadsCapture,
      emailsConfirmed,
      salesPageVisits,
      purchases,
      landingToLeadRate: landingPageVisits > 0 
        ? parseFloat((leadsCapture / landingPageVisits * 100).toFixed(2)) : 0,
      leadToSalesRate: leadsCapture > 0 
        ? parseFloat((salesPageVisits / leadsCapture * 100).toFixed(2)) : 0,
      salesToPurchaseRate: salesPageVisits > 0 
        ? parseFloat((purchases / salesPageVisits * 100).toFixed(2)) : 0,
    }
  } catch (error) {
    console.error('Error fetching funnel data:', error)
    return null
  }
}

// Get top traffic sources
function getTopSources(visits: any[]) {
  const sourceMap = new Map<string, number>()
  
  visits.forEach(visit => {
    let source = 'Direct'
    
    if (visit.utmSource) {
      source = visit.utmSource
    } else if (visit.referrer) {
      try {
        const url = new URL(visit.referrer)
        source = url.hostname
      } catch {
        source = visit.referrer
      }
    }
    
    sourceMap.set(source, (sourceMap.get(source) || 0) + 1)
  })
  
  return Array.from(sourceMap.entries())
    .map(([source, count]) => ({
      source,
      visits: count,
      percentage: visits.length > 0 ? parseFloat((count / visits.length * 100).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 10)
}

// Get device breakdown
function getDeviceBreakdown(visits: any[]) {
  const deviceMap = new Map<string, number>()
  
  visits.forEach(visit => {
    const device = visit.deviceType || 'unknown'
    deviceMap.set(device, (deviceMap.get(device) || 0) + 1)
  })
  
  return Array.from(deviceMap.entries()).map(([device, count]) => ({
    device,
    visits: count,
    percentage: visits.length > 0 ? parseFloat((count / visits.length * 100).toFixed(2)) : 0,
  }))
}

// Get geographic breakdown
function getGeoBreakdown(visits: any[]) {
  const countryMap = new Map<string, number>()
  const stateMap = new Map<string, number>()
  const cityMap = new Map<string, number>()
  const zipMap = new Map<string, number>()
  
  visits.forEach(visit => {
    const country = visit.country || null
    const region = visit.region || null
    const city = visit.city || null
    const zip = visit.zipCode || null
    
    if (country) countryMap.set(country, (countryMap.get(country) || 0) + 1)
    if (region) {
      const stateKey = country ? `${region}, ${country}` : region
      stateMap.set(stateKey, (stateMap.get(stateKey) || 0) + 1)
    }
    if (city) {
      const cityKey = region ? `${city}, ${region}` : city
      cityMap.set(cityKey, (cityMap.get(cityKey) || 0) + 1)
    }
    if (zip) {
      const zipKey = city ? `${zip} (${city}, ${region || ''})` : zip
      zipMap.set(zipKey, (zipMap.get(zipKey) || 0) + 1)
    }
  })
  
  const totalWithGeo = visits.filter(v => v.country).length
  
  const toSorted = (map: Map<string, number>) => 
    Array.from(map.entries())
      .map(([name, count]) => ({
        name,
        visits: count,
        percentage: totalWithGeo > 0 ? parseFloat((count / totalWithGeo * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.visits - a.visits)
  
  return {
    countries: toSorted(countryMap).slice(0, 10),
    states: toSorted(stateMap).slice(0, 15),
    cities: toSorted(cityMap).slice(0, 15),
    zipCodes: toSorted(zipMap).slice(0, 20),
    totalWithGeo,
    totalWithoutGeo: visits.length - totalWithGeo,
  }
}

// Get popup performance
function getPopupPerformance(visits: any[]) {
  const scrollPopupShown = visits.filter(v => v.scrollPopupShown).length
  const scrollPopupConverted = visits.filter(v => v.scrollPopupConverted).length
  const scrollPopupClosed = visits.filter(v => v.scrollPopupClosedAt && !v.scrollPopupConverted).length
  
  const exitPopupShown = visits.filter(v => v.exitPopupShown).length
  const exitPopupConverted = visits.filter(v => v.exitPopupConverted).length
  const exitPopupClosed = visits.filter(v => v.exitPopupClosedAt && !v.exitPopupConverted).length
  
  return {
    scrollPopup: {
      shown: scrollPopupShown,
      converted: scrollPopupConverted,
      closed: scrollPopupClosed,
      conversionRate: scrollPopupShown > 0 
        ? parseFloat((scrollPopupConverted / scrollPopupShown * 100).toFixed(2)) : 0,
    },
    exitPopup: {
      shown: exitPopupShown,
      converted: exitPopupConverted,
      closed: exitPopupClosed,
      conversionRate: exitPopupShown > 0 
        ? parseFloat((exitPopupConverted / exitPopupShown * 100).toFixed(2)) : 0,
    },
    combinedConversions: scrollPopupConverted + exitPopupConverted,
    totalPopupsShown: scrollPopupShown + exitPopupShown,
    overallConversionRate: (scrollPopupShown + exitPopupShown) > 0
      ? parseFloat(((scrollPopupConverted + exitPopupConverted) / (scrollPopupShown + exitPopupShown) * 100).toFixed(2)) : 0,
  }
}
