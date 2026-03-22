import nodemailer from 'nodemailer'

const ENABLE_EMAIL_SENDING = process.env.ENABLE_EMAIL_SENDING === 'true'
const MAILTRAP_MODE = process.env.MAILTRAP_MODE || 'sandbox'
const MAILTRAP_USE_SANDBOX = process.env.MAILTRAP_USE_SANDBOX === 'true' || MAILTRAP_MODE === 'sandbox'
const MAILTRAP_API_KEY = process.env.MAILTRAP_API_KEY
const MAILTRAP_API_BASE_URL = process.env.MAILTRAP_API_BASE_URL || 'https://send.api.mailtrap.io/api'
const MAILTRAP_USE_API = process.env.MAILTRAP_USE_API !== 'false'
const MAILTRAP_ALLOW_SMTP_FALLBACK = process.env.MAILTRAP_ALLOW_SMTP_FALLBACK === 'true'

const FROM_EMAIL = process.env.FROM_EMAIL || 'non-reply@mail.section8landlordcourse.online'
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

interface MailtrapSendApiResponse {
  success?: boolean
  message_ids?: string[]
  message_id?: string
  errors?: Array<{ message?: string }>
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

function isApiConfigured(): boolean {
  return Boolean(MAILTRAP_API_KEY && MAILTRAP_USE_API && !MAILTRAP_USE_SANDBOX)
}

function getApiMessageId(payload: MailtrapSendApiResponse): string | undefined {
  if (Array.isArray(payload.message_ids) && payload.message_ids.length > 0) {
    return payload.message_ids[0]
  }

  return payload.message_id
}

async function sendViaMailtrapApi(data: MailtrapEmailPayload): Promise<MailtrapEmailResult> {
  const { to, subject, html, text, category } = data

  const response = await fetch(`${MAILTRAP_API_BASE_URL}/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Api-Token': MAILTRAP_API_KEY as string,
    },
    body: JSON.stringify({
      from: {
        email: FROM_EMAIL,
        name: FROM_NAME,
      },
      to: [{ email: to }],
      reply_to: {
        email: REPLY_TO_EMAIL,
      },
      subject,
      text: text || html.replace(/<[^>]*>/g, ''),
      html,
      category,
    }),
  })

  let payload: MailtrapSendApiResponse = {}
  try {
    payload = (await response.json()) as MailtrapSendApiResponse
  } catch {
    payload = {}
  }

  if (!response.ok) {
    const errorMessage =
      payload.error ||
      payload.errors?.[0]?.message ||
      `Mailtrap API error (${response.status})`

    return {
      success: false,
      error: errorMessage,
    }
  }

  return {
    success: true,
    messageId: getApiMessageId(payload) || `mailtrap-api-${Date.now()}`,
  }
}

async function sendViaMailtrapSmtp(data: MailtrapEmailPayload): Promise<MailtrapEmailResult> {
  const { to, subject, html, text, category } = data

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

    console.log(`✅ Email sent via Mailtrap SMTP (${MAILTRAP_MODE}) to:`, to)
    return { success: true, messageId: info.messageId }
  } catch (error: any) {
    console.error('❌ Mailtrap SMTP send failed:', error)
    return { success: false, error: error?.message || 'Failed to send email via Mailtrap SMTP' }
  }
}

export async function sendMailtrapEmail(data: MailtrapEmailPayload): Promise<MailtrapEmailResult> {
  const { to, subject } = data

  if (!ENABLE_EMAIL_SENDING) {
    console.log(`📧 [DEV MODE][Mailtrap:${MAILTRAP_MODE}] Would send to:`, to)
    console.log('📧 [DEV MODE] Subject:', subject)
    return { success: true, messageId: `dev-${Date.now()}` }
  }

  if (isApiConfigured()) {
    const apiResult = await sendViaMailtrapApi(data)
    if (apiResult.success) {
      console.log(`✅ Email sent via Mailtrap API (${MAILTRAP_MODE}) to:`, to)
      return apiResult
    }

    if (!MAILTRAP_ALLOW_SMTP_FALLBACK) {
      return apiResult
    }

    console.warn('⚠️ Mailtrap API send failed, attempting SMTP fallback:', apiResult.error)
  }

  return sendViaMailtrapSmtp(data)
}