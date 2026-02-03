import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

/**
 * Track payment button clicks
 * 
 * POST /api/analytics/button-click
 * 
 * Records when users click on payment/enroll buttons
 * for conversion tracking and retargeting
 */

interface ButtonClickRequest {
  visitorId: string
  sessionId: string
  buttonId: string
  buttonLabel?: string
  buttonPosition?: string
  priceType?: string
  scrollPercent?: number
  timeOnPageSeconds?: number
  deviceType?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
}

export async function POST(request: NextRequest) {
  try {
    const body: ButtonClickRequest = await request.json()
    
    const {
      visitorId,
      sessionId,
      buttonId,
      buttonLabel,
      buttonPosition,
      priceType,
      scrollPercent,
      timeOnPageSeconds,
      deviceType,
      utmSource,
      utmMedium,
      utmCampaign,
    } = body

    if (!visitorId || !sessionId || !buttonId) {
      return NextResponse.json(
        { error: 'Missing required fields: visitorId, sessionId, buttonId' },
        { status: 400 }
      )
    }

    // Record the button click
    await (supabaseAdmin
      .from('PaymentButtonClick') as any)
      .insert({
        id: generateId(),
        visitorId,
        sessionId,
        buttonId,
        buttonLabel,
        buttonPosition,
        priceType,
        page: '/funnel/sales',
        scrollPercent,
        timeOnPageSeconds,
        deviceType,
        utmSource,
        utmMedium,
        utmCampaign,
        converted: false,
        clickedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      })

    // Update or create cart abandonment record
    const { data: existingAbandonment } = await supabaseAdmin
      .from('CartAbandonment')
      .select('*')
      .eq('visitorId', visitorId)
      .single()

    const abandonment = existingAbandonment as any

    if (abandonment) {
      await (supabaseAdmin
        .from('CartAbandonment') as any)
        .update({
          lastButtonClicked: buttonId,
          lastButtonPosition: buttonPosition,
          lastClickedAt: new Date().toISOString(),
          totalButtonClicks: (abandonment.totalButtonClicks || 0) + 1,
          maxScrollPercent: Math.max(abandonment.maxScrollPercent || 0, scrollPercent || 0),
          totalTimeOnPageSeconds: Math.max(abandonment.totalTimeOnPageSeconds || 0, timeOnPageSeconds || 0),
          lastSeenAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .eq('id', abandonment.id)
    } else {
      await (supabaseAdmin
        .from('CartAbandonment') as any)
        .insert({
          id: generateId(),
          visitorId,
          sessionId,
          lastButtonClicked: buttonId,
          lastButtonPosition: buttonPosition,
          lastClickedAt: new Date().toISOString(),
          totalButtonClicks: 1,
          maxScrollPercent: scrollPercent,
          totalTimeOnPageSeconds: timeOnPageSeconds,
          deviceType,
          utmSource,
          utmMedium,
          utmCampaign,
          status: 'abandoned',
          firstSeenAt: new Date().toISOString(),
          lastSeenAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
    }

    return NextResponse.json({ 
      success: true,
      message: 'Button click tracked'
    })

  } catch (error) {
    console.error('Error tracking button click:', error)
    return NextResponse.json(
      { error: 'Failed to track button click' },
      { status: 500 }
    )
  }
}
