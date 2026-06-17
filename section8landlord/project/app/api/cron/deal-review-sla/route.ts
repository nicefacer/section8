import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-db'
import { sendSlaWarnEmail, sendSlaBreachEmail } from '@/lib/deal-review-emails'
import { logDealReviewEvent } from '@/lib/deal-review'
import type { DealReview } from '@/lib/supabase/types'

/**
 * GET /api/cron/deal-review-sla
 *
 * Run every 30 minutes. For every NEEDS_HUMAN / CLAIMED / IN_REVIEW review:
 *   • If now >= slaDeadline - 12h and slaWarnedAt is null  → send warn + stamp slaWarnedAt
 *   • If now >= slaDeadline           and slaBreachedAt is null → send breach + stamp slaBreachedAt
 *
 * Soft SLA — never auto-credits. Just notifies the admin distribution list.
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET
  const authHeader = request.headers.get('authorization')
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const now = new Date()
  const nowIso = now.toISOString()
  const warnCutoff = new Date(now.getTime() + 12 * 3600 * 1000).toISOString()

  // Pull anything that has an SLA deadline within the relevant window.
  const { data, error } = await (supabaseAdmin.from('DealReview') as any)
    .select('*')
    .in('status', ['NEEDS_HUMAN', 'CLAIMED', 'IN_REVIEW'])
    .not('slaDeadline', 'is', null)
    .lte('slaDeadline', warnCutoff)

  if (error) {
    console.error('SLA cron query failed:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const reviews = (data || []) as DealReview[]
  let warned = 0
  let breached = 0

  for (const r of reviews) {
    if (!r.slaDeadline) continue
    const deadline = new Date(r.slaDeadline).getTime()
    const isBreached = deadline <= now.getTime()
    const isWarn = !isBreached && deadline - now.getTime() <= 12 * 3600 * 1000

    try {
      if (isBreached && !r.slaBreachedAt) {
        await sendSlaBreachEmail(r)
        await (supabaseAdmin.from('DealReview') as any)
          .update({ slaBreachedAt: nowIso, updatedAt: nowIso })
          .eq('id', r.id)
        await logDealReviewEvent({
          dealReviewId: r.id,
          eventType: 'SLA_BREACH_48H',
          metadata: { deadline: r.slaDeadline },
        })
        breached++
      } else if (isWarn && !r.slaWarnedAt) {
        await sendSlaWarnEmail(r)
        await (supabaseAdmin.from('DealReview') as any)
          .update({ slaWarnedAt: nowIso, updatedAt: nowIso })
          .eq('id', r.id)
        await logDealReviewEvent({
          dealReviewId: r.id,
          eventType: 'SLA_WARN_36H',
          metadata: { deadline: r.slaDeadline },
        })
        warned++
      }
    } catch (e) {
      console.error('SLA cron iteration failed for review', r.id, e)
    }
  }

  return NextResponse.json({
    ok: true,
    processed: reviews.length,
    warned,
    breached,
    timestamp: nowIso,
  })
}
