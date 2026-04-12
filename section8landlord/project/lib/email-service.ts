/**
 * Email service for sending course-related emails
 * Using Mailtrap for transactional and marketing emails
 * 
 * Mailtrap handles sending while this service handles:
 * - Transactional emails (welcome, receipts, password reset)
 * - Marketing sends (drip campaigns, sequences)
 */

import { canSendEmail, recordEmailSent, getEmailStats } from './email-rate-limit'
import { sendMailtrapEmail } from './mailtrap-client'

// Email sender configuration
const FROM_EMAIL = process.env.FROM_EMAIL || 'non-reply@mail.section8landlordcourse.online'
const FROM_NAME = process.env.FROM_NAME || 'Section 8 Landlord Cashflow Academy'

// Set to true to enable actual email sending (false for development/testing)
const ENABLE_EMAIL_SENDING = process.env.ENABLE_EMAIL_SENDING === 'true'

interface WelcomeEmailData {
  email: string
  name: string
  password: string
  loginUrl: string
  coursePortalUrl: string
}

interface PaymentAccessEmailData {
  email: string
  name?: string
  loginUrl: string
  coursePortalUrl: string
}

interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

/**
 * Send welcome email with login credentials to new student
 */
export async function sendWelcomeEmail(data: WelcomeEmailData): Promise<EmailResult> {
  const { email, name, password, loginUrl, coursePortalUrl } = data
  
  const emailContent = {
    to: email,
    subject: '🎉 Welcome to Section 8 Landlord Cashflow Academy - Your Login Credentials',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
          .credentials-box { background: white; border: 2px solid #667eea; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .credentials-box h3 { color: #667eea; margin-top: 0; }
          .credential-item { margin: 10px 0; padding: 10px; background: #f3f4f6; border-radius: 5px; }
          .credential-label { font-weight: bold; color: #4b5563; }
          .credential-value { font-family: monospace; font-size: 16px; color: #1f2937; }
          .cta-button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
          .warning { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0; }
          .steps { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .steps ol { margin: 0; padding-left: 20px; }
          .steps li { margin: 10px 0; }
          .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏠 Welcome to Section 8 Landlord Cashflow Academy!</h1>
            <p>Your payment has been confirmed. Thank you for your wise investment.</p>
          </div>
          
          <div class="content">
            <p>Hi ${name},</p>
            
            <p>Congratulations on your investment in your future! Your payment has been successfully processed and your account is ready.</p>
            
            <div class="credentials-box">
              <h3>🔐 Your Login Credentials</h3>
              <div class="credential-item">
                <span class="credential-label">Email:</span><br>
                <span class="credential-value">${email}</span>
              </div>
              <div class="credential-item">
                <span class="credential-label">Temporary Password:</span><br>
                <span class="credential-value">${password}</span>
              </div>
            </div>
            
            <div class="warning">
              <strong>⚠️ Important:</strong> For your security, please change your password after your first login.
            </div>
            
            <div class="steps">
              <h3>📋 Getting Started</h3>
              <ol>
                <li><strong>Login</strong> to the course portal using your credentials above</li>
                <li><strong>Change your password</strong> to something secure and memorable</li>
                <li><strong>Complete your profile</strong> to personalize your experience</li>
                <li><strong>Start Module 1</strong> and begin your journey to Section 8 success!</li>
              </ol>
            </div>
            
            <center>
              <a href="${loginUrl}" class="cta-button">🚀 Login to Your Course</a>
            </center>
            
            <p>If you have any questions, our support team is here to help. Just reply to this email or visit our support center.</p>
            
            <p>Welcome to the community!<br>
            <strong>The Section 8 Landlord Cashflow Academy Team</strong></p>
          </div>
          
          <div class="footer">
            <p>© ${new Date().getFullYear()} Section 8 Landlord Cashflow Academy. All rights reserved.</p>
            <p>You're receiving this email because you purchased our course.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Welcome to Section 8 Landlord Cashflow Academy!

Hi ${name},

Your payment has been confirmed. Thank you for your wise investment.

Your account is ready!

YOUR LOGIN CREDENTIALS:
Email: ${email}
Temporary Password: ${password}

IMPORTANT: Please change your password after your first login.

GETTING STARTED:
1. Login to the course portal: ${loginUrl}
2. Change your password
3. Complete your profile
4. Start Module 1!

If you have any questions, just reply to this email.

Welcome to the community!
The Section 8 Landlord Cashflow Academy Team
    `
  }
  
  // Send via Mailtrap
  return await sendEmailViaMailtrap({
    to: emailContent.to,
    subject: emailContent.subject,
    html: emailContent.html,
    text: emailContent.text,
  })
}

/**
 * Send payment confirmation + login access email for existing students.
 */
export async function sendPaymentAccessEmail(data: PaymentAccessEmailData): Promise<EmailResult> {
  const { email, name, loginUrl, coursePortalUrl } = data

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #0f766e 0%, #0ea5e9 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .cta-button { display: inline-block; background: linear-gradient(135deg, #0f766e 0%, #0ea5e9 100%); color: white; padding: 14px 26px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 18px 0; }
        .info { background: #ecfeff; border-left: 4px solid #06b6d4; padding: 14px; border-radius: 0 8px 8px 0; margin: 16px 0; }
        .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Received</h1>
          <p>Your course access is active</p>
        </div>

        <div class="content">
          <p>Hi ${name || 'there'},</p>
          <p>We received your payment and your access is now active.</p>

          <div class="info">
            Use your existing login credentials to access your student dashboard.
          </div>

          <center>
            <a href="${loginUrl}" class="cta-button">Login To Your Course</a>
          </center>

          <p>Already signed in? Open your dashboard directly:</p>
          <p><a href="${coursePortalUrl}">${coursePortalUrl}</a></p>

          <p>If you forgot your password, use the password reset option on the login page.</p>
          <p>See you inside,<br><strong>Section 8 Landlord Cashflow Academy Team</strong></p>
        </div>

        <div class="footer">
          <p>© ${new Date().getFullYear()} Section 8 Landlord Cashflow Academy. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `

  const text = `
Payment Received

Hi ${name || 'there'},

We received your payment and your course access is active.

Login here: ${loginUrl}
Dashboard: ${coursePortalUrl}

If you forgot your password, use the reset option on the login page.

Section 8 Landlord Cashflow Academy Team
  `

  return await sendEmailViaMailtrap({
    to: email,
    subject: 'Payment Received - Your Course Access Is Active',
    html,
    text,
  })
}

/**
 * Send password change reminder email
 */
export async function sendPasswordChangeReminder(email: string, name: string): Promise<EmailResult> {
  console.log('📧 Sending password change reminder to:', email)
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #667eea;">Password Change Reminder</h2>
      <p>Hi ${name || 'there'},</p>
      <p>This is a friendly reminder to change your temporary password for security purposes.</p>
      <p>Please log in and update your password in your profile settings.</p>
      <p>Best regards,<br>The Section 8 Landlord Mastery Team</p>
    </div>
  `
  
  return await sendEmailViaMailtrap({
    to: email,
    subject: '🔐 Reminder: Please Change Your Password - Section 8 Landlord Mastery',
    html,
    text: `Hi ${name || 'there'}, This is a reminder to change your temporary password. Please log in and update your password in your profile settings.`,
  })
}

interface GenericEmailData {
  to: string
  subject: string
  html: string
  text?: string
  emailType?: 'marketing' | 'transactional' | 'sequence'
}

/**
 * Core function to send email via Mailtrap
 */
async function sendEmailViaMailtrap(data: GenericEmailData): Promise<EmailResult> {
  const { to, subject, html, text, emailType = 'transactional' } = data
  
  // Check rate limits before sending
  const rateLimitCheck = canSendEmail(emailType, to)
  if (!rateLimitCheck.allowed) {
    console.log(`⚠️ Rate limit: ${rateLimitCheck.reason}`)
    return { 
      success: false, 
      error: rateLimitCheck.reason || 'Rate limit exceeded'
    }
  }
  
  // Development mode - just log
  if (!ENABLE_EMAIL_SENDING) {
    console.log('📧 [DEV MODE] Would send email to:', to)
    console.log('📧 [DEV MODE] Subject:', subject)
    recordEmailSent(emailType, to) // Still record for testing
    return { success: true, messageId: `dev-${Date.now()}` }
  }
  
  const result = await sendMailtrapEmail({
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]*>/g, ''),
    category: emailType,
  })

  if (result.success) {
    recordEmailSent(emailType, to)
    return { success: true, messageId: result.messageId }
  }

  return {
    success: false,
    error: result.error || 'Failed to send email via Mailtrap',
  }
}

/**
 * Backward-compatible template send wrapper.
 * Mailtrap SMTP does not use provider-side transactional template IDs,
 * so we map data variables to a direct email send.
 */
export async function sendLoopsTemplateEmail(
  to: string,
  transactionalId: string,
  dataVariables: Record<string, string | number>,
  emailType: 'marketing' | 'transactional' | 'sequence' = 'transactional'
): Promise<EmailResult> {
  // Check rate limits
  const rateLimitCheck = canSendEmail(emailType, to)
  if (!rateLimitCheck.allowed) {
    return { success: false, error: rateLimitCheck.reason || 'Rate limit exceeded' }
  }
  
  if (!ENABLE_EMAIL_SENDING) {
    console.log('📧 [DEV MODE] Would send Mailtrap template-wrapper email to:', to, 'Template:', transactionalId)
    recordEmailSent(emailType, to)
    return { success: true, messageId: `dev-template-${Date.now()}` }
  }

  const subject = String(dataVariables.subject || `Template: ${transactionalId}`)
  const html = String(dataVariables.htmlContent || '<p>No HTML content provided.</p>')
  const text = String(dataVariables.textContent || html.replace(/<[^>]*>/g, ''))

  const result = await sendMailtrapEmail({
    to,
    subject,
    html,
    text,
    category: `template-${emailType}`,
  })

  if (result.success) {
    recordEmailSent(emailType, to)
    return { success: true, messageId: result.messageId }
  }

  return { success: false, error: result.error || 'Mailtrap template-wrapper send failed' }
}

/**
 * Backward-compatible no-op for former Loops audience sync.
 * Contact/audience management should be handled in Mailtrap dashboard/workflows.
 */
export async function addToLoopsAudience(
  email: string,
  properties: {
    firstName?: string
    lastName?: string
    userGroup?: string
    source?: string
    [key: string]: string | number | boolean | undefined
  }
): Promise<{ success: boolean; error?: string }> {
  console.log('ℹ️ addToLoopsAudience called after Mailtrap migration. No provider-side contact sync performed for:', email)
  if (properties && Object.keys(properties).length > 0) {
    console.log('ℹ️ Contact properties received:', Object.keys(properties))
  }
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

/**
 * Generic email sending function (public wrapper)
 */
export async function sendEmail(data: GenericEmailData): Promise<EmailResult> {
  console.log('📧 Sending email to:', data.to, 'Subject:', data.subject)
  return await sendEmailViaMailtrap(data)
}

/**
 * Send bulk emails (for announcements, marketing campaigns, etc.)
 * Uses 'marketing' rate limits by default
 */
export async function sendBulkEmail(
  recipients: string[],
  subject: string,
  html: string,
  text?: string,
  emailType: 'marketing' | 'transactional' | 'sequence' = 'marketing'
): Promise<{ sent: number; failed: number; skipped: number; errors: string[] }> {
  const results = { sent: 0, failed: 0, skipped: 0, errors: [] as string[] }
  
  console.log(`📧 Starting bulk email to ${recipients.length} recipients (type: ${emailType})`)
  
  // SES has a limit of 50 recipients per call, send individually for better tracking
  for (const recipient of recipients) {
    // Check rate limit before attempting
    const rateLimitCheck = canSendEmail(emailType, recipient)
    if (!rateLimitCheck.allowed) {
      results.skipped++
      results.errors.push(`${recipient}: ${rateLimitCheck.reason}`)
      continue
    }
    
    // Replace {{email}} placeholder with actual recipient email for unsubscribe links
    const personalizedHtml = html.replace(/\{\{email\}\}/g, encodeURIComponent(recipient))
    const personalizedText = text?.replace(/\{\{email\}\}/g, recipient)
    
    const result = await sendEmailViaMailtrap({ 
      to: recipient, 
      subject, 
      html: personalizedHtml, 
      text: personalizedText,
      emailType 
    })
    
    if (result.success) {
      results.sent++
    } else {
      results.failed++
      results.errors.push(`${recipient}: ${result.error}`)
    }
    
    // Small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  
  console.log(`📧 Bulk email complete: ${results.sent} sent, ${results.failed} failed, ${results.skipped} skipped (rate limited)`)
  return results
}

/**
 * Get current email sending statistics for monitoring
 */
export { getEmailStats, canSendEmail, recordEmailSent } from './email-rate-limit'
