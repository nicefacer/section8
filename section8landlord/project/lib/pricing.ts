/**
 * V2 Pricing — Single Source of Truth
 *
 * All prices, plan slugs, Whop product IDs, and feature gates live here.
 * Reference this file from sales pages, dashboards, webhooks, and access checks.
 *
 * Roadmap reference: V2 Upgrade Template_ Roadmap to a $2M Exit.md, Phase 0.2
 */

// ──────────────────────────────────────────────────────────────────────────
// Plan slugs (canonical identifiers — do not change once written to DB)
// ──────────────────────────────────────────────────────────────────────────
export type PlanSlug = 'FREE' | 'STANDARD' | 'STANDARD_3X' | 'PRO' | 'ELITE'

// ──────────────────────────────────────────────────────────────────────────
// Prices (USD)
// ──────────────────────────────────────────────────────────────────────────
export const PRICING = {
  FREE: 0,
  STANDARD: 1997,           // one-time
  STANDARD_3X: 697,         // 3 monthly installments of $697 = $2,091 total
  STANDARD_3X_TOTAL: 2091,  // 3 × $697
  PRO_MONTHLY: 97,          // recurring monthly
  ELITE_ANNUAL: 997,        // recurring annual (save $167 vs $97×12=$1,164)
  ELITE_MONTHLY_EQUIVALENT: 83, // $997/12, displayed for marketing
  RENT_CONTROL_UPSELL: 197, // one-time mini-course (Phase 4.1)
} as const

// Total bonus value advertised (do not change without marketing review)
export const ADVERTISED_BONUS_VALUE = 10455

// ──────────────────────────────────────────────────────────────────────────
// Plan billing cadence
// ──────────────────────────────────────────────────────────────────────────
export type BillingCadence = 'one_time' | 'installment_3x' | 'monthly' | 'annual' | 'free'

export const PLAN_CADENCE: Record<PlanSlug, BillingCadence> = {
  FREE: 'free',
  STANDARD: 'one_time',
  STANDARD_3X: 'installment_3x',
  PRO: 'monthly',
  ELITE: 'annual',
}

// ──────────────────────────────────────────────────────────────────────────
// Plan hierarchy for access checks
// Higher number = more access. STANDARD_3X grants same access as STANDARD.
// PRO < ELITE only because annual is "above" monthly for retention purposes;
// access-wise they are equivalent (see featuresFor()).
// ──────────────────────────────────────────────────────────────────────────
export const PLAN_LEVEL: Record<PlanSlug, number> = {
  FREE: 0,
  STANDARD: 10,
  STANDARD_3X: 10,
  PRO: 20,
  ELITE: 21,
}

// ──────────────────────────────────────────────────────────────────────────
// Whop product ID mapping (env-backed)
// Set these in your environment after creating each Whop payment link.
// ──────────────────────────────────────────────────────────────────────────
export interface WhopProductMapping {
  productId: string
  plan: PlanSlug
}

export function getWhopProductMappings(): WhopProductMapping[] {
  const mappings: WhopProductMapping[] = []
  const env = process.env

  if (env.WHOP_PRODUCT_ID_FREE) {
    mappings.push({ productId: env.WHOP_PRODUCT_ID_FREE, plan: 'FREE' })
  }
  if (env.WHOP_PRODUCT_ID_STANDARD) {
    mappings.push({ productId: env.WHOP_PRODUCT_ID_STANDARD, plan: 'STANDARD' })
  }
  if (env.WHOP_PRODUCT_ID_STANDARD_3X) {
    mappings.push({ productId: env.WHOP_PRODUCT_ID_STANDARD_3X, plan: 'STANDARD_3X' })
  }
  if (env.WHOP_PRODUCT_ID_PRO) {
    mappings.push({ productId: env.WHOP_PRODUCT_ID_PRO, plan: 'PRO' })
  }
  if (env.WHOP_PRODUCT_ID_ELITE) {
    mappings.push({ productId: env.WHOP_PRODUCT_ID_ELITE, plan: 'ELITE' })
  }

  return mappings
}

/**
 * Resolve a Whop product ID to a plan slug.
 * Returns null if no mapping is configured (safe — webhook will fall back).
 */
export function planFromWhopProductId(productId: string | null | undefined): PlanSlug | null {
  if (!productId) return null
  const mappings = getWhopProductMappings()
  const match = mappings.find((m) => m.productId === productId)
  return match?.plan ?? null
}

/**
 * Heuristic fallback: infer plan from payment amount if product_id is missing.
 * Should only be used as a last resort.
 */
export function planFromAmount(amount: number): PlanSlug | null {
  if (amount === 0) return 'FREE'
  if (amount === PRICING.STANDARD) return 'STANDARD'
  if (amount === PRICING.STANDARD_3X) return 'STANDARD_3X'
  if (amount === PRICING.PRO_MONTHLY) return 'PRO'
  if (amount === PRICING.ELITE_ANNUAL) return 'ELITE'
  return null
}

// ──────────────────────────────────────────────────────────────────────────
// Whop checkout link mapping (used by the pricing page)
// These are the public Whop URLs the buyer is redirected to.
// ──────────────────────────────────────────────────────────────────────────
export function getWhopCheckoutUrl(plan: PlanSlug): string {
  const env = process.env
  switch (plan) {
    case 'FREE':
      // Free plan has no checkout — handled by /free lead capture page
      return '/free'
    case 'STANDARD':
      return env.WHOP_CHECKOUT_URL_STANDARD || env.NEXT_PUBLIC_WHOP_CHECKOUT_URL_STANDARD || ''
    case 'STANDARD_3X':
      return env.WHOP_CHECKOUT_URL_STANDARD_3X || env.NEXT_PUBLIC_WHOP_CHECKOUT_URL_STANDARD_3X || ''
    case 'PRO':
      return env.WHOP_CHECKOUT_URL_PRO || env.NEXT_PUBLIC_WHOP_CHECKOUT_URL_PRO || ''
    case 'ELITE':
      return env.WHOP_CHECKOUT_URL_ELITE || env.NEXT_PUBLIC_WHOP_CHECKOUT_URL_ELITE || ''
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Feature gates per plan
// Used by lib/plan-access.ts and dashboard routers.
// ──────────────────────────────────────────────────────────────────────────
export interface PlanFeatures {
  // Course content
  courseModulesAccessible: 'module_1_only' | 'all'
  // Tools
  dealCalculatorReadOnly: boolean
  dealCalculatorFullAccess: boolean // save deals, sensitivity, projections, PDF
  dealEngineAccess: boolean
  // Deal Review (Epic D)
  dealReviewSubmissions: 'none' | 'limited' | 'unlimited'
  dealReviewMonthlyQuota: number
  // Community
  communityAccess: boolean
  // Live (pre-recorded) Q&A
  liveQAAccess: boolean
  monthlyMarketUpdates: boolean
  // Browser extension (Epic E)
  browserExtensionAccess: boolean
  // Portfolio submissions
  portfolioSubmissions: boolean
  // 90-day progress tracking
  ninetyDayProgress: boolean
}

export function featuresFor(plan: PlanSlug): PlanFeatures {
  switch (plan) {
    case 'FREE':
      return {
        courseModulesAccessible: 'module_1_only',
        dealCalculatorReadOnly: true,
        dealCalculatorFullAccess: false,
        dealEngineAccess: false,
        dealReviewSubmissions: 'none',
        dealReviewMonthlyQuota: 0,
        communityAccess: false,
        liveQAAccess: false,
        monthlyMarketUpdates: false,
        browserExtensionAccess: false,
        portfolioSubmissions: false,
        ninetyDayProgress: false,
      }
    case 'STANDARD':
    case 'STANDARD_3X':
      return {
        courseModulesAccessible: 'all',
        dealCalculatorReadOnly: true,
        dealCalculatorFullAccess: true,
        dealEngineAccess: true,
        dealReviewSubmissions: 'none',
        dealReviewMonthlyQuota: 0,
        communityAccess: false,
        liveQAAccess: false,
        monthlyMarketUpdates: false,
        browserExtensionAccess: false,
        portfolioSubmissions: true,
        ninetyDayProgress: true,
      }
    case 'PRO':
    case 'ELITE':
      return {
        courseModulesAccessible: 'all',
        dealCalculatorReadOnly: true,
        dealCalculatorFullAccess: true,
        dealEngineAccess: true,
        dealReviewSubmissions: 'limited',
        dealReviewMonthlyQuota: 3,
        communityAccess: true,
        liveQAAccess: true,
        monthlyMarketUpdates: true,
        browserExtensionAccess: true,
        portfolioSubmissions: true,
        ninetyDayProgress: true,
      }
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Display helpers
// ──────────────────────────────────────────────────────────────────────────
export const PLAN_DISPLAY: Record<PlanSlug, { label: string; tagline: string; emoji: string }> = {
  FREE: { label: 'Free', tagline: 'Module 1 + Calculator preview', emoji: '🎁' },
  STANDARD: { label: 'Standard', tagline: 'Full course, one-time payment', emoji: '📚' },
  STANDARD_3X: { label: 'Standard (3 Payments)', tagline: 'Same as Standard, paid in 3 installments', emoji: '💳' },
  PRO: { label: 'Pro Monthly', tagline: 'Everything + deal reviews + community', emoji: '🚀' },
  ELITE: { label: 'Elite Annual', tagline: 'Pro features, save $167 paid annually', emoji: '🏆' },
}

export function formatPrice(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`
}
