import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import crypto from 'crypto'

// Simple UUID generator
function generateUUID(): string {
  return crypto.randomUUID()
}

/**
 * Analytics Tracking API
 * 
 * POST /api/analytics/track
 * 
 * Tracks page visits, events, scroll depth, and conversions
 */

interface TrackingRequest {
  // Event identification
  event: string
  
  // Session/visitor context
  sessionId?: string
  visitorId?: string
  visitId?: string
  
  // Page context
  page?: string
  pageType?: string
  referrer?: string
  
  // UTM parameters
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmContent?: string
  utmTerm?: string
  
  // Event data
  data?: Record<string, any>
  scrollPercent?: number
  timestamp?: string
  
  // Device info
  deviceType?: string
  browser?: string
  os?: string
  screenWidth?: number
  screenHeight?: number
}

// Lookup geo data from IP address using ip-api.com (free, no key needed, 45 req/min)
async function lookupGeoFromIP(ip: string): Promise<{ country: string | null; region: string | null; city: string | null; zipCode: string | null }> {
  const empty = { country: null, region: null, city: null, zipCode: null }
  if (!ip || ip === 'unknown' || ip === '127.0.0.1' || ip === '::1') return empty
  
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 3000) // 3s timeout
    
    const res = await fetch(`http://ip-api.com/json/${ip}?fields=status,country,regionName,city,zip`, {
      signal: controller.signal,
    })
    clearTimeout(timeout)
    
    if (!res.ok) return empty
    
    const data = await res.json()
    if (data.status !== 'success') return empty
    
    return {
      country: data.country || null,
      region: data.regionName || null,
      city: data.city || null,
      zipCode: data.zip || null,
    }
  } catch {
    // Don't let geo lookup failures break tracking
    return empty
  }
}

// Parse user agent to get device/browser info
function parseUserAgent(ua: string): { deviceType: string; browser: string; os: string } {
  const deviceType = /Mobile|Android|iPhone|iPad/i.test(ua) 
    ? (/iPad|Tablet/i.test(ua) ? 'tablet' : 'mobile') 
    : 'desktop'
  
  let browser = 'unknown'
  if (ua.includes('Firefox')) browser = 'Firefox'
  else if (ua.includes('Chrome')) browser = 'Chrome'
  else if (ua.includes('Safari')) browser = 'Safari'
  else if (ua.includes('Edge')) browser = 'Edge'
  else if (ua.includes('Opera')) browser = 'Opera'
  
  let os = 'unknown'
  if (ua.includes('Windows')) os = 'Windows'
  else if (ua.includes('Mac')) os = 'macOS'
  else if (ua.includes('Linux')) os = 'Linux'
  else if (ua.includes('Android')) os = 'Android'
  else if (ua.includes('iOS') || ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS'
  
  return { deviceType, browser, os }
}

export async function POST(request: NextRequest) {
  try {
    const body: TrackingRequest = await request.json()
    const { event, data = {} } = body
    
    // Get IP and user agent
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                      request.headers.get('x-real-ip') || 'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'
    const { deviceType, browser, os } = parseUserAgent(userAgent)
    
    // Get or create visitor/session IDs
    const visitorId = body.visitorId || generateUUID()
    const sessionId = body.sessionId || generateUUID()
    
    const timestamp = body.timestamp || new Date().toISOString()
    const page = body.page || '/'
    const pageType = body.pageType || (
      page.includes('/landing') ? 'landing' :
      page.includes('/sales') ? 'sales' :
      page.includes('/thankyou') ? 'thankyou' : 'other'
    )
    
    let visitId = body.visitId
    
    // Handle different event types
    switch (event) {
      // ========================================
      // Page Visit Started
      // ========================================
      case 'page_view':
      case 'visit_start': {
        // Check if this is a new visitor
        const { data: existingVisitor } = await supabaseAdmin
          .from('PageVisit' as any)
          .select('id')
          .eq('visitorId', visitorId)
          .limit(1)
          .single() as { data: any }
        
        const isNewVisitor = !existingVisitor
        
        // Lookup geo data from IP (non-blocking - won't fail tracking)
        const geo = await lookupGeoFromIP(ipAddress)
        
        // Create new visit record
        visitId = generateId()
        
        await (supabaseAdmin.from('PageVisit' as any) as any).insert({
          id: visitId,
          sessionId,
          visitorId,
          page,
          pageType,
          visitStartedAt: timestamp,
          referrer: body.referrer || null,
          utmSource: body.utmSource || null,
          utmMedium: body.utmMedium || null,
          utmCampaign: body.utmCampaign || null,
          utmContent: body.utmContent || null,
          utmTerm: body.utmTerm || null,
          deviceType: body.deviceType || deviceType,
          browser: body.browser || browser,
          os: body.os || os,
          screenWidth: body.screenWidth || null,
          screenHeight: body.screenHeight || null,
          ipAddress,
          userAgent,
          isNewVisitor,
          isBounce: true, // Will be updated if user engages
          country: geo.country,
          region: geo.region,
          city: geo.city,
          zipCode: geo.zipCode,
          createdAt: timestamp,
          updatedAt: timestamp,
        })
        
        // Update funnel conversion tracking
        await updateFunnelConversion(visitorId, sessionId, 'landingPageVisit', timestamp, {
          utmSource: body.utmSource,
          utmMedium: body.utmMedium,
          utmCampaign: body.utmCampaign,
        })
        
        return NextResponse.json({ 
          success: true, 
          visitId,
          visitorId,
          sessionId,
        })
      }
      
      // ========================================
      // Page Visit Ended / Heartbeat
      // ========================================
      case 'visit_end':
      case 'heartbeat': {
        if (!visitId) {
          return NextResponse.json({ success: false, error: 'visitId required' }, { status: 400 })
        }
        
        const timeOnPage = data.timeOnPageSeconds || 0
        
        await (supabaseAdmin.from('PageVisit' as any) as any)
          .update({
            visitEndedAt: timestamp,
            timeOnPageSeconds: timeOnPage,
            isBounce: timeOnPage < 10 && (body.scrollPercent || 0) < 25, // Bounce if < 10 seconds and < 25% scroll
            updatedAt: timestamp,
          })
          .eq('id', visitId)
        
        return NextResponse.json({ success: true })
      }
      
      // ========================================
      // Scroll Events
      // ========================================
      case 'scroll': {
        const scrollPercent = body.scrollPercent || 0
        
        if (visitId) {
          // Get current max scroll and update if new is higher
          const { data: currentVisit } = await supabaseAdmin
            .from('PageVisit' as any)
            .select('maxScrollPercent')
            .eq('id', visitId)
            .single() as { data: any }
          
          const currentMax = currentVisit?.maxScrollPercent || 0
          
          if (scrollPercent > currentMax) {
            await (supabaseAdmin.from('PageVisit' as any) as any)
              .update({
                maxScrollPercent: scrollPercent,
                isBounce: false,
                updatedAt: timestamp,
              })
              .eq('id', visitId)
          } else if (currentMax === 0) {
            // Just mark as not bounce
            await (supabaseAdmin.from('PageVisit' as any) as any)
              .update({
                isBounce: false,
                updatedAt: timestamp,
              })
              .eq('id', visitId)
          }
          
          // Log milestone events
          if ([25, 50, 75, 100].includes(scrollPercent)) {
            await logPageEvent(visitId, sessionId, 'scroll_milestone', { scrollPercent }, timestamp)
          }
        }
        
        return NextResponse.json({ success: true })
      }
      
      // ========================================
      // Popup Events
      // ========================================
      case 'scroll_popup_shown': {
        if (visitId) {
          await (supabaseAdmin.from('PageVisit' as any) as any)
            .update({ scrollPopupShown: true, updatedAt: timestamp })
            .eq('id', visitId)
        }
        await updateFunnelConversion(visitorId, sessionId, 'scrollPopupSeen', timestamp)
        await logPageEvent(visitId, sessionId, event, data, timestamp)
        return NextResponse.json({ success: true })
      }
      
      case 'scroll_popup_closed': {
        if (visitId) {
          await (supabaseAdmin.from('PageVisit' as any) as any)
            .update({ scrollPopupClosedAt: timestamp, updatedAt: timestamp })
            .eq('id', visitId)
        }
        await updateFunnelConversion(visitorId, sessionId, 'scrollPopupClosed', timestamp)
        await logPageEvent(visitId, sessionId, event, data, timestamp)
        return NextResponse.json({ success: true })
      }
      
      case 'scroll_popup_converted': {
        if (visitId) {
          await (supabaseAdmin.from('PageVisit' as any) as any)
            .update({ scrollPopupConverted: true, updatedAt: timestamp })
            .eq('id', visitId)
        }
        await updateFunnelConversion(visitorId, sessionId, 'leadCaptured', timestamp, { leadSource: 'scroll_popup' })
        await logPageEvent(visitId, sessionId, event, data, timestamp)
        return NextResponse.json({ success: true })
      }
      
      case 'exit_intent_triggered':
      case 'exit_popup_shown': {
        if (visitId) {
          await (supabaseAdmin.from('PageVisit' as any) as any)
            .update({ exitPopupShown: true, updatedAt: timestamp })
            .eq('id', visitId)
        }
        await updateFunnelConversion(visitorId, sessionId, 'exitPopupSeen', timestamp)
        await logPageEvent(visitId, sessionId, event, data, timestamp)
        return NextResponse.json({ success: true })
      }
      
      case 'exit_intent_closed':
      case 'exit_popup_closed': {
        if (visitId) {
          await (supabaseAdmin.from('PageVisit' as any) as any)
            .update({ exitPopupClosedAt: timestamp, updatedAt: timestamp })
            .eq('id', visitId)
        }
        await updateFunnelConversion(visitorId, sessionId, 'exitPopupClosed', timestamp)
        await logPageEvent(visitId, sessionId, event, data, timestamp)
        return NextResponse.json({ success: true })
      }
      
      case 'exit_intent_converted':
      case 'exit_popup_converted': {
        if (visitId) {
          await (supabaseAdmin.from('PageVisit' as any) as any)
            .update({ exitPopupConverted: true, updatedAt: timestamp })
            .eq('id', visitId)
        }
        await updateFunnelConversion(visitorId, sessionId, 'leadCaptured', timestamp, { leadSource: 'exit_popup' })
        await logPageEvent(visitId, sessionId, event, data, timestamp)
        return NextResponse.json({ success: true })
      }
      
      // ========================================
      // Generic Event Logging
      // ========================================
      default: {
        await logPageEvent(visitId, sessionId, event, data, timestamp)
        return NextResponse.json({ success: true })
      }
    }
    
  } catch (error) {
    console.error('Analytics tracking error:', error)
    // Don't fail the request for analytics errors - just log
    return NextResponse.json({ success: true, logged: false })
  }
}

// Helper: Log page event
async function logPageEvent(
  visitId: string | undefined,
  sessionId: string,
  eventType: string,
  eventData: Record<string, any>,
  timestamp: string
) {
  if (!visitId) return
  
  try {
    await (supabaseAdmin.from('PageEvent' as any) as any).insert({
      id: generateId(),
      visitId,
      sessionId,
      eventType,
      eventData,
      scrollPercent: eventData?.scrollPercent || null,
      elementId: eventData?.elementId || null,
      elementClass: eventData?.elementClass || null,
      elementText: eventData?.elementText || null,
      timestamp,
      createdAt: timestamp,
    })
  } catch (error) {
    console.error('Failed to log page event:', error)
  }
}

// Helper: Update funnel conversion tracking
async function updateFunnelConversion(
  visitorId: string,
  sessionId: string,
  stage: string,
  timestamp: string,
  extraData?: Record<string, any>
) {
  try {
    // Check if conversion record exists
    const { data: existing } = await supabaseAdmin
      .from('FunnelConversion' as any)
      .select('id')
      .eq('visitorId', visitorId)
      .single() as { data: any }
    
    if (existing) {
      // Update existing record
      const updateData: Record<string, any> = {
        [stage]: timestamp,
        updatedAt: timestamp,
      }
      if (extraData) {
        Object.assign(updateData, extraData)
      }
      
      await (supabaseAdmin.from('FunnelConversion' as any) as any)
        .update(updateData)
        .eq('id', existing.id)
    } else {
      // Create new record
      const insertData: Record<string, any> = {
        id: generateId(),
        visitorId,
        sessionId,
        [stage]: timestamp,
        createdAt: timestamp,
        updatedAt: timestamp,
      }
      if (extraData) {
        Object.assign(insertData, extraData)
      }
      
      await (supabaseAdmin.from('FunnelConversion' as any) as any).insert(insertData)
    }
  } catch (error) {
    console.error('Failed to update funnel conversion:', error)
  }
}
