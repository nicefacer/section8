import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { canSubmitDealReview } from '@/lib/plan-access'
import { logDealReviewEvent } from '@/lib/deal-review'
import type { DealReview } from '@/lib/supabase/types'

/**
 * Deal Review collection endpoint.
 *
 *   GET  /api/deal-review        — list the caller's submissions (newest first)
 *   POST /api/deal-review        — create a DRAFT submission
 *
 * Plan gating: PRO/ELITE only. Standard/Free will get 403 + upgrade hint.
 * Quota: 3 / month for PRO/ELITE. DRAFTs do not consume quota — only
 * submissions that route to AUTO_APPROVED, AUTO_REJECTED, or NEEDS_HUMAN.
 */

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as any).id

  const { data, error } = await (supabaseAdmin.from('DealReview') as any)
    .select(`
      id, status, propertyAddress, city, state, zipCode,
      askingPrice, autoScore, decision, decisionSubmittedAt,
      slaDeadline, billedQuotaPeriod, quotaConsumed,
      revisionParentId, revisionDeadline, createdAt, updatedAt
    `)
    .eq('userId', userId)
    .order('createdAt', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const quota = await canSubmitDealReview()

  return NextResponse.json({
    reviews: data || [],
    quota: {
      allowed: quota.allowed,
      used: quota.used,
      limit: quota.limit,
      reason: quota.reason ?? null,
    },
  })
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as any).id

  // Plan + quota gate
  const quota = await canSubmitDealReview()
  if (!quota.allowed) {
    return NextResponse.json(
      {
        error:
          quota.reason === 'plan_does_not_include_deal_reviews'
            ? 'Deal Reviews are a Pro/Elite feature. Upgrade your plan to submit.'
            : quota.reason === 'monthly_quota_exceeded'
              ? `You've used ${quota.used} of ${quota.limit} reviews this month. Quota resets next month.`
              : 'Cannot submit at this time.',
        reason: quota.reason ?? null,
      },
      { status: 403 }
    )
  }

  const body = await request.json().catch(() => ({}))
  const required = ['propertyAddress', 'city', 'state', 'askingPrice']
  for (const k of required) {
    if (!body[k]) {
      return NextResponse.json({ error: `Missing required field: ${k}` }, { status: 400 })
    }
  }

  const id = generateId()
  const now = new Date().toISOString()

  const insert: Partial<DealReview> & { id: string; userId: string } = {
    id,
    userId,
    status: 'DRAFT',
    propertyAddress: String(body.propertyAddress),
    city: String(body.city),
    state: String(body.state).toUpperCase(),
    zipCode: body.zipCode ? String(body.zipCode) : null,
    askingPrice: Number(body.askingPrice),
    estimatedRehab: body.estimatedRehab != null ? Number(body.estimatedRehab) : null,
    estimatedFmr: body.estimatedFmr != null ? Number(body.estimatedFmr) : null,
    propertyType: body.propertyType ?? null,
    bedrooms: body.bedrooms != null ? Number(body.bedrooms) : null,
    bathrooms: body.bathrooms != null ? Number(body.bathrooms) : null,
    squareFootage: body.squareFootage != null ? Number(body.squareFootage) : null,
    yearBuilt: body.yearBuilt != null ? Number(body.yearBuilt) : null,
    currentCondition: body.currentCondition ?? null,
    additionalNotes: body.additionalNotes ?? null,
    conditionChecklist: body.conditionChecklist ?? null,
    quotaConsumed: false,
    createdAt: now,
    updatedAt: now,
  }

  const { data, error } = await (supabaseAdmin.from('DealReview') as any)
    .insert(insert)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await logDealReviewEvent({
    dealReviewId: id,
    actorUserId: userId,
    eventType: 'CREATED',
    toStatus: 'DRAFT',
  })

  return NextResponse.json({ review: data }, { status: 201 })
}
