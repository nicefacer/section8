/**
 * Email service for sending course-related emails
 * Using a simple approach - you can integrate with SendGrid, AWS SES, or Resend
 */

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
  
  // TODO: Integrate with your email provider
  // Options: SendGrid, AWS SES, Resend, Postmark, etc.
  
  // For now, log the email (replace with actual email sending)
  console.log('📧 Sending welcome email to:', email)
  console.log('Password:', password)
  
  // Example SendGrid integration (uncomment and configure):
  /*
  const sgMail = require('@sendgrid/mail')
  sgMail.setApiKey(process.env.SENDGRID_API_KEY)
  
  try {
    const response = await sgMail.send({
      to: emailContent.to,
      from: process.env.FROM_EMAIL || 'noreply@section8landlordmastery.com',
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    })
    return { success: true, messageId: response[0].headers['x-message-id'] }
  } catch (error) {
    console.error('Email sending failed:', error)
    return { success: false, error: error.message }
  }
  */
  
  // Example AWS SES integration (uncomment and configure):
  /*
  const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses')
  const sesClient = new SESClient({ region: process.env.AWS_REGION })
  
  try {
    const command = new SendEmailCommand({
      Destination: { ToAddresses: [emailContent.to] },
      Message: {
        Body: {
          Html: { Data: emailContent.html },
          Text: { Data: emailContent.text },
        },
        Subject: { Data: emailContent.subject },
      },
      Source: process.env.FROM_EMAIL || 'noreply@section8landlordmastery.com',
    })
    const response = await sesClient.send(command)
    return { success: true, messageId: response.MessageId }
  } catch (error) {
    console.error('Email sending failed:', error)
    return { success: false, error: error.message }
  }
  */
  
  // Placeholder - returns success for development
  return { success: true, messageId: `dev-${Date.now()}` }
}

/**
 * Send password change reminder email
 */
export async function sendPasswordChangeReminder(email: string, name: string): Promise<EmailResult> {
  console.log('📧 Sending password change reminder to:', email)
  // Implement similar to above
  return { success: true }
}

interface GenericEmailData {
  to: string
  subject: string
  html: string
  text?: string
}

/**
 * Generic email sending function
 */
export async function sendEmail(data: GenericEmailData): Promise<EmailResult> {
  console.log('📧 Sending email to:', data.to, 'Subject:', data.subject)
  
  // In production, integrate with your email provider (SendGrid, AWS SES, Resend, etc.)
  // For now, log and return success for development
  
  return { success: true, messageId: `dev-${Date.now()}` }
}
