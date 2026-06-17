/**
 * Plan-based access control utilities.
 *
 * Use these helpers in server components, route handlers, and server actions
 * to gate features per the V2 plan tiers (FREE / STANDARD / PRO / ELITE).
 *
 * Roadmap reference: V2 Upgrade Template, Phase 0.2 + Phase 2.
 */

import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from './auth-options'
import { supabaseAdmin } from './supabase-db'
import {
  PLAN_LEVEL,
  featuresFor,
  type PlanFeatures,
  type PlanSlug,
} from './pricing'

// ──────────────────────────────────────────────────────────────────────────
// Effective plan resolution
// ──────────────────────────────────────────────────────────────────────────

/**
 * The "effective" plan for a user. We trust User.activePlan (set by webhook)
 * but cross-check against the active subscription's status when present.
 *
 * Returns 'FREE' for unauthenticated callers and for users whose subscription
 * has lapsed.
 */
export interface EffectivePlanResult {
  userId: string | null
  plan: PlanSlug
  source: 'session_user' | 'subscription' | 'default_free' | 'unauthenticated'
  subscriptionId: string | null
  subscriptionStatus: string | null
  features: PlanFeatures
}

export async function getEffectivePlan(): Promise<EffectivePlanResult> {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id as string | undefined

  if (!userId) {
    return {
      userId: null,
      plan: 'FREE',
      source: 'unauthenticated',
      subscriptionId: null,
      subscriptionStatus: null,
      features: featuresFor('FREE'),
    }
  }

  // Pull the user record + their active subscription in one query.
  const { data: user } = await (supabaseAdmin.from('User') as any)
    .select('id, activePlan, activeSubscriptionId')
    .eq('id', userId)
    .single()

  if (!user) {
    return {
      userId,
      plan: 'FREE',
      source: 'default_free',
      subscriptionId: null,
      subscriptionStatus: null,
      features: featuresFor('FREE'),
    }
  }

  let resolvedPlan: PlanSlug = (user.activePlan as PlanSlug) || 'FREE'
  let source: EffectivePlanResult['source'] = 'session_user'
  let subscriptionId: string | null = user.activeSubscriptionId || null
  let subscriptionStatus: string | null = null

  // If the user has a subscription, validate it. Only ACTIVE / TRIALING grant access.
  if (subscriptionId) {
    const { data: sub } = await (supabaseAdmin.from('Subscription') as any)
      .select('id, status, planSlug, currentPeriodEnd')
      .eq('id', subscriptionId)
      .single()

    if (sub) {
      subscriptionStatus = sub.status
      const isAccessGranting =
        sub.status === 'ACTIVE' ||
        sub.status === 'TRIALING' ||
        // PAST_DUE = grace period, still grant access for now
        sub.status === 'PAST_DUE'

      if (isAccessGranting) {
        resolvedPlan = sub.planSlug as PlanSlug
        source = 'subscription'
      } else {
        // Subscription is dead → drop the user back to FREE regardless of activePlan
        resolvedPlan = 'FREE'
        source = 'default_free'
      }
    }
  }

  return {
    userId,
    plan: resolvedPlan,
    source,
    subscriptionId,
    subscriptionStatus,
    features: featuresFor(resolvedPlan),
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Gating helpers
// ──────────────────────────────────────────────────────────────────────────

/**
 * Server-side guard for pages and route handlers.
 * Redirects to the pricing page when the user lacks the required plan.
 *
 * Usage:
 *   const { plan } = await requirePlan('PRO')
 */
export async function requirePlan(
  required: PlanSlug,
  redirectTo: string = '/funnel/pricing'
): Promise<EffectivePlanResult> {
  const result = await getEffectivePlan()

  if (!result.userId) {
    redirect(`/auth/student-login?next=${encodeURIComponent(redirectTo)}`)
  }

  if (PLAN_LEVEL[result.plan] < PLAN_LEVEL[required]) {
    redirect(redirectTo)
  }

  return result
}

/**
 * Non-redirecting variant: returns true/false. Use this for inline UI gating.
 */
export async function userHasPlan(required: PlanSlug): Promise<boolean> {
  const result = await getEffectivePlan()
  return PLAN_LEVEL[result.plan] >= PLAN_LEVEL[required]
}

/**
 * Synchronous check: given a known plan, does it grant access to `required`?
 */
export function planMeets(current: PlanSlug, required: PlanSlug): boolean {
  return PLAN_LEVEL[current] >= PLAN_LEVEL[required]
}

// ──────────────────────────────────────────────────────────────────────────
// Quota helpers (Deal Review monthly limit, etc.)
// ──────────────────────────────────────────────────────────────────────────

/**
 * Counts how many deal reviews a user has CONSUMED toward their monthly quota.
 *
 * V2 Sprint 3: prefers the canonical DealReview table, scoped by
 * billedQuotaPeriod=YYYY-MM and quotaConsumed=true. Drafts and
 * NEEDS_REVISION resubmissions do not consume quota.
 *
 * Falls back to legacy SupportTicket counts for installs that haven't run
 * the Sprint 3 migration yet.
 */
export async function dealReviewsUsedThisMonth(userId: string): Promise<number> {
  const now = new Date()
  const period = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`

  // Preferred: count rows that consumed quota this calendar month
  try {
    const { count, error } = await (supabaseAdmin.from('DealReview') as any)
      .select('id', { count: 'exact', head: true })
      .eq('userId', userId)
      .eq('billedQuotaPeriod', period)
      .eq('quotaConsumed', true)

    if (!error && typeof count === 'number') return count
  } catch {
    // table does not exist yet — fall through to legacy counter
  }

  // Legacy fallback: SupportTicket-based counter (pre-Sprint-3 installs)
  try {
    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString()
    const { count } = await (supabaseAdmin.from('SupportTicket') as any)
      .select('id', { count: 'exact', head: true })
      .eq('userId', userId)
      .ilike('subject', 'Deal Review Request:%')
      .gte('createdAt', startOfMonth)

    return count || 0
  } catch {
    return 0
  }
}

export interface DealReviewQuotaCheck {
  allowed: boolean
  used: number
  limit: number
  reason?: string
}

export async function canSubmitDealReview(): Promise<DealReviewQuotaCheck> {
  const eff = await getEffectivePlan()

  if (!eff.userId) {
    return { allowed: false, used: 0, limit: 0, reason: 'unauthenticated' }
  }

  const features = eff.features
  if (features.dealReviewSubmissions === 'none') {
    return {
      allowed: false,
      used: 0,
      limit: 0,
      reason: 'plan_does_not_include_deal_reviews',
    }
  }

  if (features.dealReviewSubmissions === 'unlimited') {
    return { allowed: true, used: 0, limit: -1 }
  }

  const used = await dealReviewsUsedThisMonth(eff.userId)
  const limit = features.dealReviewMonthlyQuota
  return {
    allowed: used < limit,
    used,
    limit,
    reason: used >= limit ? 'monthly_quota_exceeded' : undefined,
  }
}
