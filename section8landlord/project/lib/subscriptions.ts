/**
 * Subscription lifecycle helpers.
 *
 * These functions are called by webhooks (Whop, Stripe in the future) and
 * admin tools. They keep the Subscription / SubscriptionEvent tables in
 * sync with User.activePlan and User.activeSubscriptionId.
 *
 * Roadmap: Phase 0.2 (Recurring Revenue Tiers).
 */

import { supabaseAdmin, generateId } from './supabase-db'
import {
  PRICING,
  PLAN_CADENCE,
  type PlanSlug,
} from './pricing'
import type {
  SubscriptionStatus,
  SubscriptionEventType,
} from './supabase/types'

export interface UpsertSubscriptionInput {
  userId: string
  planSlug: PlanSlug
  status: SubscriptionStatus
  whopMembershipId?: string | null
  whopProductId?: string | null
  paymentReference?: string | null
  amountCents?: number | null
  installmentNumber?: number | null
  metadata?: Record<string, unknown>
  source?: string // 'whop' | 'admin' | 'system'
}

/**
 * Compute the next period end based on cadence + start time.
 * Returns null for free / one_time plans.
 */
export function computePeriodEnd(plan: PlanSlug, start: Date = new Date()): Date | null {
  const cadence = PLAN_CADENCE[plan]
  const end = new Date(start)
  switch (cadence) {
    case 'monthly':
      end.setMonth(end.getMonth() + 1)
      return end
    case 'annual':
      end.setFullYear(end.getFullYear() + 1)
      return end
    case 'installment_3x':
      // Each installment covers ~1 month. Final installment grants permanent access
      // (handled by upgrading to STANDARD plan after the 3rd payment — see webhook).
      end.setMonth(end.getMonth() + 1)
      return end
    case 'one_time':
    case 'free':
    default:
      return null
  }
}

/**
 * Upsert a Subscription row for the given user+plan and:
 *   • set User.activePlan + User.activeSubscriptionId
 *   • emit a SubscriptionEvent audit row
 *
 * Idempotent: identifies an existing subscription by whopMembershipId or
 * (userId, planSlug, status='ACTIVE'/'PENDING') and updates it in place.
 */
export async function upsertSubscriptionFromPayment(
  input: UpsertSubscriptionInput
): Promise<{ subscriptionId: string; isNew: boolean; previousPlan: PlanSlug | null }> {
  const now = new Date()
  const periodEnd = computePeriodEnd(input.planSlug, now)

  // 1) Look up existing subscription by Whop membership ID first
  let existing: any = null
  if (input.whopMembershipId) {
    const { data } = await (supabaseAdmin.from('Subscription') as any)
      .select('*')
      .eq('whopMembershipId', input.whopMembershipId)
      .maybeSingle()
    if (data) existing = data
  }

  // 2) Fallback: most recent subscription for this user on this plan
  if (!existing) {
    const { data } = await (supabaseAdmin.from('Subscription') as any)
      .select('*')
      .eq('userId', input.userId)
      .eq('planSlug', input.planSlug)
      .order('createdAt', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (data) existing = data
  }

  // Find the user's previous activePlan for the audit log.
  const { data: userRow } = await (supabaseAdmin.from('User') as any)
    .select('activePlan')
    .eq('id', input.userId)
    .single()
  const previousPlan: PlanSlug | null = userRow?.activePlan || null

  let subscriptionId: string
  let isNew = false

  if (existing) {
    subscriptionId = existing.id
    await (supabaseAdmin.from('Subscription') as any)
      .update({
        status: input.status,
        whopMembershipId: input.whopMembershipId ?? existing.whopMembershipId,
        whopProductId: input.whopProductId ?? existing.whopProductId,
        lastPaymentReference: input.paymentReference ?? existing.lastPaymentReference,
        lastPaymentAmountCents: input.amountCents ?? existing.lastPaymentAmountCents,
        currentPeriodStart: now.toISOString(),
        currentPeriodEnd: periodEnd ? periodEnd.toISOString() : existing.currentPeriodEnd,
        installmentNumber: input.installmentNumber ?? existing.installmentNumber,
        metadata: input.metadata ? { ...(existing.metadata || {}), ...input.metadata } : existing.metadata,
        updatedAt: now.toISOString(),
      })
      .eq('id', subscriptionId)
  } else {
    isNew = true
    subscriptionId = generateId()
    await (supabaseAdmin.from('Subscription') as any).insert({
      id: subscriptionId,
      userId: input.userId,
      planSlug: input.planSlug,
      status: input.status,
      whopMembershipId: input.whopMembershipId ?? null,
      whopProductId: input.whopProductId ?? null,
      lastPaymentReference: input.paymentReference ?? null,
      lastPaymentAmountCents: input.amountCents ?? null,
      currentPeriodStart: now.toISOString(),
      currentPeriodEnd: periodEnd ? periodEnd.toISOString() : null,
      installmentNumber: input.installmentNumber ?? null,
      installmentTotal: input.planSlug === 'STANDARD_3X' ? 3 : null,
      metadata: input.metadata ?? null,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    })
  }

  // 3) Update User.activePlan + activeSubscriptionId only when the new plan is
  //    access-granting (ACTIVE / TRIALING / PAST_DUE).
  const grantsAccess =
    input.status === 'ACTIVE' ||
    input.status === 'TRIALING' ||
    input.status === 'PAST_DUE'

  if (grantsAccess) {
    await (supabaseAdmin.from('User') as any)
      .update({
        activePlan: input.planSlug,
        activeSubscriptionId: subscriptionId,
        // Keep the legacy hasPaid flag in sync for existing code paths.
        hasPaid: input.planSlug !== 'FREE',
        paidAt: input.planSlug !== 'FREE' ? now.toISOString() : null,
        paymentAmount: input.amountCents != null ? input.amountCents / 100 : null,
        paymentReference: input.paymentReference ?? null,
        updatedAt: now.toISOString(),
      })
      .eq('id', input.userId)
  }

  // 4) Emit audit event
  const eventType: SubscriptionEventType = isNew
    ? 'CREATED'
    : input.status === 'ACTIVE'
      ? 'RENEWED'
      : input.status === 'PAST_DUE'
        ? 'PAYMENT_FAILED'
        : input.status === 'CANCELLED'
          ? 'CANCELLED'
          : 'ACTIVATED'

  await (supabaseAdmin.from('SubscriptionEvent') as any).insert({
    id: generateId(),
    subscriptionId,
    userId: input.userId,
    eventType,
    fromPlanSlug: previousPlan,
    toPlanSlug: input.planSlug,
    amountCents: input.amountCents ?? null,
    source: input.source ?? 'whop',
    notes: null,
    metadata: input.metadata ?? null,
    createdAt: now.toISOString(),
  })

  return { subscriptionId, isNew, previousPlan }
}

/**
 * Mark a subscription as cancelled / expired and downgrade the user back to FREE.
 */
export async function cancelSubscription(opts: {
  whopMembershipId?: string | null
  subscriptionId?: string | null
  reason?: string
  source?: string
}): Promise<{ ok: boolean; subscriptionId: string | null }> {
  let target: any = null

  if (opts.subscriptionId) {
    const { data } = await (supabaseAdmin.from('Subscription') as any)
      .select('*')
      .eq('id', opts.subscriptionId)
      .maybeSingle()
    target = data
  } else if (opts.whopMembershipId) {
    const { data } = await (supabaseAdmin.from('Subscription') as any)
      .select('*')
      .eq('whopMembershipId', opts.whopMembershipId)
      .maybeSingle()
    target = data
  }

  if (!target) return { ok: false, subscriptionId: null }

  const now = new Date()
  await (supabaseAdmin.from('Subscription') as any)
    .update({
      status: 'CANCELLED',
      cancelledAt: now.toISOString(),
      updatedAt: now.toISOString(),
    })
    .eq('id', target.id)

  // Downgrade user
  await (supabaseAdmin.from('User') as any)
    .update({
      activePlan: 'FREE',
      activeSubscriptionId: null,
      updatedAt: now.toISOString(),
    })
    .eq('id', target.userId)

  await (supabaseAdmin.from('SubscriptionEvent') as any).insert({
    id: generateId(),
    subscriptionId: target.id,
    userId: target.userId,
    eventType: 'CANCELLED',
    fromPlanSlug: target.planSlug,
    toPlanSlug: 'FREE',
    source: opts.source ?? 'whop',
    notes: opts.reason ?? null,
    createdAt: now.toISOString(),
  })

  return { ok: true, subscriptionId: target.id }
}

// Re-export for convenience
export { PRICING }
