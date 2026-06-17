import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import {
  logDealReviewEvent,
  submitDealReviewForScoring,
  transitionDealReview,
} from '@/lib/deal-review'
import type { DealReview, DealReviewStatus } from '@/lib/supabase/types'

/**
 * /api/deal-review/[id]
 *
 *   GET    — student fetches their submission with media + events
 *   PATCH  — student updates a DRAFT, or actions: submit | withdraw | resubmit
 *
 * Action body shapes (POST-style on PATCH):
 *   { action: 'submit' }                       — DRAFT/NEEDS_REVISION → SUBMITTED → auto-score
 *   { action: 'withdraw' }                     — any pre-decision     → WITHDRAWN
 *   { action: 'update', patch: { ... } }       — DRAFT field updates only
 */

export const dynamic = 'force-dynamic'

async function loadOwnedReview(id: string, userId: string): Promise<DealReview | null> {
  const { data } = await (supabaseAdmin.from('DealReview') as any)
    .select('*')
    .eq('id', id)
    .single()
  if (!data) return null
  if ((data as DealReview).userId !== userId) return null
  return data as DealReview
}

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as any).id
  const { id } = await ctx.params

  const review = await loadOwnedReview(id, userId)
  if (!review) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const [{ data: media }, { data: events }] = await Promise.all([
    (supabaseAdmin.from('DealReviewMedia') as any).select('*').eq('dealReviewId', id),
    (supabaseAdmin.from('DealReviewEvent') as any)
      .select('*')
      .eq('dealReviewId', id)
      .order('createdAt', { ascending: true }),
  ])

  return NextResponse.json({
    review,
    media: media || [],
    events: events || [],
  })
}

export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as any).id
  const { id } = await ctx.params

  const review = await loadOwnedReview(id, userId)
  if (!review) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const body = await request.json().catch(() => ({}))
  const action = body.action

  switch (action) {
    case 'submit': {
      // Allowed from DRAFT or NEEDS_REVISION
      if (review.status !== 'DRAFT' && review.status !== 'NEEDS_REVISION') {
        return NextResponse.json(
          { error: `Cannot submit from status ${review.status}` },
          { status: 400 }
        )
      }
      const fromStatus: DealReviewStatus = review.status

      // Move to SUBMITTED first (audit trail), then run scoring which transitions further.
      await transitionDealReview({
        dealReviewId: review.id,
        fromStatus,
        toStatus: 'SUBMITTED',
        actorUserId: userId,
        eventType: fromStatus === 'NEEDS_REVISION' ? 'REVISION_RESUBMITTED' : 'CREATED',
      })

      const { result, review: updated } = await submitDealReviewForScoring({
        dealReviewId: review.id,
        actorUserId: userId,
      })

      return NextResponse.json({ review: updated, autoScore: result.total, nextStatus: result.nextStatus })
    }

    case 'withdraw': {
      if (
        review.status === 'DECIDED' ||
        review.status === 'AUTO_APPROVED' ||
        review.status === 'AUTO_REJECTED' ||
        review.status === 'WITHDRAWN'
      ) {
        return NextResponse.json(
          { error: `Cannot withdraw from terminal status ${review.status}` },
          { status: 400 }
        )
      }
      const updated = await transitionDealReview({
        dealReviewId: review.id,
        fromStatus: review.status,
        toStatus: 'WITHDRAWN',
        actorUserId: userId,
        eventType: 'WITHDRAWN',
      })
      return NextResponse.json({ review: updated })
    }

    case 'update': {
      // Field updates only allowed on DRAFT or NEEDS_REVISION
      if (review.status !== 'DRAFT' && review.status !== 'NEEDS_REVISION') {
        return NextResponse.json(
          { error: `Cannot update from status ${review.status}` },
          { status: 400 }
        )
      }
      const patch = body.patch || {}
      // Whitelist editable fields
      const allowed = [
        'propertyAddress',
        'city',
        'state',
        'zipCode',
        'askingPrice',
        'estimatedRehab',
        'estimatedFmr',
        'propertyType',
        'bedrooms',
        'bathrooms',
        'squareFootage',
        'yearBuilt',
        'currentCondition',
        'additionalNotes',
        'conditionChecklist',
      ] as const

      const safe: Record<string, unknown> = { updatedAt: new Date().toISOString() }
      for (const key of allowed) {
        if (key in patch) safe[key] = patch[key]
      }

      const { data, error } = await (supabaseAdmin.from('DealReview') as any)
        .update(safe)
        .eq('id', id)
        .select()
        .single()

      if (error) return NextResponse.json({ error: error.message }, { status: 500 })

      await logDealReviewEvent({
        dealReviewId: id,
        actorUserId: userId,
        eventType: 'NOTE',
        metadata: { changedFields: Object.keys(safe).filter((k) => k !== 'updatedAt') },
      })

      return NextResponse.json({ review: data })
    }

    default:
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  }
}
