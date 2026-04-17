import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * Secure Payment Link API
 *
 * Returns the Whop checkout URL from environment variable with attribution
 * metadata appended server-side. This keeps the actual payment URL hidden
 * from client-side code AND ensures the tracking token survives Whop's
 * URL param stripping (Whop preserves `metadata[*]` params into the webhook
 * payload, same mechanism already used for `referral_code`).
 *
 * Flow:
 *   1. Client (sales page) POSTs with optional referralCode + visitor/session IDs
 *   2. Server reads the httpOnly `s8_tid` cookie set by middleware
 *   3. Server appends `?metadata[s8_tid]=<tid>&metadata[...]=...` to the Whop URL
 *   4. Whop webhook receives metadata.s8_tid and does a deterministic DB lookup
 *      → fires Google Ads conversion with the correct gclid
 *
 * POST /api/payment-link
 * Body (all optional):
 *   { referralCode?, visitorId?, sessionId?, priceType? }
 */

interface PaymentLinkBody {
  referralCode?: string | null
  visitorId?: string | null
  sessionId?: string | null
  priceType?: string | null
}

async function buildPaymentLink(body: PaymentLinkBody = {}) {
  const basePaymentLink = process.env.PAYMENT_LINK_STANDARD

  if (!basePaymentLink) {
    console.error('PAYMENT_LINK_STANDARD not set in environment')
    return { error: 'Payment link not configured', status: 500 as const }
  }

  // Read the server-set tracking token from the httpOnly cookie
  const cookieStore = await cookies()
  const tid = cookieStore.get('s8_tid')?.value || null

  // Build Whop-compatible metadata params.
  // Whop preserves any `metadata[key]=value` URL params into the webhook body.
  // See: same pattern already in use for `metadata.referral_code`.
  const metadataPairs: Array<[string, string]> = []
  if (tid) metadataPairs.push(['metadata[s8_tid]', tid])
  if (body.visitorId) metadataPairs.push(['metadata[visitor_id]', body.visitorId])
  if (body.sessionId) metadataPairs.push(['metadata[session_id]', body.sessionId])
  if (body.referralCode) metadataPairs.push(['metadata[referral_code]', body.referralCode])
  if (body.priceType) metadataPairs.push(['metadata[price_type]', body.priceType])

  // Preserve any existing query string on the base URL (env-configured).
  const separator = basePaymentLink.includes('?') ? '&' : '?'
  const paymentLink =
    metadataPairs.length > 0
      ? `${basePaymentLink}${separator}${metadataPairs
          .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
          .join('&')}`
      : basePaymentLink

  return { paymentLink, tid, status: 200 as const }
}

/**
 * POST /api/payment-link
 * Preferred: returns an attribution-enriched Whop URL.
 */
export async function POST(request: NextRequest) {
  let body: PaymentLinkBody = {}
  try {
    body = (await request.json()) as PaymentLinkBody
  } catch {
    // Allow empty body
  }

  const result = await buildPaymentLink(body)
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  return NextResponse.json({ paymentLink: result.paymentLink, tid: result.tid })
}

/**
 * GET /api/payment-link  (backwards compatibility)
 * Still reads the s8_tid cookie and appends metadata so existing callers
 * don't miss attribution even if they haven't migrated to POST yet.
 */
export async function GET() {
  const result = await buildPaymentLink({})
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }
  return NextResponse.json({ paymentLink: result.paymentLink })
}

