import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * Conversion Status Endpoint
 *
 * Used by the thank-you page to poll for webhook completion. The Whop redirect
 * sometimes lands the user on /funnel/thankyou BEFORE the webhook POST has
 * written the `whopOrderId` to AttributionMap. The client polls this endpoint
 * (up to ~8 seconds) until it sees `converted=true` + a stable Whop order ID,
 * then fires the gtag purchase conversion using that ID as `transaction_id`.
 *
 * This guarantees the client-side gtag and server-side Measurement Protocol
 * both send the SAME transaction_id so Google Ads deduplicates into one
 * conversion per purchase.
 *
 * GET /api/conversion-status
 * Auth: the httpOnly `s8_tid` cookie (no body or query string required).
 *
 * Response:
 *   { converted: boolean, whopOrderId: string | null, conversionValue: number | null, gclid: string | null }
 */

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(_request: NextRequest) {
  const cookieStore = await cookies()
  const tid = cookieStore.get('s8_tid')?.value

  if (!tid) {
    return NextResponse.json(
      { converted: false, whopOrderId: null, conversionValue: null, gclid: null, reason: 'no_tid_cookie' },
      { status: 200 }
    )
  }

  const { data, error } = await (supabaseAdmin.from('AttributionMap') as any)
    .select('tid, gclid, converted, whopOrderId, conversionValue, convertedAt')
    .eq('tid', tid)
    .maybeSingle()

  if (error) {
    console.error('[conversion-status] db error:', error)
    return NextResponse.json(
      { converted: false, whopOrderId: null, conversionValue: null, gclid: null, reason: 'db_error' },
      { status: 200 }
    )
  }

  if (!data) {
    return NextResponse.json(
      { converted: false, whopOrderId: null, conversionValue: null, gclid: null, reason: 'no_row' },
      { status: 200 }
    )
  }

  return NextResponse.json({
    converted: Boolean(data.converted && data.whopOrderId),
    whopOrderId: data.whopOrderId || null,
    conversionValue: data.conversionValue ?? null,
    gclid: data.gclid || null,
    convertedAt: data.convertedAt || null,
  })
}
