import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-db'

// Webhook secret for verification (set in Mailtrap webhook settings)
const WEBHOOK_SECRET = process.env.MAILTRAP_WEBHOOK_SECRET
const WEBHOOK_SECRET_BULK = process.env.MAILTRAP_WEBHOOK_SECRET_FOR_BULK_EMAILS

function getActiveWebhookSecrets(): string[] {
  return [WEBHOOK_SECRET, WEBHOOK_SECRET_BULK].filter((value): value is string => Boolean(value && value.trim()))
}

// Validate webhook authenticity using signature
function validateWebhook(request: NextRequest, body: string): boolean {
  const activeSecrets = getActiveWebhookSecrets()

  // Mailtrap sends signature in x-mailtrap-signature header
  const signature = request.headers.get('x-mailtrap-signature')
  
  if (activeSecrets.length === 0) {
    console.warn('Mailtrap webhook secret is not configured - accepting all requests')
    return true
  }
  
  // If using API key authentication
  const apiKey = request.headers.get('x-api-key')
  if (apiKey && activeSecrets.includes(apiKey)) {
    return true
  }
  
  // If using signature-based verification (HMAC-SHA256)
  if (signature) {
    try {
      const crypto = require('crypto')
      return activeSecrets.some((secret) => {
        const expectedSignature = crypto
          .createHmac('sha256', secret)
          .update(body)
          .digest('hex')

        return signature === expectedSignature || signature === `sha256=${expectedSignature}`
      })
    } catch {
      return false
    }
  }
  
  return false
}

// Map Mailtrap event types to our standard format
function mapEventType(mailtrapEvent: string): string {
  const eventMap: Record<string, string> = {
    'delivery': 'Delivery',
    'soft_bounce': 'Bounce',
    'hard_bounce': 'Bounce',
    'open': 'Open',
    'click': 'Click',
    'unsubscribe': 'Subscription',
    'spam_complaint': 'Complaint',
    'reject': 'Reject',
  }
  return eventMap[mailtrapEvent] || mailtrapEvent
}

// Parse Mailtrap webhook event
function parseMailtrapEvent(event: any) {
  const eventType = mapEventType(event.event || event.type || 'Unknown')
  const email = event.email || event.recipient || event.to || ''
  
  // Base event data
  const baseData = {
    messageId: event.message_id || event.messageId || '',
    destination: email,
    eventType,
    eventTimestamp: event.timestamp ? new Date(event.timestamp * 1000).toISOString() : new Date().toISOString(),
    fromAddress: event.from || event.sender || '',
    subject: event.subject || '',
    configurationSet: 'mailtrap',
    templateName: event.template || event.category || '',
    provider: 'mailtrap',
    rawEvent: event,
  }

  // Event-specific data
  switch (event.event || event.type) {
    case 'soft_bounce':
      return {
        ...baseData,
        subType: 'Transient',
        bounceType: 'Transient',
        bounceSubType: event.bounce_category || 'General',
        diagnosticCode: event.response || event.reason || '',
      }
    
    case 'hard_bounce':
      return {
        ...baseData,
        subType: 'Permanent',
        bounceType: 'Permanent',
        bounceSubType: event.bounce_category || 'General',
        diagnosticCode: event.response || event.reason || '',
      }
    
    case 'spam_complaint':
      return {
        ...baseData,
        subType: 'abuse',
        complaintFeedbackType: 'abuse',
      }
    
    case 'delivery':
      return {
        ...baseData,
        diagnosticCode: event.response || 'Delivered successfully',
      }
    
    case 'open':
      return {
        ...baseData,
        ipAddress: event.ip || event.ip_address || '',
        userAgent: event.user_agent || event.ua || '',
      }
    
    case 'click':
      return {
        ...baseData,
        clickedLink: event.url || event.link || '',
        ipAddress: event.ip || event.ip_address || '',
        userAgent: event.user_agent || event.ua || '',
      }
    
    case 'unsubscribe':
      return {
        ...baseData,
        subType: 'OptOut',
        subscriptionTopic: 'all',
        newSubscriptionValue: 'OptOut',
      }
    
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

// Update lead/user unsubscribe status
async function handleUnsubscribe(email: string) {
  try {
    // Update leads table
    await (supabaseAdmin.from('leads') as any)
      .update({ unsubscribed: true, unsubscribedAt: new Date().toISOString() })
      .eq('email', email)
    
    console.log(`Marked ${email} as unsubscribed`)
  } catch (error) {
    console.error('Failed to update unsubscribe status:', error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const bodyText = await request.text()
    
    // Validate webhook
    if (!validateWebhook(request, bodyText)) {
      console.error('Invalid Mailtrap webhook signature')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let body
    try {
      body = JSON.parse(bodyText)
    } catch {
      console.error('Failed to parse webhook body')
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
    }

    // Mailtrap can send single event or array of events
    const events = Array.isArray(body) ? body : body.events ? body.events : [body]

    // Process each event
    const results = []
    for (const event of events) {
      try {
        const parsedEvent = parseMailtrapEvent(event) as any
        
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

        // Handle suppression for hard bounces and complaints
        if (event.event === 'hard_bounce' || parsedEvent.bounceType === 'Permanent') {
          await addToSuppressionList(
            parsedEvent.destination,
            'bounce',
            'Permanent',
            undefined
          )
        } else if (event.event === 'spam_complaint') {
          await addToSuppressionList(
            parsedEvent.destination,
            'complaint',
            undefined,
            'abuse'
          )
        } else if (event.event === 'unsubscribe') {
          await handleUnsubscribe(parsedEvent.destination)
        }

        results.push({ success: true, id: data?.id, eventType: parsedEvent.eventType })
        console.log(`Processed Mailtrap ${event.event} event for ${parsedEvent.destination}`)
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
    console.error('Mailtrap webhook error:', error)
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
    service: 'Mailtrap Event Webhook',
    timestamp: new Date().toISOString()
  })
}
