import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import { getEmailStats, canSendEmail, recordEmailSent, sendEmail } from '@/lib/email-service'

/**
 * Bulk Email API
 * POST /api/admin/leads/bulk-email - Send bulk email to leads
 * GET /api/admin/leads/bulk-email - Get email sending stats
 */

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://section8landlordmastery.com'

/**
 * Send personalized bulk email with template replacement
 */
async function sendPersonalizedBulkEmail(
  recipients: { email: string; name: string | null }[],
  subject: string,
  htmlContent: string,
  textContent: string,
  emailType: 'marketing' | 'transactional' = 'marketing'
): Promise<{ sent: number; failed: number; skipped: number; errors: string[] }> {
  const result = { sent: 0, failed: 0, skipped: 0, errors: [] as string[] }
  
  for (const recipient of recipients) {
    // Check rate limits
    const canSendResult = canSendEmail(emailType, recipient.email)
    if (!canSendResult.allowed) {
      result.skipped++
      result.errors.push(`Rate limit: ${canSendResult.reason}`)
      continue
    }

    try {
      // Personalize content for this recipient
      const personalizedHtml = personalizeContent(htmlContent, recipient)
      const personalizedText = personalizeContent(textContent, recipient)
      const personalizedSubject = personalizeContent(subject, recipient)
      
      // Wrap with email template
      const wrappedHtml = wrapEmailContent(personalizedHtml, recipient.email)

      // Send the email
      await sendEmail({
        to: recipient.email,
        subject: personalizedSubject,
        html: wrappedHtml,
        text: personalizedText,
      })

      // Record successful send
      recordEmailSent(emailType, recipient.email)
      result.sent++
    } catch (error: any) {
      result.failed++
      result.errors.push(`Failed to send to ${recipient.email}: ${error.message}`)
    }
  }

  return result
}

/**
 * Personalize content with recipient data
 */
function personalizeContent(content: string, recipient: { email: string; name: string | null }): string {
  const name = recipient.name || 'Valued Customer'
  const firstName = name.split(' ')[0] || name
  
  return content
    .replace(/\{\{name\}\}/gi, name)
    .replace(/\{\{first_name\}\}/gi, firstName)
    .replace(/\{\{email\}\}/gi, recipient.email)
    .replace(/\{\{date\}\}/gi, new Date().toLocaleDateString())
}

export async function GET(request: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Return current email stats
    const stats = getEmailStats()
    
    return NextResponse.json({
      success: true,
      stats,
    })

  } catch (error) {
    console.error('Get email stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { 
      subject, 
      htmlContent, 
      textContent,
      recipientType = 'subscribers', // subscribers or paid_members
      recipientFilter = 'confirmed', // confirmed, pending, all, selected, all_paid
      selectedEmails = [], // for 'selected' filter
    } = body

    // Validate input
    if (!subject || !htmlContent) {
      return NextResponse.json({ 
        error: 'Subject and content are required' 
      }, { status: 400 })
    }

    // Fetch recipients based on type and filter
    let recipients: { email: string; name: string | null }[] = []

    if (recipientFilter === 'selected' && selectedEmails.length > 0) {
      // For selected emails, we need to get the names
      if (recipientType === 'paid_members') {
        const { data: members } = await supabaseAdmin
          .from('User' as any)
          .select('email, name')
          .in('email', selectedEmails)
        recipients = members || selectedEmails.map((e: string) => ({ email: e, name: null }))
      } else {
        const { data: leads } = await supabaseAdmin
          .from('EmailLead' as any)
          .select('email, name')
          .in('email', selectedEmails)
        recipients = leads || selectedEmails.map((e: string) => ({ email: e, name: null }))
      }
    } else if (recipientType === 'paid_members') {
      // Fetch paid members
      const { data: members, error } = await supabaseAdmin
        .from('User' as any)
        .select('email, name')
        .in('role', ['paid', 'premium', 'student', 'member', 'subscriber'])
      
      if (error) {
        console.error('Error fetching paid members:', error)
        return NextResponse.json({ error: 'Failed to fetch recipients' }, { status: 500 })
      }
      recipients = members || []
    } else {
      // Fetch email leads (subscribers)
      let query = supabaseAdmin
        .from('EmailLead' as any)
        .select('email, name')
        .eq('unsubscribed', false)

      if (recipientFilter === 'confirmed') {
        query = query.eq('isConfirmed', true)
      } else if (recipientFilter === 'pending') {
        query = query.eq('isConfirmed', false)
      }
      // 'all' includes both

      const { data: leads, error } = await query as { data: any[], error: any }

      if (error) {
        console.error('Error fetching recipients:', error)
        return NextResponse.json({ error: 'Failed to fetch recipients' }, { status: 500 })
      }

      recipients = leads || []
    }

    if (recipients.length === 0) {
      return NextResponse.json({ 
        error: 'No recipients found for the selected filter' 
      }, { status: 400 })
    }

    // Wrap content with email template including unsubscribe link
    // Also handle personalization for each recipient
    const wrappedText = textContent || htmlContent.replace(/<[^>]*>/g, '')

    // Send personalized bulk email
    const result = await sendPersonalizedBulkEmail(
      recipients,
      subject,
      htmlContent,
      wrappedText,
      'marketing' // Use marketing rate limits
    )

    // Log the campaign
    console.log(`📧 Bulk email campaign sent by ${session.user?.email}:`, {
      subject,
      recipientType,
      recipientFilter,
      totalRecipients: recipients.length,
      sent: result.sent,
      failed: result.failed,
      skipped: result.skipped,
    })

    return NextResponse.json({
      success: true,
      message: `Email campaign sent successfully`,
      result: {
        totalRecipients: recipients.length,
        sent: result.sent,
        failed: result.failed,
        skipped: result.skipped,
        errors: result.errors.slice(0, 10), // Return first 10 errors only
      },
    })

  } catch (error) {
    console.error('Bulk email error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * Wrap email content with standard template and unsubscribe link
 */
function wrapEmailContent(content: string, email: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .content { background: #ffffff; padding: 30px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; margin-top: 30px; }
        .unsubscribe { color: #999; text-decoration: underline; }
        a { color: #667eea; }
        img { max-width: 100%; height: auto; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} Section 8 Landlord Mastery. All rights reserved.</p>
          <p>
            <a href="${SITE_URL}/api/leads/unsubscribe?email=${encodeURIComponent(email)}" class="unsubscribe">
              Unsubscribe from these emails
            </a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `
}
