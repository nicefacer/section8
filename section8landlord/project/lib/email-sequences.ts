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

  // ──────────────────────────────────────────────────────────────
  // V2 Sprint 2: Tier-aware nurture / onboarding / lifecycle emails
  // No discount language anywhere — value-only. (Per business decision.)
  // ──────────────────────────────────────────────────────────────

  // ── seq_free_to_paid (5 emails) ─────────────────────────────────
  free_d0_welcome: (name: string | null) => ({
    subject: 'Welcome to Section 8 Landlord Mastery — Module 1 access inside',
    content: `
      <h2 style="color: #1e3a5f;">You're in, ${name || 'there'} 🎉</h2>
      <p>Your free account is active. Here's what's unlocked right now:</p>
      <ul>
        <li>✅ <strong>Module 1: Section 8 Foundations</strong> — same lesson our paid students start with</li>
        <li>✅ <strong>Deal Calculator preview</strong> — run real numbers on real properties</li>
        <li>✅ Your own student dashboard</li>
      </ul>
      <p>Login credentials are in your inbox (the email titled "Welcome to Section 8 Landlord Cashflow Academy").</p>
      <center><a href="${SITE_URL}/auth/student-login" class="cta-button">Open My Dashboard →</a></center>
      <p>Over the next two weeks, I'll send you four short emails covering exactly what you'd build with each paid plan and why our active students chose the one they did. No discounts, no fake urgency — just the math.</p>
      <p>— Section 8 Landlord Mastery</p>
    `,
  }),

  free_d2_what_next: (name: string | null) => ({
    subject: 'What "Module 2" actually unlocks (and why we stop you at Module 1)',
    content: `
      <h2 style="color: #1e3a5f;">Why Module 1 ends where it does</h2>
      <p>Hey ${name || 'there'},</p>
      <p>Module 1 covers the <strong>foundations</strong>: voucher math, PHA basics, and how Section 8 actually pays. That's enough to know whether this strategy fits you.</p>
      <p>Module 2 is where the system kicks in. You learn:</p>
      <ul>
        <li>How to pick markets where Section 8 pays <em>above</em> market rent</li>
        <li>The 6-criteria filter our students use to shortlist deals</li>
        <li>How to read a HUD payment standard table</li>
      </ul>
      <p>That's why Standard ($1,997 lifetime) starts paying for itself with the first property most students close. It's not a discount pitch — it's a "the system has to be complete to work" pitch.</p>
      <center><a href="${SITE_URL}/funnel/pricing" class="cta-button">See Plan Comparison</a></center>
      <p>Tomorrow: a real Standard student's first deal. Real numbers, real PHA, real ZIP.</p>
    `,
  }),

  free_d5_case: (name: string | null) => ({
    subject: 'How a Standard-plan student found a $650/mo cash-flow deal in 30 days',
    content: `
      <h2 style="color: #1e3a5f;">From Module 1 to first deal: 30 days</h2>
      <p>Hey ${name || 'there'},</p>
      <p>Nathan joined on Standard at $1,997. Within 30 days:</p>
      <ul>
        <li>Used Module 4 (Market Selection) to narrow down to 2 ZIPs in Memphis</li>
        <li>Pulled FMR + payment standard data with our spreadsheet</li>
        <li>Ran 12 properties through the Deal Calculator</li>
        <li>Closed on a 3-bed at $74,000 with $650/mo positive cash flow at HUD rent</li>
      </ul>
      <p>That deal pays the Standard tuition back in <strong>3 months</strong>.</p>
      <p>The point isn't speed. The point is the system: market → property → numbers → close. Module 1 alone won't get you there. Modules 2–12 will.</p>
      <center><a href="${SITE_URL}/funnel/pricing" class="cta-button">Pick Your Plan</a></center>
    `,
  }),

  free_d9_compare: (name: string | null) => ({
    subject: 'Standard vs Pro vs Elite — which one matches your portfolio goals?',
    content: `
      <h2 style="color: #1e3a5f;">Quick decision framework</h2>
      <p>${name ? name + ',' : 'Hey,'}</p>
      <p>Three plans, three investor profiles:</p>
      <ul>
        <li><strong>Standard ($1,997 once)</strong> — You'll buy 1–3 properties total. You want the system, the calculator, the templates. You don't need ongoing reviews.</li>
        <li><strong>Pro ($97/mo)</strong> — You're scaling. 1+ properties per quarter. You want our review team behind every deal, the community, and the browser extension that flags Section 8 deals on Zillow / Hemlane in real time.</li>
        <li><strong>Elite ($997/yr)</strong> — Same as Pro, prepaid annually, with priority deal review queue and an annual portfolio strategy session.</li>
      </ul>
      <p>If Pro pays for itself with one missed-bad-deal review, it's the right call. If you'll close 1–2 deals total, Standard is.</p>
      <center><a href="${SITE_URL}/funnel/pricing" class="cta-button">Compare All Plans</a></center>
    `,
  }),

  free_d14_decide: (name: string | null) => ({
    subject: 'Last email in this sequence — pick the plan that matches your goals',
    content: `
      <h2 style="color: #1e3a5f;">Decision time</h2>
      <p>Hey ${name || 'there'},</p>
      <p>You've had Module 1 for two weeks. You've seen the system, run the calculator, and read the math.</p>
      <p>If something clicked — pick the plan that matches how actively you're investing this year and lock it in. If it didn't click, no problem. Keep the free account. Module 1 is yours.</p>
      <p>Either way — thank you for being here.</p>
      <center><a href="${SITE_URL}/funnel/pricing" class="cta-button">Choose Your Plan</a></center>
      <p>— Section 8 Landlord Mastery</p>
    `,
  }),

  // ── seq_standard_onboarding (5 emails) ───────────────────────────
  std_d0_welcome: (name: string | null) => ({
    subject: "You're in — your Standard plan login + 90-day game plan",
    content: `
      <h2 style="color: #1e3a5f;">Welcome to Standard, ${name || 'investor'} 🚀</h2>
      <p>Full curriculum is unlocked. All tools are unlocked. Login credentials are in your inbox.</p>
      <p>Suggested 90-day game plan:</p>
      <ul>
        <li><strong>Week 1:</strong> Modules 1–3</li>
        <li><strong>Week 2–3:</strong> Modules 4–6 + run 5 deals through the calculator</li>
        <li><strong>Week 4:</strong> Submit your first property to your portfolio for credentialing</li>
        <li><strong>Week 5–8:</strong> Modules 7–10 + start contacting your local PHA</li>
        <li><strong>Week 9–12:</strong> Make offers</li>
      </ul>
      <center><a href="${SITE_URL}/dashboard" class="cta-button">Open My Dashboard</a></center>
    `,
  }),

  std_d7_first_step: (name: string | null) => ({
    subject: 'Week 1 check-in: complete Module 2 + run your first deal',
    content: `
      <p>Hey ${name || 'there'},</p>
      <p>Quick check: have you finished Module 2 and run a property through the Deal Calculator yet?</p>
      <p>If not, this is the moment. Module 2 reframes how Section 8 numbers work. Without it, the calculator is just a spreadsheet.</p>
      <center><a href="${SITE_URL}/course" class="cta-button">Continue Module 2</a></center>
    `,
  }),

  std_d30_progress: (name: string | null) => ({
    subject: '30-day check-in: are you on track for your first deal?',
    content: `
      <p>${name ? name + ',' : 'Hey,'}</p>
      <p>30 days into your Standard plan. The students who close their first deal in 90 days have these in common at this point:</p>
      <ul>
        <li>Modules 1–6 complete</li>
        <li>Picked a target market and ZIP</li>
        <li>Run 10+ properties through the calculator</li>
        <li>Have at least one PHA contact</li>
      </ul>
      <p>If you're behind, no judgement — but reply and tell me what's blocking you. I read these.</p>
    `,
  }),

  std_d60_pro_pitch: (name: string | null) => ({
    subject: 'Why Standard students upgrade to Pro by month 2',
    content: `
      <h2 style="color: #1e3a5f;">When Pro starts to pay for itself</h2>
      <p>${name ? name + ',' : 'Hey,'}</p>
      <p>You bought Standard because you wanted the system. Most students who upgrade to Pro do so for one reason:</p>
      <p><strong>They want a second pair of expert eyes on the deal before they sign.</strong></p>
      <p>Pro adds 3 deal reviews per month with 48-hour SLA. One catch on one bad deal pays for the year of Pro.</p>
      <p>Plus: monthly market updates (HUD changes, voucher waitlist deltas), the community for deal partnerships, and the browser extension for real-time Section 8 scoring.</p>
      <center><a href="${SITE_URL}/funnel/pricing" class="cta-button">See Pro Plan</a></center>
    `,
  }),

  std_d90_review: (name: string | null) => ({
    subject: '90 days in — would Pro have changed your last deal?',
    content: `
      <p>Hey ${name || 'there'},</p>
      <p>90-day mark. Two questions to ask yourself honestly:</p>
      <ol>
        <li>Did you submit any deal where you wished a Section 8 expert had reviewed it first?</li>
        <li>Have you been searching listings on Zillow / Redfin / Hemlane and wishing you had instant Section 8 scoring?</li>
      </ol>
      <p>If yes to either, Pro exists for that exact reason.</p>
      <center><a href="${SITE_URL}/funnel/pricing" class="cta-button">Activate Pro</a></center>
    `,
  }),

  // ── seq_pro_onboarding (5 emails) ────────────────────────────────
  pro_d0_welcome: (name: string | null) => ({
    subject: "Welcome to Pro — here's what to do in your first 24 hours",
    content: `
      <h2 style="color: #1e3a5f;">Welcome, ${name || 'investor'} — let's get the most out of Pro</h2>
      <p>In the next 24 hours, do these three things:</p>
      <ol>
        <li><strong>Open your dashboard</strong> — see your deal review counter (3 / month) and the community link</li>
        <li><strong>Submit your first deal review</strong> — even a "looking at this listing, what do you think?" counts</li>
        <li><strong>Join the community</strong> — introduce yourself in the welcome thread</li>
      </ol>
      <center><a href="${SITE_URL}/dashboard" class="cta-button">Open Pro Dashboard</a></center>
    `,
  }),

  pro_d3_review_demo: (name: string | null) => ({
    subject: 'How to submit your first deal review (and what associates look for)',
    content: `
      <h2 style="color: #1e3a5f;">The 4 things every deal review covers</h2>
      <p>Hey ${name || 'there'},</p>
      <p>When you submit a property for review, our associate scores it on 4 axes:</p>
      <ul>
        <li><strong>Location (30%)</strong> — PHA voucher demand vs. waitlist length</li>
        <li><strong>Cash flow (40%)</strong> — rent minus PITI minus operating expenses</li>
        <li><strong>Property condition (20%)</strong> — 47-point HUD inspection checklist</li>
        <li><strong>Voucher waitlist (10%)</strong> — months of average wait</li>
      </ul>
      <p>You'll get a score 0-100 with reasoning. Score &gt; 75 = pursue. Score &lt; 50 = reject. 50-75 = needs human judgement (that's the most valuable category).</p>
      <center><a href="${SITE_URL}/deal-review" class="cta-button">Submit a Deal</a></center>
    `,
  }),

  pro_d7_community: (name: string | null) => ({
    subject: 'Inside the Pro community: 5 conversations happening right now',
    content: `
      <p>${name ? name + ',' : 'Hey,'}</p>
      <p>Sample of threads happening in the community this week:</p>
      <ul>
        <li>"Memphis PHA changed payment standards mid-cycle — anyone seeing this?"</li>
        <li>"Inspection failed for outlet covers. What's the fastest fix?"</li>
        <li>"Looking for a partner on a 4-unit in Birmingham — who's interested?"</li>
        <li>"Tenant requested transfer. Worth it to keep them?"</li>
        <li>"Detroit FMR jumped 8% — does the deal I shared still pencil?"</li>
      </ul>
      <p>This is what you're paying for. Not the videos — the room.</p>
      <center><a href="${SITE_URL}/dashboard" class="cta-button">Open Community</a></center>
    `,
  }),

  pro_d14_extension: (name: string | null) => ({
    subject: 'Activate your browser extension (Hemlane + Zillow + Redfin)',
    content: `
      <p>Hey ${name || 'there'},</p>
      <p>Your Pro plan includes our Section 8 browser extension. It overlays a sidebar on every Zillow, Redfin, Realtor.com, and Hemlane listing showing:</p>
      <ul>
        <li>Section 8 score (0-100)</li>
        <li>FMR vs list price</li>
        <li>Local PHA payment standard range</li>
        <li>Voucher waitlist length</li>
        <li>One-click "Submit to Deal Review Associate"</li>
      </ul>
      <p><em>Coming soon</em> — when it ships you'll get an activation email with your one-time magic link.</p>
    `,
  }),

  pro_d30_first_deal: (name: string | null) => ({
    subject: '30-day check-in: have you submitted your first 3 deals?',
    content: `
      <p>${name ? name + ',' : 'Hey,'}</p>
      <p>You're 30 days into Pro. The most successful Pro members hit one number by day 30: <strong>3 deal review submissions</strong>.</p>
      <p>Even if none of them are buy candidates. The exercise of submitting trains your eye and uses the feature you're paying for.</p>
      <p>If you haven't yet, this is your nudge.</p>
      <center><a href="${SITE_URL}/deal-review" class="cta-button">Submit a Deal Review</a></center>
    `,
  }),

  // ── seq_renewal_reminder (Elite annual; 30/14/3 days) ────────────
  elite_renew_d_minus_30: (name: string | null) => ({
    subject: 'Your Elite Annual renews in 30 days — here\'s what changed this year',
    content: `
      <h2 style="color: #1e3a5f;">Your year of Elite — by the numbers</h2>
      <p>${name ? name + ',' : 'Hey,'}</p>
      <p>Your Elite annual renews in 30 days. Quick recap of what shipped this year for Elite members:</p>
      <ul>
        <li>Browser extension launched (Hemlane + Zillow + Redfin + Realtor.com)</li>
        <li>LIHTC + Workforce Housing modules added</li>
        <li>Monthly market update cadence locked in</li>
        <li>New compliance audit-trail features (coming soon)</li>
      </ul>
      <p>No action needed — your card on file will be charged automatically. The locked-in price stays locked.</p>
    `,
  }),

  elite_renew_d_minus_14: (name: string | null) => ({
    subject: 'Elite renewal in 14 days — locked-in price reminder',
    content: `
      <p>${name ? name + ',' : 'Hey,'}</p>
      <p>Friendly heads-up: your Elite Annual renews in 14 days. You're locked in at $997/yr forever as long as you stay subscribed.</p>
      <p>If anything's changed about how you want to invest this year, reply to this email and let me know. We can talk it through.</p>
    `,
  }),

  elite_renew_d_minus_3: (name: string | null) => ({
    subject: 'Elite renews in 3 days — anything you want to flag with us first?',
    content: `
      <p>Hey ${name || 'there'},</p>
      <p>3-day reminder before your Elite Annual renewal. If your card on file changed or you have any questions, this is the window.</p>
      <p>Otherwise we'll see you for another year of priority deal reviews and locked-in pricing.</p>
    `,
  }),

  // ── seq_dunning (3 emails over 7 days) ───────────────────────────
  dun_d1_retry: (name: string | null) => ({
    subject: "Heads up — your last payment didn't go through",
    content: `
      <p>Hey ${name || 'there'},</p>
      <p>Whop tried to renew your Pro / Elite subscription and the charge didn't go through. Usually this means:</p>
      <ul>
        <li>Card expired</li>
        <li>Bank flagged the charge</li>
        <li>Insufficient funds</li>
      </ul>
      <p>Whop will retry automatically over the next few days. If you'd rather update the card now and skip the retry cycle:</p>
      <center><a href="https://whop.com/account/billing" class="cta-button">Update Payment Method</a></center>
    `,
  }),

  dun_d3_retry: (name: string | null) => ({
    subject: 'Update your card to keep your Pro features active',
    content: `
      <p>Hey ${name || 'there'},</p>
      <p>Day 3 of payment retries. Your Pro features (deal reviews, community, extension, monthly market updates) are still active for now, but they pause if the renewal can't go through by day 7.</p>
      <center><a href="https://whop.com/account/billing" class="cta-button">Fix Payment Method</a></center>
    `,
  }),

  dun_d7_final: (name: string | null) => ({
    subject: 'Final notice: your Pro access pauses today unless you update your card',
    content: `
      <p>Hey ${name || 'there'},</p>
      <p>Day 7. Your subscription is being marked PAST_DUE and Pro features will pause within 24 hours unless the renewal goes through.</p>
      <p>The fastest fix is to update your card directly in Whop — your account, history, deal reviews, and community standing all stay intact. You can pick up exactly where you left off.</p>
      <center><a href="https://whop.com/account/billing" class="cta-button">Update Payment Now</a></center>
    `,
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
 * V2: Start a tier-aware sequence for a logged-in User.
 *
 * Ensures an EmailLead row exists for the user (so the existing cron processor
 * can handle it), tagged with their target plan. Idempotent — if the user is
 * already in this sequence we no-op.
 */
export async function startUserSequence(opts: {
  userId: string
  email: string
  name: string | null
  targetPlan: 'FREE' | 'STANDARD' | 'STANDARD_3X' | 'PRO' | 'ELITE'
  sequenceId:
    | 'seq_free_to_paid'
    | 'seq_standard_onboarding'
    | 'seq_pro_onboarding'
    | 'seq_pro_monthly_update'
    | 'seq_renewal_reminder'
    | 'seq_dunning'
}): Promise<void> {
  try {
    const email = opts.email.toLowerCase().trim()

    // Find or create EmailLead row for this user
    const { data: existingLead } = await (supabaseAdmin.from('EmailLead' as any) as any)
      .select('id, isConfirmed, unsubscribed')
      .eq('email', email)
      .maybeSingle()

    let leadId: string
    if (existingLead) {
      leadId = existingLead.id
      // Make sure the lead is marked confirmed (paying users implicitly opted in)
      await (supabaseAdmin.from('EmailLead' as any) as any)
        .update({
          isConfirmed: true,
          status: 'confirmed',
          targetPlan: opts.targetPlan,
          userId: opts.userId,
          unsubscribed: false,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', leadId)
    } else {
      leadId = generateId()
      await (supabaseAdmin.from('EmailLead' as any) as any).insert({
        id: leadId,
        email,
        name: opts.name,
        source: 'whop_purchase',
        leadMagnet: opts.sequenceId,
        targetPlan: opts.targetPlan,
        userId: opts.userId,
        status: 'confirmed',
        isConfirmed: true,
        confirmedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    }

    await startLeadSequence(leadId, opts.sequenceId)
  } catch (error) {
    console.error('Failed to startUserSequence:', error)
  }
}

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
