import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { startLeadSequence, sendDownloadEmail } from '@/lib/email-sequences'

/**
 * Email Confirmation Endpoint
 * 
 * GET /api/leads/confirm?token=xxx
 * 
 * Confirms a lead's email and triggers the nurture sequence.
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return redirectWithMessage('error', 'Invalid confirmation link')
    }

    // Find lead by token
    const { data: lead, error: findError } = await supabaseAdmin
      .from('EmailLead' as any)
      .select('*')
      .eq('confirmationToken', token)
      .single() as { data: any; error: any }

    if (findError || !lead) {
      console.error('Lead not found for token:', token)
      return redirectWithMessage('error', 'This link has expired or is invalid')
    }

    // Check if already confirmed
    if (lead.isConfirmed) {
      return redirectWithMessage('already_confirmed', 'Your email is already confirmed!')
    }

    // Update lead as confirmed
    const { error: updateError } = await (supabaseAdmin
      .from('EmailLead' as any) as any)
      .update({
        isConfirmed: true,
        status: 'confirmed',
        confirmedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .eq('id', lead.id)

    if (updateError) {
      console.error('Failed to confirm lead:', updateError)
      return redirectWithMessage('error', 'Something went wrong. Please try again.')
    }

    // Send download email immediately
    await sendDownloadEmail(lead.email, lead.name, lead.leadMagnet)

    // Start the nurture sequence
    await startLeadSequence(lead.id, 'seq_nurture_main')

    // Log the confirmation
    await (supabaseAdmin
      .from('SentEmailLog' as any) as any)
      .insert({
        id: generateId(),
        leadId: lead.id,
        emailType: 'confirmation_success',
        subject: 'Email Confirmed',
        status: 'sent',
        sentAt: new Date().toISOString(),
      })

    console.log('✅ Lead confirmed:', lead.email)

    // Redirect to thank you page
    return redirectWithMessage('success', 'Email confirmed! Check your inbox for the download link.')

  } catch (error) {
    console.error('❌ Error confirming email:', error)
    return redirectWithMessage('error', 'Something went wrong. Please try again.')
  }
}

function redirectWithMessage(status: string, message: string) {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const params = new URLSearchParams({ status, message })
  return NextResponse.redirect(`${baseUrl}/funnel/thankyou?${params.toString()}`)
}
