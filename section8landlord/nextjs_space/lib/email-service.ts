/**
 * Email service for sending course-related emails
 * Using AWS SES (Simple Email Service)
 */

import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses'
import { canSendEmail, recordEmailSent, getEmailStats } from './email-rate-limit'

// Initialize SES client
const sesClient = new SESClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

// Email sender configuration
const FROM_EMAIL = process.env.FROM_EMAIL || 'non-reply@section8landlordmastery.com'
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
    subject: '🎉 Welcome to Section 8 Landlord Mastery Course - Your Login Credentials',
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
            <h1>🏠 Welcome to Section 8 Landlord Mastery!</h1>
            <p>Your payment has been confirmed</p>
          </div>
          
          <div class="content">
            <p>Hi ${name || 'there'},</p>
            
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
            <strong>The Section 8 Landlord Mastery Team</strong></p>
          </div>
          
          <div class="footer">
            <p>© ${new Date().getFullYear()} Section 8 Landlord Mastery. All rights reserved.</p>
            <p>You're receiving this email because you purchased our course.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Welcome to Section 8 Landlord Mastery!

Hi ${name || 'there'},

Your payment has been confirmed and your account is ready!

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
The Section 8 Landlord Mastery Team
    `
  }
  
  // Send via AWS SES
  return await sendEmailViaSES({
    to: emailContent.to,
    subject: emailContent.subject,
    html: emailContent.html,
    text: emailContent.text,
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
  
  return await sendEmailViaSES({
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
 * Core function to send email via AWS SES
 */
async function sendEmailViaSES(data: GenericEmailData): Promise<EmailResult> {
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
  
  try {
    const command = new SendEmailCommand({
      Destination: {
        ToAddresses: [to],
      },
      Message: {
        Body: {
          Html: { Data: html, Charset: 'UTF-8' },
          Text: { Data: text || html.replace(/<[^>]*>/g, ''), Charset: 'UTF-8' },
        },
        Subject: { Data: subject, Charset: 'UTF-8' },
      },
      Source: `${FROM_NAME} <${FROM_EMAIL}>`,
      ReplyToAddresses: [process.env.REPLY_TO_EMAIL || FROM_EMAIL],
      // Configuration Set for email tracking (bounces, opens, clicks, etc.)
      ConfigurationSetName: process.env.SES_CONFIGURATION_SET || 'section8-tracking',
    })
    
    const response = await sesClient.send(command)
    console.log('✅ Email sent successfully to:', to, 'MessageId:', response.MessageId)
    
    // Record successful send for rate limiting
    recordEmailSent(emailType, to)
    
    return { success: true, messageId: response.MessageId }
    
  } catch (error: any) {
    console.error('❌ Email sending failed:', error)
    return { 
      success: false, 
      error: error.message || 'Failed to send email via AWS SES'
    }
  }
}

/**
 * Generic email sending function (public wrapper)
 */
export async function sendEmail(data: GenericEmailData): Promise<EmailResult> {
  console.log('📧 Sending email to:', data.to, 'Subject:', data.subject)
  return await sendEmailViaSES(data)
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
    
    const result = await sendEmailViaSES({ 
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
    
    // Small delay to respect AWS SES rate limits (avoid hitting 14/second limit)
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  
  console.log(`📧 Bulk email complete: ${results.sent} sent, ${results.failed} failed, ${results.skipped} skipped (rate limited)`)
  return results
}

/**
 * Get current email sending statistics for monitoring
 */
export { getEmailStats, canSendEmail, recordEmailSent } from './email-rate-limit'
