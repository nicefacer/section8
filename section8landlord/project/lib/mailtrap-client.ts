import nodemailer from 'nodemailer'

const ENABLE_EMAIL_SENDING = process.env.ENABLE_EMAIL_SENDING === 'true'
const MAILTRAP_MODE = process.env.MAILTRAP_MODE || 'sandbox'

const FROM_EMAIL = process.env.FROM_EMAIL || 'hello@section8landlordmastery.com'
const FROM_NAME = process.env.FROM_NAME || 'Section 8 Landlord Mastery'
const REPLY_TO_EMAIL = process.env.REPLY_TO_EMAIL || FROM_EMAIL

const MAILTRAP_SMTP_HOST = process.env.MAILTRAP_SMTP_HOST
const MAILTRAP_SMTP_PORT = Number(process.env.MAILTRAP_SMTP_PORT || 587)
const MAILTRAP_SMTP_USER = process.env.MAILTRAP_SMTP_USER
const MAILTRAP_SMTP_PASS = process.env.MAILTRAP_SMTP_PASS

interface MailtrapEmailPayload {
  to: string
  subject: string
  html: string
  text?: string
  category?: string
}

interface MailtrapEmailResult {
  success: boolean
  messageId?: string
  error?: string
}

function createTransporter() {
  if (!MAILTRAP_SMTP_HOST || !MAILTRAP_SMTP_USER || !MAILTRAP_SMTP_PASS) {
    return null
  }

  return nodemailer.createTransport({
    host: MAILTRAP_SMTP_HOST,
    port: MAILTRAP_SMTP_PORT,
    secure: MAILTRAP_SMTP_PORT === 465,
    auth: {
      user: MAILTRAP_SMTP_USER,
      pass: MAILTRAP_SMTP_PASS,
    },
  })
}

export async function sendMailtrapEmail(data: MailtrapEmailPayload): Promise<MailtrapEmailResult> {
  const { to, subject, html, text, category } = data

  if (!ENABLE_EMAIL_SENDING) {
    console.log(`📧 [DEV MODE][Mailtrap:${MAILTRAP_MODE}] Would send to:`, to)
    console.log('📧 [DEV MODE] Subject:', subject)
    return { success: true, messageId: `dev-${Date.now()}` }
  }

  const transporter = createTransporter()

  if (!transporter) {
    return {
      success: false,
      error: 'Mailtrap SMTP is not configured. Set MAILTRAP_SMTP_HOST, MAILTRAP_SMTP_PORT, MAILTRAP_SMTP_USER, MAILTRAP_SMTP_PASS.',
    }
  }

  try {
    const info = await transporter.sendMail({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      replyTo: REPLY_TO_EMAIL,
      subject,
      html,
      text,
      headers: category ? { 'X-Email-Category': category } : undefined,
    })

    console.log(`✅ Email sent via Mailtrap (${MAILTRAP_MODE}) to:`, to)
    return { success: true, messageId: info.messageId }
  } catch (error: any) {
    console.error('❌ Mailtrap send failed:', error)
    return { success: false, error: error?.message || 'Failed to send email via Mailtrap' }
  }
}