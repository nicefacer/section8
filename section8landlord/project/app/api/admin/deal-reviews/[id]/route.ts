import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import { isReviewer, transitionDealReview } from '@/lib/deal-review'
import type { DealReview, DealReviewDecision } from '@/lib/supabase/types'

/**
 * /api/admin/deal-reviews/[id]
 *
 *   GET   — full review with media + events for the associate detail view
 *   PATCH — actions:
 *     { action: 'claim' }
 *     { action: 'release' }
 *     { action: 'start-review' }
 *     { action: 'submit-decision', decision, feedback, humanScore?, decisionRationale? }
 *     { action: 'request-revision', feedback }
 */
export const dynamic = 'force-dynamic'

async function loadReview(id: string): Promise<DealReview | null> {
  const { data } = await (supabaseAdmin.from('DealReview') as any)
    .select('*')
    .eq('id', id)
    .single()
  return (data as DealReview) || null
}

async function requireReviewer() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!isReviewer(role)) {
    return { denied: NextResponse.json({ error: 'Forbidden' }, { status: 403 }), userId: null }
  }
  return { denied: null, userId: (session!.user as any).id as string }
}

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireReviewer()
  if (auth.denied) return auth.denied
  const { id } = await ctx.params

  const [{ data: review }, { data: media }, { data: events }] = await Promise.all([
    (supabaseAdmin.from('DealReview') as any)
      .select(`
        *,
        user:User!userId(id, email, name, activePlan, serialId),
        assignee:User!assigneeId(id, name, email)
      `)
      .eq('id', id)
      .single(),
    (supabaseAdmin.from('DealReviewMedia') as any).select('*').eq('dealReviewId', id),
    (supabaseAdmin.from('DealReviewEvent') as any)
      .select('*')
      .eq('dealReviewId', id)
      .order('createdAt', { ascending: true }),
  ])

  if (!review) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({ review, media: media || [], events: events || [] })
}

export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireReviewer()
  if (auth.denied) return auth.denied
  const userId = auth.userId!
  const { id } = await ctx.params

  const review = await loadReview(id)
  if (!review) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await request.json().catch(() => ({}))
  const action = body.action

  switch (action) {
    case 'claim': {
      if (review.status !== 'NEEDS_HUMAN' && review.status !== 'CLAIMED') {
        return NextResponse.json(
          { error: `Cannot claim from ${review.status}` },
          { status: 400 }
        )
      }
      // If someone else has it, fail (no-op for the same user).
      if (review.assigneeId && review.assigneeId !== userId) {
        return NextResponse.json(
          { error: 'Already claimed by another reviewer' },
          { status: 409 }
        )
      }
      const updated = await transitionDealReview({
        dealReviewId: id,
        fromStatus: review.status,
        toStatus: 'CLAIMED',
        actorUserId: userId,
        patch: {
          assigneeId: userId,
          claimedAt: new Date().toISOString(),
        },
        eventType: 'CLAIMED',
      })
      return NextResponse.json({ review: updated })
    }

    case 'release': {
      if (review.assigneeId !== userId) {
        return NextResponse.json(
          { error: 'You did not claim this review' },
          { status: 403 }
        )
      }
      if (review.status !== 'CLAIMED' && review.status !== 'IN_REVIEW') {
        return NextResponse.json(
          { error: `Cannot release from ${review.status}` },
          { status: 400 }
        )
      }
      const updated = await transitionDealReview({
        dealReviewId: id,
        fromStatus: review.status,
        toStatus: 'NEEDS_HUMAN',
        actorUserId: userId,
        patch: {
          assigneeId: null,
          claimedAt: null,
          reviewStartedAt: null,
        },
        eventType: 'RELEASED',
      })
      return NextResponse.json({ review: updated })
    }

    case 'start-review': {
      if (review.assigneeId !== userId) {
        return NextResponse.json({ error: 'Not your claim' }, { status: 403 })
      }
      if (review.status !== 'CLAIMED') {
        return NextResponse.json(
          { error: `Cannot start review from ${review.status}` },
          { status: 400 }
        )
      }
      const updated = await transitionDealReview({
        dealReviewId: id,
        fromStatus: 'CLAIMED',
        toStatus: 'IN_REVIEW',
        actorUserId: userId,
        patch: { reviewStartedAt: new Date().toISOString() },
        eventType: 'NOTE',
        eventMetadata: { note: 'review_started' },
      })
      return NextResponse.json({ review: updated })
    }

    case 'submit-decision': {
      if (review.assigneeId !== userId) {
        return NextResponse.json({ error: 'Not your claim' }, { status: 403 })
      }
      if (review.status !== 'IN_REVIEW' && review.status !== 'CLAIMED') {
        return NextResponse.json(
          { error: `Cannot submit decision from ${review.status}` },
          { status: 400 }
        )
      }
      const decision = body.decision as DealReviewDecision
      const validDecisions: DealReviewDecision[] = ['PURSUE', 'CAUTION', 'REJECT']
      if (!validDecisions.includes(decision)) {
        return NextResponse.json({ error: 'Invalid decision' }, { status: 400 })
      }
      if (!body.feedback || typeof body.feedback !== 'string' || body.feedback.length < 30) {
        return NextResponse.json(
          { error: 'Feedback must be at least 30 characters' },
          { status: 400 }
        )
      }

      const updated = await transitionDealReview({
        dealReviewId: id,
        fromStatus: review.status,
        toStatus: 'DECIDED',
        actorUserId: userId,
        patch: {
          decision,
          decisionFeedback: body.feedback,
          decisionRationale: body.decisionRationale ?? null,
          decisionSubmittedAt: new Date().toISOString(),
          humanScore:
            typeof body.humanScore === 'number' ? body.humanScore : review.autoScore,
        },
        eventType: 'DECISION_SUBMITTED',
        eventMetadata: { decision, hasRationale: !!body.decisionRationale },
      })
      return NextResponse.json({ review: updated })
    }

    case 'request-revision': {
      if (review.assigneeId !== userId) {
        return NextResponse.json({ error: 'Not your claim' }, { status: 403 })
      }
      if (review.status !== 'IN_REVIEW' && review.status !== 'CLAIMED') {
        return NextResponse.json(
          { error: `Cannot request revision from ${review.status}` },
          { status: 400 }
        )
      }
      if (!body.feedback || typeof body.feedback !== 'string') {
        return NextResponse.json({ error: 'Feedback required' }, { status: 400 })
      }
      const deadline = new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString()
      const updated = await transitionDealReview({
        dealReviewId: id,
        fromStatus: review.status,
        toStatus: 'NEEDS_REVISION',
        actorUserId: userId,
        patch: {
          decisionFeedback: body.feedback,
          revisionDeadline: deadline,
          assigneeId: null,
          claimedAt: null,
          reviewStartedAt: null,
          // Reviewer-requested revision keeps quota consumed (already happened on submit)
        },
        eventType: 'REVISION_REQUESTED',
        eventMetadata: { reason: 'reviewer_requested', deadline },
      })
      return NextResponse.json({ review: updated })
    }

    default:
      return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  }
}
