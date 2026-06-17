/**
 * Deal Review domain helpers — pipeline transitions, scoring orchestration,
 * audit logging, and quota helpers.
 */

import { supabaseAdmin, generateId } from './supabase-db'
import type { UserRole } from './supabase/types'
import {
  sendSubmittedEmail,
  sendNeedsRevisionEmail,
  sendDecisionEmail,
  sendClaimedEmail,
} from './deal-review-emails'

/** Roles that can claim and review deals. */
export const REVIEWER_ROLES: ReadonlyArray<UserRole> = [
  'ADMIN',
  'INSTRUCTOR',
  'TEACHING_ASSISTANT',
  'ASSOCIATE_REVIEWER',
] as const

/** Returns true if the given role is allowed to review deals. */
export function isReviewer(role: UserRole | null | undefined): boolean {
  return !!role && (REVIEWER_ROLES as readonly string[]).includes(role)
}
import { findPHADataForLocation, snapshotPHA } from './pha-data'
import {
  runAutoScore,
  ALL_REQUIRED_SLOTS,
  currentQuotaPeriod,
  slaDeadline,
  type ScoringPropertyInput,
  type ScoringMediaPresence,
  type AutoScoreResult,
} from './deal-review-scoring'
import type {
  DealReview,
  DealReviewMedia,
  DealReviewMediaSlot,
  DealReviewStatus,
  DealReviewEventType,
  PHAData,
} from './supabase/types'

// ──────────────────────────────────────────────────────────────────────────
// Audit log
// ──────────────────────────────────────────────────────────────────────────

export async function logDealReviewEvent(opts: {
  dealReviewId: string
  actorUserId?: string | null
  eventType: DealReviewEventType
  fromStatus?: DealReviewStatus | null
  toStatus?: DealReviewStatus | null
  metadata?: Record<string, unknown>
}): Promise<void> {
  await (supabaseAdmin.from('DealReviewEvent') as any).insert({
    id: generateId(),
    dealReviewId: opts.dealReviewId,
    actorUserId: opts.actorUserId ?? null,
    eventType: opts.eventType,
    fromStatus: opts.fromStatus ?? null,
    toStatus: opts.toStatus ?? null,
    metadata: opts.metadata ?? null,
    createdAt: new Date().toISOString(),
  })
}

// ──────────────────────────────────────────────────────────────────────────
// Media presence query
// ──────────────────────────────────────────────────────────────────────────

export async function getMediaPresence(dealReviewId: string): Promise<ScoringMediaPresence> {
  const { data } = await (supabaseAdmin.from('DealReviewMedia') as any)
    .select('slot')
    .eq('dealReviewId', dealReviewId)

  const slots = (data || []) as Array<{ slot: DealReviewMediaSlot }>
  const hasSlot: Record<DealReviewMediaSlot, boolean> = {
    EXTERIOR_FRONT: false,
    EXTERIOR_BACK: false,
    KITCHEN: false,
    BATHROOM: false,
    ELECTRICAL_PANEL: false,
    WALKTHROUGH_VIDEO: false,
    EXTRA_PHOTO: false,
  }
  for (const m of slots) hasSlot[m.slot] = true
  return { hasSlot, totalCount: slots.length }
}

// ──────────────────────────────────────────────────────────────────────────
// Quota
// ──────────────────────────────────────────────────────────────────────────

export async function countQuotaConsumedThisPeriod(userId: string): Promise<number> {
  const period = currentQuotaPeriod()
  const { count } = await (supabaseAdmin.from('DealReview') as any)
    .select('id', { count: 'exact', head: true })
    .eq('userId', userId)
    .eq('billedQuotaPeriod', period)
    .eq('quotaConsumed', true)
  return count || 0
}

// ──────────────────────────────────────────────────────────────────────────
// Status transition
// ──────────────────────────────────────────────────────────────────────────

interface TransitionInput {
  dealReviewId: string
  fromStatus: DealReviewStatus
  toStatus: DealReviewStatus
  actorUserId?: string | null
  patch?: Record<string, unknown>
  eventType?: DealReviewEventType
  eventMetadata?: Record<string, unknown>
}

export async function transitionDealReview(input: TransitionInput): Promise<DealReview> {
  const update: Record<string, unknown> = {
    status: input.toStatus,
    updatedAt: new Date().toISOString(),
    ...(input.patch || {}),
  }

  const { data, error } = await (supabaseAdmin.from('DealReview') as any)
    .update(update)
    .eq('id', input.dealReviewId)
    .select()
    .single()

  if (error) throw error

  await logDealReviewEvent({
    dealReviewId: input.dealReviewId,
    actorUserId: input.actorUserId ?? null,
    eventType: input.eventType || 'NOTE',
    fromStatus: input.fromStatus,
    toStatus: input.toStatus,
    metadata: input.eventMetadata,
  })

  // Fire-and-forget transactional emails based on the new status.
  // We swallow errors here so a missing SMTP doesn't break the pipeline.
  void emitTransitionEmail(input, data as DealReview).catch((e) =>
    console.error('Deal review email dispatch failed:', e)
  )

  return data as DealReview
}

async function emitTransitionEmail(input: TransitionInput, review: DealReview): Promise<void> {
  switch (input.toStatus) {
    case 'AUTO_APPROVED':
    case 'AUTO_REJECTED':
    case 'NEEDS_HUMAN':
      await sendSubmittedEmail(review)
      return
    case 'NEEDS_REVISION': {
      const missing = (input.eventMetadata as any)?.missing as
        | DealReview['status'][]
        | undefined
      // The "missing" field in metadata holds DealReviewMediaSlot[] when emitted
      // from submitDealReviewForScoring; treat as any.
      await sendNeedsRevisionEmail(review, (missing as any) ?? null)
      return
    }
    case 'CLAIMED':
      await sendClaimedEmail(review)
      return
    case 'DECIDED':
      await sendDecisionEmail(review)
      return
    default:
      return
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Submit (DRAFT → SUBMITTED → auto-score → routing)
// ──────────────────────────────────────────────────────────────────────────

export async function submitDealReviewForScoring(opts: {
  dealReviewId: string
  actorUserId: string
}): Promise<{ result: AutoScoreResult; review: DealReview }> {
  // Load the deal review
  const { data: review, error } = await (supabaseAdmin.from('DealReview') as any)
    .select('*')
    .eq('id', opts.dealReviewId)
    .single()

  if (error || !review) throw new Error('Deal review not found')
  if ((review as DealReview).userId !== opts.actorUserId) {
    throw new Error('Forbidden')
  }

  const r = review as DealReview

  // Resolve PHA + media presence
  const [pha, media] = await Promise.all([
    findPHADataForLocation({ state: r.state, city: r.city, zipCode: r.zipCode }),
    getMediaPresence(r.id),
  ])

  // Build scoring input
  const propertyInput: ScoringPropertyInput = {
    askingPrice: Number(r.askingPrice ?? 0),
    estimatedRehab: r.estimatedRehab != null ? Number(r.estimatedRehab) : null,
    estimatedFmr: r.estimatedFmr != null ? Number(r.estimatedFmr) : null,
    bedrooms: r.bedrooms,
    bathrooms: r.bathrooms != null ? Number(r.bathrooms) : null,
    squareFootage: r.squareFootage,
    yearBuilt: r.yearBuilt,
    currentCondition: r.currentCondition,
    conditionChecklist: (r.conditionChecklist as Record<string, boolean> | null) ?? null,
    zipCode: r.zipCode,
    city: r.city,
    state: r.state,
  }

  const result = runAutoScore({ property: propertyInput, pha, media })

  // Build patch
  const period = currentQuotaPeriod()
  const now = new Date()
  const patch: Record<string, unknown> = {
    locationScore: result.scores.LOCATION.raw,
    cashFlowScore: result.scores.CASH_FLOW.raw,
    conditionScore: result.scores.CONDITION.raw,
    waitlistScore: result.scores.WAITLIST.raw,
    autoScore: result.total,
    autoScoreReasons: {
      LOCATION: result.scores.LOCATION,
      CASH_FLOW: result.scores.CASH_FLOW,
      CONDITION: result.scores.CONDITION,
      WAITLIST: result.scores.WAITLIST,
    },
    calculatedMetrics: result.metrics ?? null,
    phaDataId: pha?.id ?? null,
    phaSnapshot: snapshotPHA(pha),
  }

  // Route based on result.nextStatus
  switch (result.nextStatus) {
    case 'NEEDS_REVISION': {
      // Missing required media — bounce back to student, no quota cost
      const updated = await transitionDealReview({
        dealReviewId: r.id,
        fromStatus: r.status as DealReviewStatus,
        toStatus: 'NEEDS_REVISION',
        actorUserId: opts.actorUserId,
        patch: {
          ...patch,
          revisionDeadline: new Date(now.getTime() + 14 * 24 * 3600 * 1000).toISOString(), // 14 days
        },
        eventType: 'REVISION_REQUESTED',
        eventMetadata: { reason: 'missing_required_media', missing: result.missingRequiredMedia },
      })
      return { result, review: updated }
    }

    case 'AUTO_APPROVED':
    case 'AUTO_REJECTED': {
      // Quota is consumed. Mark accordingly.
      const updated = await transitionDealReview({
        dealReviewId: r.id,
        fromStatus: r.status as DealReviewStatus,
        toStatus: result.nextStatus,
        actorUserId: opts.actorUserId,
        patch: {
          ...patch,
          billedQuotaPeriod: period,
          quotaConsumed: true,
          decisionSubmittedAt: now.toISOString(),
        },
        eventType: 'AUTO_SCORED',
        eventMetadata: { autoScore: result.total, decision: result.nextStatus },
      })
      return { result, review: updated }
    }

    case 'NEEDS_HUMAN':
    default: {
      // Route to human queue with 48h SLA. Quota consumed.
      const deadline = slaDeadline(now)
      const updated = await transitionDealReview({
        dealReviewId: r.id,
        fromStatus: r.status as DealReviewStatus,
        toStatus: 'NEEDS_HUMAN',
        actorUserId: opts.actorUserId,
        patch: {
          ...patch,
          billedQuotaPeriod: period,
          quotaConsumed: true,
          slaDeadline: deadline.toISOString(),
        },
        eventType: 'ROUTED_TO_HUMAN',
        eventMetadata: { autoScore: result.total, slaDeadline: deadline.toISOString() },
      })
      return { result, review: updated }
    }
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Required slots (re-export for client use)
// ──────────────────────────────────────────────────────────────────────────

export { ALL_REQUIRED_SLOTS } from './deal-review-scoring'
