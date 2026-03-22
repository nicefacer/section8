/**
 * Email Sequence Service
 * 
 * Handles automated email sequences using Mailtrap.
 * Includes confirmation emails, download delivery, and nurture sequences.
 */

import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { sendMailtrapEmail } from './mailtrap-client'

// Email configuration
const FROM_EMAIL = process.env.FROM_EMAIL || 'non-reply@mail.section8landlordcourse.online'
const FROM_NAME = process.env.FROM_NAME || 'Section 8 Landlord Mastery'
const SITE_URL = process.env.NEXTAUTH_URL || 'https://section8landlordmastery.com'
const ENABLE_EMAIL_SENDING = process.env.ENABLE_EMAIL_SENDING === 'true'

interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

// =============================================
// Core Email Sending Function (via Mailtrap)
// =============================================

async function sendEmailViaMailtrap(
  to: string,
  subject: string,
  html: string,
  text?: string
): Promise<EmailResult> {
  if (!ENABLE_EMAIL_SENDING) {
    console.log('📧 [DEV MODE] Would send email to:', to)
    console.log('📧 [DEV MODE] Subject:', subject)
    return { success: true, messageId: `dev-${Date.now()}` }
  }

  const result = await sendMailtrapEmail({
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]*>/g, ''),
    category: 'sequence',
  })

  if (result.success) {
    return { success: true, messageId: result.messageId }
  }

  return { success: false, error: result.error }
}

/**
 * Backward-compatible no-op for former Loops contact sync.
 */
export async function addLeadToLoops(
  email: string,
  name: string | null,
  source: string = 'lead_magnet'
): Promise<{ success: boolean; error?: string }> {
  console.log('ℹ️ addLeadToLoops called after Mailtrap migration. No provider-side contact sync performed for:', {
    email,
    name,
    source,
  })
  return { success: true }
}

/**
 * Backward-compatible no-op for former Loops event triggers.
 */
export async function triggerLoopsEvent(
  email: string,
  eventName: string,
  eventProperties?: Record<string, string | number | boolean>
): Promise<{ success: boolean; error?: string }> {
  console.log('ℹ️ triggerLoopsEvent called after Mailtrap migration. Event not forwarded:', {
    email,
    eventName,
    eventProperties,
  })
  return { success: true }
}

// =============================================
// Email Templates
// =============================================

function getEmailWrapper(content: string, unsubscribeUrl?: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
    .container { max-width: 600px; margin: 0 auto; background: white; }
    .header { background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%); padding: 30px; text-align: center; }
    .header h1 { color: #fbbf24; margin: 0; font-size: 24px; }
    .content { padding: 30px; }
    .cta-button { display: inline-block; background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); color: #1e3a5f !important; padding: 15px 35px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 18px; margin: 20px 0; }
    .cta-button:hover { background: #f59e0b; }
    .highlight-box { background: #fef3c7; border-left: 4px solid #fbbf24; padding: 15px 20px; margin: 20px 0; border-radius: 0 8px 8px 0; }
    .footer { background: #1e3a5f; padding: 20px; text-align: center; color: #94a3b8; font-size: 12px; }
    .footer a { color: #fbbf24; }
    ul { padding-left: 20px; }
    li { margin: 8px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🏠 Section 8 Landlord Mastery</h1>
    </div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} Section 8 Landlord Mastery. All rights reserved.</p>
      ${unsubscribeUrl ? `<p><a href="${unsubscribeUrl}">Unsubscribe</a> from these emails</p>` : ''}
      <p>You're receiving this because you signed up for our free checklist.</p>
    </div>
  </div>
</body>
</html>
  `
}

// =============================================
// Confirmation Email
// =============================================

export async function sendConfirmationEmail(
  email: string,
  name: string | null,
  confirmationToken: string
): Promise<EmailResult> {
  const confirmUrl = `${SITE_URL}/api/leads/confirm?token=${confirmationToken}`
  const displayName = name || 'there'

  const content = `
    <h2 style="color: #1e3a5f;">One More Step, ${displayName}! 👋</h2>
    
    <p>You're <strong>seconds away</strong> from getting your <strong>FREE HQS Inspection Checklist</strong> — the same checklist our students use to pass Section 8 inspections on the first try.</p>
    
    <div class="highlight-box">
      <strong>⚠️ Important:</strong> You must confirm your email to receive the download link. This ensures we're sending it to the right person!
    </div>
    
    <center>
      <a href="${confirmUrl}" class="cta-button">✅ YES, SEND ME THE CHECKLIST!</a>
    </center>
    
    <p style="margin-top: 30px;">Here's what you'll get:</p>
    <ul>
      <li>✓ <strong>Complete HQS Inspection Checklist</strong> — Never fail an inspection again</li>
      <li>✓ <strong>30-Day Prep Timeline</strong> — Know exactly what to do and when</li>
      <li>✓ <strong>Common Failure Items</strong> — The 5 things inspectors always catch</li>
      <li>✓ <strong>Room-by-Room Guide</strong> — Nothing gets missed</li>
    </ul>
    
    <p><strong>Why confirm?</strong> We've seen too many people miss out on valuable content because emails go to spam. Confirming helps ensure you get everything we send.</p>
    
    <p style="color: #64748b; font-size: 14px; margin-top: 30px;">
      If you didn't sign up for this, simply ignore this email.<br>
      Button not working? Copy this link: ${confirmUrl}
    </p>
  `

  const result = await sendEmailViaMailtrap(
    email,
    '🔐 Please Confirm Your Email (Your Free Checklist is Waiting!)',
    getEmailWrapper(content)
  )

  // Legacy compatibility hook (no-op after Mailtrap migration)
  await addLeadToLoops(email, name, 'checklist_signup')

  // Log the sent email
  if (result.success) {
    const { data: lead } = await supabaseAdmin
      .from('EmailLead' as any)
      .select('id')
      .eq('email', email)
      .single() as { data: any }

    if (lead) {
      await (supabaseAdmin.from('SentEmailLog' as any) as any).insert({
        id: generateId(),
        leadId: lead.id,
        emailType: 'confirmation_request',
        subject: 'Please Confirm Your Email',
        status: 'sent',
        messageId: result.messageId,
        sentAt: new Date().toISOString(),
      })
    }
  }

  return result
}

// =============================================
// Download Delivery Email
// =============================================

export async function sendDownloadEmail(
  email: string,
  name: string | null,
  leadMagnet: string
): Promise<EmailResult> {
  const displayName = name || 'there'
  
  // Download link - adjust based on your file storage
  const downloadUrl = `${SITE_URL}/api/leads/download?magnet=${leadMagnet}&email=${encodeURIComponent(email)}`
  const salesPageUrl = `${SITE_URL}/funnel/sales`

  const content = `
    <h2 style="color: #1e3a5f;">You're In, ${displayName}! 🎉</h2>
    
    <p>Your email is confirmed. Here's your <strong>FREE HQS Inspection Checklist</strong> as promised:</p>
    
    <center>
      <a href="${downloadUrl}" class="cta-button">📥 DOWNLOAD YOUR CHECKLIST</a>
    </center>
    
    <div class="highlight-box">
      <strong>💡 Pro Tip:</strong> Print this checklist and walk through your property with it in hand. Our most successful students do this 30 days before every inspection.
    </div>
    
    <h3 style="color: #1e3a5f; margin-top: 30px;">What's Next?</h3>
    
    <p>This checklist is just the beginning. Over the next few days, I'm going to share:</p>
    <ul>
      <li>📊 The exact strategy I used to build a 50+ unit Section 8 portfolio</li>
      <li>💰 Why government-backed rent checks are more reliable than traditional tenants</li>
      <li>🏠 Real student case studies (with actual numbers)</li>
      <li>⚡ A special opportunity to accelerate your Section 8 success</li>
    </ul>
    
    <p>Keep an eye on your inbox — the next email drops in 24 hours with the <strong>#1 reason investors fail Section 8 inspections</strong> (and it's NOT what you think).</p>
    
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
    
    <p style="text-align: center;">
      <strong>Ready to dive deeper right now?</strong><br>
      <a href="${salesPageUrl}" style="color: #2563eb;">See how our certification program can help you build real Section 8 wealth →</a>
    </p>
  `

  // Legacy compatibility hook (no-op after Mailtrap migration)
  await triggerLoopsEvent(email, 'checklist_downloaded', { leadMagnet })

  return await sendEmailViaMailtrap(
    email,
    '🎁 Your FREE HQS Inspection Checklist is Ready!',
    getEmailWrapper(content, `${SITE_URL}/api/leads/unsubscribe?email=${encodeURIComponent(email)}`)
  )
}

// =============================================
// Nurture Sequence Emails
// =============================================

export const SEQUENCE_EMAILS = {
  // Email 2: Day 1 - Value Email
  email_2_value: (name: string | null) => ({
    subject: 'The #1 reason investors FAIL Section 8 inspections (avoid this)',
    content: `
      <h2 style="color: #1e3a5f;">Hey ${name || 'there'},</h2>
      
      <p>Did you download your inspection checklist yet? If not, <a href="${SITE_URL}/api/leads/download?magnet=inspection_checklist">grab it here</a> — you'll need it for what I'm about to share.</p>
      
      <p>Today I want to tell you about the <strong>#1 reason investors fail Section 8 inspections</strong>.</p>
      
      <p>It's not broken smoke detectors. It's not peeling paint. It's not even plumbing issues.</p>
      
      <p><strong>It's timing.</strong></p>
      
      <p>Most investors wait until they have a tenant ready, THEN try to pass inspection. Big mistake.</p>
      
      <div class="highlight-box">
        <strong>Here's what happens:</strong>
        <ul style="margin: 10px 0;">
          <li>You find a Section 8 tenant ✓</li>
          <li>They're excited, ready to move in ✓</li>
          <li>Inspector comes... fails the property ✗</li>
          <li>30-45 days to reinspect</li>
          <li>Tenant finds another place</li>
          <li>You start over 😩</li>
        </ul>
      </div>
      
      <p><strong>The fix?</strong> Get your property "inspection ready" BEFORE you even list it.</p>
      
      <p>Use the checklist I sent you. Walk through every item. Fix issues FIRST.</p>
      
      <p>When you do find that perfect tenant, you'll sail through inspection and start collecting rent checks immediately.</p>
      
      <p>Tomorrow, I'll share a real student case study — how Marcus turned $40K into $6,200/month in Section 8 cash flow. The numbers are wild.</p>
      
      <p>Talk soon,<br>
      <strong>The Section 8 Landlord Mastery Team</strong></p>
    `
  }),

  // Email 3: Day 2 - Case Study
  email_3_case_study: (name: string | null) => ({
    subject: 'How Marcus turned $40K into $6,200/month in Section 8 cash flow',
    content: `
      <h2 style="color: #1e3a5f;">Real Numbers, ${name || 'Real Results'}</h2>
      
      <p>Yesterday I promised you a case study. Here it is.</p>
      
      <p><strong>Marcus joined our program 18 months ago.</strong></p>
      
      <p>He was a W-2 employee tired of trading time for money. He had $40K saved and zero real estate experience.</p>
      
      <p>Here's what happened:</p>
      
      <div class="highlight-box">
        <strong>Month 3:</strong> Closed first duplex ($32K all-in) → $1,100/mo cash flow<br>
        <strong>Month 8:</strong> Second property (seller financing) → $1,400/mo added<br>
        <strong>Month 14:</strong> 4-unit building → $2,200/mo added<br>
        <strong>Month 18:</strong> Acquired 2 more duplexes → $1,500/mo added<br><br>
        <strong>Total: 10 units generating $6,200/month</strong>
      </div>
      
      <p>The best part? <strong>He still works his day job.</strong> The properties essentially run themselves because:</p>
      <ul>
        <li>✓ Government deposits rent directly (never chase payments)</li>
        <li>✓ Tenants stay an average of 4+ years (no turnover headaches)</li>
        <li>✓ PHA handles most tenant issues</li>
      </ul>
      
      <p>Marcus isn't special (his words, not mine). He just followed the system.</p>
      
      <p>Tomorrow I'll show you why most real estate investors are leaving $50K+ on the table by ignoring Section 8.</p>
      
      <p>To your success,<br>
      <strong>The Section 8 Landlord Mastery Team</strong></p>
      
      <p style="font-size: 14px; color: #64748b;">P.S. Want to see more student results? <a href="${SITE_URL}/funnel/sales#results">Check them out here</a>.</p>
    `
  }),

  // Email 4: Day 3 - Problem Agitation
  email_4_problem: (name: string | null) => ({
    subject: 'Why most real estate investors are leaving $50K+ on the table',
    content: `
      <h2 style="color: #1e3a5f;">The $50K Blind Spot</h2>
      
      <p>Hey ${name || 'there'},</p>
      
      <p>Quick question: How much rent do you think Section 8 pays for a 3-bedroom in Memphis?</p>
      
      <p>Most people guess $800-900.</p>
      
      <p><strong>The real answer? $1,400-1,600.</strong></p>
      
      <p>And here's what's crazy — you can buy cash-flowing properties there for $60-80K.</p>
      
      <p>Do the math:</p>
      
      <div class="highlight-box">
        <strong>Purchase Price:</strong> $70,000<br>
        <strong>Section 8 Rent:</strong> $1,500/month<br>
        <strong>Annual Rent:</strong> $18,000<br>
        <strong>Rent-to-Price Ratio:</strong> 25%+ 🔥
      </div>
      
      <p>Meanwhile, most investors are fighting over properties in "hot" markets where:</p>
      <ul>
        <li>❌ Purchase prices are 10-20x higher</li>
        <li>❌ Rent-to-price ratios are 4-6%</li>
        <li>❌ Cash flow is negative or break-even</li>
        <li>❌ Vacancies eat profits</li>
      </ul>
      
      <p><strong>The opportunity cost?</strong> Easily $50K+ in missed cash flow over 5 years. Per property.</p>
      
      <p>This is why we're obsessed with Section 8. The numbers just work.</p>
      
      <p>Tomorrow I'll share some stats that might surprise you — including why 800+ investors have gone through our certification program.</p>
      
      <p>Stay tuned,<br>
      <strong>The Section 8 Landlord Mastery Team</strong></p>
    `
  }),

  // Email 5: Day 4 - Social Proof
  email_5_proof: (name: string | null) => ({
    subject: '800+ investors can\'t be wrong (student results inside)',
    content: `
      <h2 style="color: #1e3a5f;">${name ? name + ', ' : ''}Here's What Our Students Say</h2>
      
      <p>I could tell you all day why Section 8 investing works.</p>
      
      <p>But I'd rather let our students speak for themselves:</p>
      
      <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e;">
        <p style="font-style: italic; margin: 0;">"I was skeptical about Section 8 until I went through this program. Closed my first deal 60 days after finishing. Now I have 4 properties cash flowing $3,200/month."</p>
        <p style="margin: 10px 0 0; font-weight: bold;">— Jennifer M., Ohio</p>
      </div>
      
      <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e;">
        <p style="font-style: italic; margin: 0;">"The inspection checklist alone saved me from buying a money pit. The seller was hiding major issues. This program pays for itself in avoided mistakes."</p>
        <p style="margin: 10px 0 0; font-weight: bold;">— David R., Texas</p>
      </div>
      
      <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #22c55e;">
        <p style="font-style: italic; margin: 0;">"Replaced my W-2 income in 2 years. The direct deposit from the government hits my account like clockwork every month. Best decision I ever made."</p>
        <p style="margin: 10px 0 0; font-weight: bold;">— Marcus T., Tennessee</p>
      </div>
      
      <p><strong>800+ students certified. Countless lives changed.</strong></p>
      
      <p>Tomorrow I'm going to share something special with you — a way to potentially join them.</p>
      
      <p>Keep an eye out,<br>
      <strong>The Section 8 Landlord Mastery Team</strong></p>
    `
  }),

  // Email 6: Day 5 - Soft Pitch
  email_6_soft_pitch: (name: string | null) => ({
    subject: 'Ready to get serious about Section 8? (special offer inside)',
    content: `
      <h2 style="color: #1e3a5f;">Let's Talk About Your Next Step</h2>
      
      <p>Hey ${name || 'there'},</p>
      
      <p>Over the past few days, I've shared:</p>
      <ul>
        <li>✓ The #1 reason investors fail inspections (and how to avoid it)</li>
        <li>✓ Marcus's journey from $40K to $6,200/month</li>
        <li>✓ Why Section 8 markets outperform "hot" markets</li>
        <li>✓ Real results from our 800+ certified students</li>
      </ul>
      
      <p>Now I have a question: <strong>Are you ready to take this seriously?</strong></p>
      
      <p>If you're still on the fence, that's okay. Keep using the checklist. Do your research.</p>
      
      <p>But if something clicked... if you're thinking "I need to learn more"... then I have an offer for you.</p>
      
      <div class="highlight-box">
        <h3 style="margin-top: 0; color: #1e3a5f;">Section 8 Landlord Mastery Certification</h3>
        <p>Our complete A-to-Z system for building a cash-flowing Section 8 portfolio.</p>
        <ul>
          <li>12 comprehensive modules</li>
          <li>All the tools (Deal Calculator, Market Spreadsheet, etc.)</li>
          <li>Student community access</li>
          <li>Professional certification</li>
          <li>First Deal or Full Refund Guarantee</li>
        </ul>
        <p><strong>Current Investment: $997</strong> (price increases to $1,779 soon)</p>
      </div>
      
      <center>
        <a href="${SITE_URL}/funnel/sales" class="cta-button">LEARN MORE ABOUT THE PROGRAM →</a>
      </center>
      
      <p>No pressure. But if you're serious about building wealth through Section 8, this is the fastest path I know.</p>
      
      <p>Talk tomorrow,<br>
      <strong>The Section 8 Landlord Mastery Team</strong></p>
    `
  }),

  // Email 7: Day 7 - Urgency
  email_7_urgency: (name: string | null) => ({
    subject: '⏰ Last chance: Price increases at midnight',
    content: `
      <h2 style="color: #dc2626;">Final Notice</h2>
      
      <p>Hey ${name || 'there'},</p>
      
      <p>I'll keep this short.</p>
      
      <p><strong>Tonight at midnight, the price for Section 8 Landlord Mastery increases from $997 to $1,779.</strong></p>
      
      <p>That's an extra $782 out of your pocket if you wait.</p>
      
      <p>Here's what you're getting at the current price:</p>
      <ul>
        <li>✅ Complete 12-module certification course</li>
        <li>✅ All 6 premium toolkits ($500+ value)</li>
        <li>✅ Private student community</li>
        <li>✅ Professional certification</li>
        <li>✅ <strong>First Deal or Full Refund Guarantee</strong></li>
      </ul>
      
      <p>The guarantee makes this a no-brainer: Either you close your first Section 8 deal, or you get every penny back.</p>
      
      <center>
        <a href="${SITE_URL}/funnel/sales" class="cta-button">🔒 LOCK IN $997 PRICE NOW</a>
      </center>
      
      <p>After midnight, this opportunity is gone.</p>
      
      <p>Your call.</p>
      
      <p>To your success,<br>
      <strong>The Section 8 Landlord Mastery Team</strong></p>
      
      <p style="font-size: 14px; color: #64748b;">P.S. Still have questions? <a href="${SITE_URL}/funnel/sales#faq">Check our FAQ</a> or reply to this email. I read every response.</p>
    `
  }),
}

// =============================================
// Sequence Management Functions
// =============================================

/**
 * Start a lead on an email sequence
 */
export async function startLeadSequence(leadId: string, sequenceId: string): Promise<void> {
  try {
    // Check if already in sequence
    const { data: existing } = await supabaseAdmin
      .from('LeadSequenceProgress' as any)
      .select('id')
      .eq('leadId', leadId)
      .eq('sequenceId', sequenceId)
      .single() as { data: any }

    if (existing) {
      console.log('Lead already in sequence:', leadId, sequenceId)
      return
    }

    // Add to sequence
    await (supabaseAdmin.from('LeadSequenceProgress' as any) as any).insert({
      id: generateId(),
      leadId,
      sequenceId,
      currentPosition: 1, // Start at position 1 (download email already sent)
      status: 'active',
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    console.log('✅ Started sequence for lead:', leadId)
  } catch (error) {
    console.error('Failed to start sequence:', error)
  }
}

/**
 * Process pending sequence emails (called by cron)
 */
export async function processSequenceEmails(): Promise<{ processed: number; errors: number }> {
  const results = { processed: 0, errors: 0 }

  try {
    // Get all active sequence progress records
    const { data: progressRecords } = await supabaseAdmin
      .from('LeadSequenceProgress' as any)
      .select(`
        *,
        lead:EmailLead(*),
        sequence:EmailSequence(*)
      `)
      .eq('status', 'active') as { data: any[] | null }

    if (!progressRecords || progressRecords.length === 0) {
      console.log('No active sequences to process')
      return results
    }

    for (const progress of progressRecords) {
      try {
        // Skip if lead is unsubscribed or not confirmed
        if (progress.lead?.unsubscribed || !progress.lead?.isConfirmed) {
          continue
        }

        // Get the next email in sequence
        const { data: nextEmail } = await supabaseAdmin
          .from('SequenceEmail' as any)
          .select('*')
          .eq('sequenceId', progress.sequenceId)
          .eq('position', progress.currentPosition + 1)
          .eq('isActive', true)
          .single() as { data: any }

        if (!nextEmail) {
          // Sequence complete
          await (supabaseAdmin
            .from('LeadSequenceProgress' as any) as any)
            .update({
              status: 'completed',
              completedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            })
            .eq('id', progress.id)
          continue
        }

        // Check if enough time has passed
        const lastUpdate = new Date(progress.updatedAt)
        const hoursElapsed = (Date.now() - lastUpdate.getTime()) / (1000 * 60 * 60)

        if (hoursElapsed < nextEmail.delayHours) {
          continue // Not time yet
        }

        // Get email content from templates
        const emailKey = nextEmail.id as keyof typeof SEQUENCE_EMAILS
        const emailTemplate = SEQUENCE_EMAILS[emailKey]

        if (!emailTemplate) {
          console.error('Email template not found:', nextEmail.id)
          continue
        }

        const emailContent = emailTemplate(progress.lead.name)

        // Send the email
        const result = await sendEmailViaMailtrap(
          progress.lead.email,
          emailContent.subject,
          getEmailWrapper(
            emailContent.content,
            `${SITE_URL}/api/leads/unsubscribe?email=${encodeURIComponent(progress.lead.email)}`
          )
        )

        if (result.success) {
          // Update progress
          await (supabaseAdmin
            .from('LeadSequenceProgress' as any) as any)
            .update({
              currentPosition: progress.currentPosition + 1,
              updatedAt: new Date().toISOString(),
            })
            .eq('id', progress.id)

          // Log sent email
          await (supabaseAdmin.from('SentEmailLog' as any) as any).insert({
            id: generateId(),
            leadId: progress.leadId,
            sequenceEmailId: nextEmail.id,
            emailType: 'sequence',
            subject: emailContent.subject,
            status: 'sent',
            messageId: result.messageId,
            sentAt: new Date().toISOString(),
          })

          results.processed++
          console.log('✅ Sent sequence email to:', progress.lead.email, 'Position:', progress.currentPosition + 1)
        } else {
          results.errors++
        }

      } catch (error) {
        console.error('Error processing sequence for lead:', progress.leadId, error)
        results.errors++
      }
    }

  } catch (error) {
    console.error('Error processing sequences:', error)
  }

  return results
}
