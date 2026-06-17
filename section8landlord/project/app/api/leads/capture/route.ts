import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { sendConfirmationEmail } from '@/lib/email-sequences'
import crypto from 'crypto'
import type { PlanSlug } from '@/lib/pricing'

/**
 * Lead Capture API Endpoint
 *
 * POST /api/leads/capture
 *
 * Captures email leads from landing pages and initiates the double opt-in flow.
 *
 * V2 addition: when targetPlan='FREE' (i.e. signup from /free), the confirmation
 * step provisions a User row with activePlan='FREE' so the lead can log in and
 * see Module 1 + the marketing dashboard.
 */

interface LeadCaptureRequest {
  email: string
  name?: string
  source?: string
  leadMagnet?: string
  targetPlan?: PlanSlug // V2: 'FREE' for /free signups; null for legacy magnet signups
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmContent?: string
}

export async function POST(request: NextRequest) {
  try {
    const body: LeadCaptureRequest = await request.json()
    const {
      email,
      name,
      source,
      leadMagnet,
      targetPlan,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
    } = body

    // Validate email
    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Valid email address is required' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()

    // Get IP and user agent for tracking
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                      request.headers.get('x-real-ip') || 
                      'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'

    // Check if lead already exists
    const { data: existingLead } = await supabaseAdmin
      .from('EmailLead' as any)
      .select('*')
      .eq('email', normalizedEmail)
      .single() as { data: any }

    if (existingLead) {
      // If already confirmed, just return success
      if (existingLead.isConfirmed) {
        return NextResponse.json({
          success: true,
          message: 'You\'re already subscribed! Check your inbox for the download link.',
          alreadySubscribed: true,
        })
      }

      // If pending confirmation, resend confirmation email.
      // If they originally signed up for a magnet but are now hitting /free,
      // upgrade their targetPlan so the confirmation flow provisions a User.
      if (existingLead.status === 'pending_confirmation') {
        if (targetPlan && existingLead.targetPlan !== targetPlan) {
          await (supabaseAdmin.from('EmailLead' as any) as any)
            .update({ targetPlan, updatedAt: new Date().toISOString() })
            .eq('id', existingLead.id)
        }

        await sendConfirmationEmail(existingLead.email, existingLead.name, existingLead.confirmationToken)

        return NextResponse.json({
          success: true,
          message: "We've resent your confirmation email. Please check your inbox!",
          resent: true,
        })
      }

      // If unsubscribed, update and resend
      if (existingLead.unsubscribed) {
        const newToken = generateConfirmationToken()

        await (supabaseAdmin
          .from('EmailLead' as any) as any)
          .update({
            unsubscribed: false,
            unsubscribedAt: null,
            status: 'pending_confirmation',
            confirmationToken: newToken,
            updatedAt: new Date().toISOString(),
          })
          .eq('id', existingLead.id)

        await sendConfirmationEmail(normalizedEmail, existingLead.name, newToken)

        return NextResponse.json({
          success: true,
          message: 'Welcome back! Please check your email to confirm your subscription.',
          resubscribed: true,
        })
      }
    }

    // Create new lead
    const confirmationToken = generateConfirmationToken()
    const leadId = generateId()

    const { error: insertError } = await (supabaseAdmin
      .from('EmailLead' as any) as any)
      .insert({
        id: leadId,
        email: normalizedEmail,
        name: name || null,
        source: source || 'landing_page',
        leadMagnet: leadMagnet || 'inspection_checklist',
        targetPlan: targetPlan || null,
        status: 'pending_confirmation',
        isConfirmed: false,
        confirmationToken,
        ipAddress,
        userAgent,
        utmSource: utmSource || null,
        utmMedium: utmMedium || null,
        utmCampaign: utmCampaign || null,
        utmContent: utmContent || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })

    if (insertError) {
      console.error('Failed to create lead:', insertError)
      throw insertError
    }

    // Send confirmation email
    await sendConfirmationEmail(normalizedEmail, name || null, confirmationToken)

    console.log('✅ Lead captured:', normalizedEmail)

    return NextResponse.json({
      success: true,
      message: 'Almost there! Please check your email and click the confirmation link to get your free checklist.',
      leadId,
    })

  } catch (error) {
    console.error('❌ Error capturing lead:', error)
    return NextResponse.json(
      { error: 'Failed to process your request. Please try again.' },
      { status: 500 }
    )
  }
}

// Email validation helper
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Generate secure confirmation token
function generateConfirmationToken(): string {
  return crypto.randomBytes(32).toString('hex')
}
