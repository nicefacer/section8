import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-db'

// Webhook secret for verification (set in AWS EventBridge API Destination)
const WEBHOOK_SECRET = process.env.SES_WEBHOOK_SECRET

// Validate webhook authenticity
function validateWebhook(request: NextRequest): boolean {
  const authHeader = request.headers.get('x-api-key')
  if (!WEBHOOK_SECRET) {
    console.warn('SES_WEBHOOK_SECRET not configured - accepting all requests')
    return true
  }
  return authHeader === WEBHOOK_SECRET
}

// Parse SES event from EventBridge format
function parseSESEvent(event: any) {
  // EventBridge wraps SES events in a specific format
  const detail = event.detail || event
  const eventType = detail.eventType || event['detail-type']?.replace('Email ', '') || 'Unknown'
  
  // Common fields
  const mail = detail.mail || {}
  const messageId = mail.messageId || detail.messageId || ''
  const destination = mail.destination?.[0] || detail.destination?.[0] || ''
  const timestamp = mail.timestamp || detail.timestamp || new Date().toISOString()
  
  // Base event data
  const baseData = {
    messageId,
    destination,
    eventType,
    eventTimestamp: timestamp,
    fromAddress: mail.source || mail.from?.[0] || '',
    subject: mail.commonHeaders?.subject || '',
    configurationSet: mail.tags?.['ses:configuration-set']?.[0] || '',
    templateName: mail.tags?.['ses:template-name']?.[0] || '',
    rawEvent: event,
  }

  // Event-specific data
  switch (eventType) {
    case 'Bounce':
      const bounce = detail.bounce || {}
      return {
        ...baseData,
        subType: bounce.bounceType,
        bounceType: bounce.bounceType,
        bounceSubType: bounce.bounceSubType,
        diagnosticCode: bounce.bouncedRecipients?.[0]?.diagnosticCode,
        action: bounce.bouncedRecipients?.[0]?.action,
        status: bounce.bouncedRecipients?.[0]?.status,
      }
    
    case 'Complaint':
      const complaint = detail.complaint || {}
      return {
        ...baseData,
        subType: complaint.complaintFeedbackType,
        complaintFeedbackType: complaint.complaintFeedbackType,
        userAgent: complaint.userAgent,
      }
    
    case 'Delivery':
      const delivery = detail.delivery || {}
      return {
        ...baseData,
        diagnosticCode: delivery.smtpResponse,
      }
    
    case 'Open':
      const openEvent = detail.open || {}
      return {
        ...baseData,
        ipAddress: openEvent.ipAddress,
        userAgent: openEvent.userAgent,
      }
    
    case 'Click':
      const click = detail.click || {}
      return {
        ...baseData,
        clickedLink: click.link,
        ipAddress: click.ipAddress,
        userAgent: click.userAgent,
      }
    
    case 'DeliveryDelay':
      const delay = detail.deliveryDelay || {}
      return {
        ...baseData,
        subType: delay.delayType,
        delayType: delay.delayType,
        expirationTime: delay.expirationTime,
        diagnosticCode: delay.delayedRecipients?.[0]?.diagnosticCode,
      }
    
    case 'Subscription':
      const subscription = detail.subscription || {}
      return {
        ...baseData,
        subType: subscription.newTopicPreferences?.unsubscribeAll ? 'OptOut' : 'OptIn',
        subscriptionTopic: subscription.topicArn,
        newSubscriptionValue: subscription.newTopicPreferences?.unsubscribeAll ? 'OptOut' : 'OptIn',
      }
    
    case 'Rendering Failure':
      const renderFailure = detail.failure || {}
      return {
        ...baseData,
        subType: 'RenderingFailure',
        diagnosticCode: renderFailure.errorMessage,
        templateName: renderFailure.templateName,
      }
    
    case 'Send':
    case 'Reject':
    default:
      return baseData
  }
}

// Add email to suppression list
async function addToSuppressionList(email: string, reason: string, bounceType?: string, complaintType?: string) {
  try {
    await (supabaseAdmin.from('EmailSuppressionList') as any)
      .upsert({
        email,
        reason,
        bounceType,
        complaintType,
        suppressedAt: new Date().toISOString(),
        // Permanent bounces = permanent suppression, transient = 7 days
        expiresAt: bounceType === 'Transient' 
          ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
          : null,
      }, { onConflict: 'email' })
    
    console.log(`Added ${email} to suppression list (${reason})`)
  } catch (error) {
    console.error('Failed to add to suppression list:', error)
  }
}

export async function POST(request: NextRequest) {
  try {
    // Validate webhook
    if (!validateWebhook(request)) {
      console.error('Invalid webhook signature')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    
    // Handle SNS subscription confirmation (if using SNS instead of direct EventBridge)
    if (body.Type === 'SubscriptionConfirmation') {
      console.log('SNS Subscription confirmation:', body.SubscribeURL)
      // Auto-confirm by fetching the URL
      if (body.SubscribeURL) {
        await fetch(body.SubscribeURL)
      }
      return NextResponse.json({ success: true, message: 'Subscription confirmed' })
    }

    // Handle SNS notification wrapper
    let events = []
    if (body.Type === 'Notification' && body.Message) {
      try {
        const message = JSON.parse(body.Message)
        events = Array.isArray(message) ? message : [message]
      } catch {
        events = [body]
      }
    } else if (Array.isArray(body)) {
      events = body
    } else {
      events = [body]
    }

    // Process each event
    const results = []
    for (const event of events) {
      try {
        const parsedEvent = parseSESEvent(event) as any
        
        // Store event in database
        const { data, error } = await (supabaseAdmin.from('EmailEvent') as any)
          .insert(parsedEvent)
          .select()
          .single()
        
        if (error) {
          console.error('Failed to store email event:', error)
          results.push({ success: false, error: error.message })
          continue
        }

        // Handle suppression for bounces and complaints
        if (parsedEvent.eventType === 'Bounce' && parsedEvent.bounceType === 'Permanent') {
          await addToSuppressionList(
            parsedEvent.destination,
            'bounce',
            parsedEvent.bounceType,
            undefined
          )
        } else if (parsedEvent.eventType === 'Complaint') {
          await addToSuppressionList(
            parsedEvent.destination,
            'complaint',
            undefined,
            parsedEvent.complaintFeedbackType
          )
        }

        results.push({ success: true, id: data?.id, eventType: parsedEvent.eventType })
        console.log(`Processed SES ${parsedEvent.eventType} event for ${parsedEvent.destination}`)
      } catch (eventError) {
        console.error('Error processing event:', eventError)
        results.push({ success: false, error: String(eventError) })
      }
    }

    return NextResponse.json({ 
      success: true, 
      processed: results.length,
      results 
    })
  } catch (error) {
    console.error('SES webhook error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({ 
    status: 'ok', 
    service: 'SES Event Webhook',
    timestamp: new Date().toISOString()
  })
}
