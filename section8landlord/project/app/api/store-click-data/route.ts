import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

/**
 * Store Click Data API
 * 
 * Stores gclid and UTM data before redirecting to Whop checkout
 * This creates the attribution mapping for Google Ads conversion tracking
 * 
 * POST /api/store-click-data
 */

interface ClickDataRequest {
  gclid?: string
  gbraid?: string
  wbraid?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmContent?: string
  utmTerm?: string
  visitorId: string
  sessionId?: string
  customerEmail?: string
  timestamp?: number
}

export async function POST(request: NextRequest) {
  try {
    const body: ClickDataRequest = await request.json()
    
    // Get IP and user agent for additional tracking
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                      request.headers.get('x-real-ip') || 'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'
    
    // Validate required fields
    if (!body.visitorId) {
      return NextResponse.json(
        { error: 'visitorId is required' },
        { status: 400 }
      )
    }
    
    // Generate unique ID for this attribution record
    const id = generateId()
    
    // Store in database
    const { error } = await (supabaseAdmin.from('AttributionMap') as any).insert({
      id,
      visitorId: body.visitorId,
      sessionId: body.sessionId || null,
      gclid: body.gclid || null,
      gbraid: body.gbraid || null,
      wbraid: body.wbraid || null,
      utmSource: body.utmSource || null,
      utmMedium: body.utmMedium || null,
      utmCampaign: body.utmCampaign || null,
      utmContent: body.utmContent || null,
      utmTerm: body.utmTerm || null,
      customerEmail: body.customerEmail || null,
      ipAddress,
      userAgent,
      salesPageVisit: new Date().toISOString(),
      checkoutClick: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    
    if (error) {
      console.error('Error storing click data:', error)
      // Don't fail the request - we don't want to block the checkout
      return NextResponse.json(
        { 
          success: true, 
          stored: false, 
          error: 'Database error',
          visitorId: body.visitorId 
        },
        { status: 200 }
      )
    }
    
    console.log('✅ Click data stored:', {
      id,
      visitorId: body.visitorId,
      gclid: body.gclid,
      utmSource: body.utmSource,
    })
    
    return NextResponse.json({
      success: true,
      stored: true,
      id,
      visitorId: body.visitorId,
    })
    
  } catch (error) {
    console.error('Error in store-click-data:', error)
    // Don't fail the request - we don't want to block the checkout
    return NextResponse.json(
      { 
        success: true, 
        stored: false, 
        error: 'Server error' 
      },
      { status: 200 }
    )
  }
}

// GET endpoint for testing
export async function GET(request: NextRequest) {
  const visitorId = request.nextUrl.searchParams.get('visitorId')
  
  if (!visitorId) {
    return NextResponse.json({ error: 'visitorId required' }, { status: 400 })
  }
  
  try {
    const { data, error } = await (supabaseAdmin.from('AttributionMap') as any)
      .select('*')
      .eq('visitorId', visitorId)
      .order('createdAt', { ascending: false })
      .limit(1)
      .single()
    
    if (error || !data) {
      return NextResponse.json({ found: false }, { status: 404 })
    }
    
    return NextResponse.json({
      found: true,
      data: {
        gclid: data.gclid,
        gbraid: data.gbraid,
        wbraid: data.wbraid,
        utmSource: data.utmSource,
        utmMedium: data.utmMedium,
        utmCampaign: data.utmCampaign,
        converted: data.converted,
      }
    })
    
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
