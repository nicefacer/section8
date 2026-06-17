import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { startLeadSequence, sendDownloadEmail } from '@/lib/email-sequences'
import { generateAutoPassword, hashPassword } from '@/lib/password-generator'
import { sendWelcomeEmail } from '@/lib/email-service'
import { generateStudentSerialId } from '@/lib/serial-id'

/**
 * Email Confirmation Endpoint
 *
 * GET /api/leads/confirm?token=xxx
 *
 * Confirms a lead's email.
 * V2 behavior:
 *   • If lead.targetPlan = 'FREE': provision a User row (FREE plan, auto password,
 *     mustChangePassword=true), email login credentials, start seq_free_to_paid.
 *   • Otherwise (legacy magnet signup): send the lead-magnet download and start
 *     the original seq_nurture_main sequence.
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return redirectWithMessage('error', 'Invalid confirmation link')
    }

    const { data: lead, error: findError } = await supabaseAdmin
      .from('EmailLead' as any)
      .select('*')
      .eq('confirmationToken', token)
      .single() as { data: any; error: any }

    if (findError || !lead) {
      console.error('Lead not found for token:', token)
      return redirectWithMessage('error', 'This link has expired or is invalid')
    }

    if (lead.isConfirmed) {
      return redirectWithMessage('already_confirmed', 'Your email is already confirmed!')
    }

    const isFreeSignup = lead.targetPlan === 'FREE'
    let provisionedUserId: string | null = null

    // V2: provision a User row for free-plan signups
    if (isFreeSignup) {
      provisionedUserId = await provisionFreeUser({
        email: lead.email,
        name: lead.name,
      })
    }

    // Mark lead confirmed
    const { error: updateError } = await (supabaseAdmin
      .from('EmailLead' as any) as any)
      .update({
        isConfirmed: true,
        status: 'confirmed',
        confirmedAt: new Date().toISOString(),
        userId: provisionedUserId,
        updatedAt: new Date().toISOString(),
      })
      .eq('id', lead.id)

    if (updateError) {
      console.error('Failed to confirm lead:', updateError)
      return redirectWithMessage('error', 'Something went wrong. Please try again.')
    }

    // ── Branch on signup type ────────────────────────────────────────────
    if (isFreeSignup) {
      // The User account email (with login + password) was already sent inside
      // provisionFreeUser. Now start the value-only nurture sequence.
      await startLeadSequence(lead.id, 'seq_free_to_paid')
    } else {
      // Legacy magnet signup: send download + start original nurture
      await sendDownloadEmail(lead.email, lead.name, lead.leadMagnet)
      await startLeadSequence(lead.id, 'seq_nurture_main')
    }

    await (supabaseAdmin.from('SentEmailLog' as any) as any).insert({
      id: generateId(),
      leadId: lead.id,
      emailType: 'confirmation_success',
      subject: 'Email Confirmed',
      status: 'sent',
      sentAt: new Date().toISOString(),
    })

    console.log('✅ Lead confirmed:', lead.email, isFreeSignup ? '(free signup)' : '(magnet)')

    if (isFreeSignup) {
      // Drop them on the dashboard. Login credentials are in their inbox.
      const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
      return NextResponse.redirect(
        `${baseUrl}/auth/student-login?email=${encodeURIComponent(lead.email)}&welcome=free`
      )
    }

    return redirectWithMessage('success', 'Email confirmed! Check your inbox for the download link.')
  } catch (error) {
    console.error('❌ Error confirming email:', error)
    return redirectWithMessage('error', 'Something went wrong. Please try again.')
  }
}

/**
 * Create a User row for a /free signup, send welcome email with credentials.
 * Returns the userId. If a user with this email already exists, we keep that
 * record but ensure activePlan is at least 'FREE' (does not downgrade paid users).
 */
async function provisionFreeUser(input: { email: string; name: string | null }): Promise<string | null> {
  try {
    const email = input.email.toLowerCase().trim()
    const name = input.name || 'Student'

    // Existing user? Don't touch their plan if they're already paid.
    const { data: existing } = await (supabaseAdmin.from('User') as any)
      .select('id, activePlan')
      .eq('email', email)
      .maybeSingle()

    if (existing) {
      // Promote nullable activePlan → FREE; never downgrade a paid plan.
      if (!existing.activePlan) {
        await (supabaseAdmin.from('User') as any)
          .update({ activePlan: 'FREE', updatedAt: new Date().toISOString() })
          .eq('id', existing.id)
      }
      return existing.id
    }

    // Create new FREE user with auto password
    const autoPassword = generateAutoPassword()
    const hashedPassword = await hashPassword(autoPassword)
    const serialId = await generateStudentSerialId()
    const userId = generateId()

    const { error } = await (supabaseAdmin.from('User') as any).insert({
      id: userId,
      email,
      name,
      password: hashedPassword,
      role: 'STUDENT',
      serialId,
      activePlan: 'FREE',
      mustChangePassword: true,
      emailVerified: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    if (error) {
      console.error('Failed to create FREE user:', error)
      return null
    }

    // Send welcome email with credentials
    const envUrl = process.env.NEXTAUTH_URL || ''
    const baseUrl =
      envUrl.includes('localhost') || !envUrl ? 'https://section8landlordcourse.online' : envUrl
    const loginUrl = `${baseUrl}/auth/student-login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(autoPassword)}`
    const coursePortalUrl = `${baseUrl}/dashboard`

    try {
      await sendWelcomeEmail({
        email,
        name,
        password: autoPassword,
        loginUrl,
        coursePortalUrl,
      })
    } catch (e) {
      console.error('Welcome email failed for free user:', email, e)
    }

    return userId
  } catch (e) {
    console.error('provisionFreeUser error:', e)
    return null
  }
}

function redirectWithMessage(status: string, message: string) {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const params = new URLSearchParams({ status, message })
  return NextResponse.redirect(`${baseUrl}/funnel/thankyou?${params.toString()}`)
}
