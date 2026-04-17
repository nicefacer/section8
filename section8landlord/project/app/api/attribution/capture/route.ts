import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

/**
 * Attribution Capture Endpoint
 *
 * Receives the tracking token (tid) and Google Ads / UTM click metadata
 * from the middleware and upserts an AttributionMap row.
 *
 * Design:
 * - Primary key: `tid` (server-generated UUID in httpOnly cookie).
 * - One row per tid. Subsequent visits with new tracking params UPDATE the row
 *   (last-touch attribution at the tid level), but only when meaningful
 *   gclid/utm values are present — we never overwrite good data with nulls.
 *
 * POST /api/attribution/capture
 */

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

interface CaptureRequest {
  tid: string
  gclid?: string | null
  gbraid?: string | null
  wbraid?: string | null
  utmSource?: string | null
  utmMedium?: string | null
  utmCampaign?: string | null
  utmContent?: string | null
  utmTerm?: string | null
  ipAddress?: string
  userAgent?: string
  referrer?: string | null
  pathname?: string
  isNewTid?: boolean
}

export async function POST(request: NextRequest) {
  try {
    const body: CaptureRequest = await request.json()

    if (!body.tid) {
      return NextResponse.json({ error: 'tid required' }, { status: 400 })
    }

    const nowIso = new Date().toISOString()

    // Check if a row already exists for this tid
    const { data: existing } = await (supabaseAdmin.from('AttributionMap') as any)
      .select('id, gclid, utmSource, landingPageVisit')
      .eq('tid', body.tid)
      .maybeSingle()

    if (!existing) {
      // Insert new attribution record
      const { error: insertError } = await (supabaseAdmin.from('AttributionMap') as any).insert({
        id: generateId(),
        tid: body.tid,
        // Keep visitorId populated for backwards compatibility with existing queries.
        // It mirrors tid until we fully migrate all consumers.
        visitorId: body.tid,
        gclid: body.gclid || null,
        gbraid: body.gbraid || null,
        wbraid: body.wbraid || null,
        utmSource: body.utmSource || null,
        utmMedium: body.utmMedium || null,
        utmCampaign: body.utmCampaign || null,
        utmContent: body.utmContent || null,
        utmTerm: body.utmTerm || null,
        ipAddress: body.ipAddress || 'unknown',
        userAgent: body.userAgent || 'unknown',
        landingPageVisit: nowIso,
        salesPageVisit: body.pathname?.includes('/sales') ? nowIso : null,
        converted: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      })

      if (insertError) {
        console.error('[attribution/capture] insert error:', insertError)
        return NextResponse.json(
          { success: false, error: 'db_insert_failed' },
          { status: 200 } // never fail the client — attribution is best-effort
        )
      }

      console.log('✅ [attribution] new tid recorded:', {
        tid: body.tid,
        gclid: body.gclid,
        utmSource: body.utmSource,
      })

      return NextResponse.json({ success: true, created: true, tid: body.tid })
    }

    // Row exists — only update fields that have a meaningful new value
    // (don't overwrite captured gclid with null on a later pageview without params)
    const updates: Record<string, any> = { updatedAt: nowIso }

    if (body.gclid && !existing.gclid) updates.gclid = body.gclid
    if (body.gbraid) updates.gbraid = body.gbraid
    if (body.wbraid) updates.wbraid = body.wbraid
    if (body.utmSource && !existing.utmSource) updates.utmSource = body.utmSource
    if (body.utmMedium) updates.utmMedium = body.utmMedium
    if (body.utmCampaign) updates.utmCampaign = body.utmCampaign
    if (body.utmContent) updates.utmContent = body.utmContent
    if (body.utmTerm) updates.utmTerm = body.utmTerm
    if (body.pathname?.includes('/sales')) updates.salesPageVisit = nowIso

    if (Object.keys(updates).length > 1) {
      // more than just updatedAt
      const { error: updateError } = await (supabaseAdmin.from('AttributionMap') as any)
        .update(updates)
        .eq('tid', body.tid)

      if (updateError) {
        console.error('[attribution/capture] update error:', updateError)
      }
    }

    return NextResponse.json({ success: true, created: false, tid: body.tid })
  } catch (error) {
    console.error('[attribution/capture] unexpected error:', error)
    // Never fail the client — the webhook has fallback attribution strategies.
    return NextResponse.json({ success: false, error: 'server_error' }, { status: 200 })
  }
}

/**
 * GET /api/attribution/capture?tid=...
 * Diagnostic lookup (non-sensitive) so operators can verify attribution.
 */
export async function GET(request: NextRequest) {
  const tid = request.nextUrl.searchParams.get('tid')
  if (!tid) {
    return NextResponse.json({ error: 'tid required' }, { status: 400 })
  }

  const { data } = await (supabaseAdmin.from('AttributionMap') as any)
    .select('tid, gclid, utmSource, utmCampaign, converted, whopOrderId, conversionValue, landingPageVisit, convertedAt')
    .eq('tid', tid)
    .maybeSingle()

  if (!data) return NextResponse.json({ found: false }, { status: 404 })
  return NextResponse.json({ found: true, data })
}
