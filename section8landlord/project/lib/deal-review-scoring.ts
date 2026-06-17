/**
 * Deal Review Auto-Scoring Engine
 *
 * Implements the V2 roadmap algorithm (Phase 1.3):
 *   • Location  — 30% weight  (PHA voucher demand)
 *   • Cash flow — 40% weight  (rent − PITI − operating expenses)
 *   • Condition — 20% weight  (47-point checklist + photo coverage)
 *   • Waitlist  — 10% weight  (PHA waitlist length)
 *
 * Routing thresholds:
 *   • >= 75  → AUTO_APPROVED   (no human review needed)
 *   • <= 50  → AUTO_REJECTED   (no human review needed)
 *   • 51-74  → NEEDS_HUMAN     (associate review with 48h SLA)
 *
 * NOTE: The condition criterion has a hard gate — if any of the 5 required
 * photo slots or the walkthrough video are missing, the deal cannot be
 * auto-approved regardless of total score. It is sent to NEEDS_REVISION
 * (no quota cost) so the student can complete the submission.
 */

import { calculateProfitability } from './deal-engine-calculations'
import type { CalculatorInputs, CalculatedMetrics } from './deal-engine-types'
import type {
  DealReviewCriterion,
  DealReviewStatus,
  DealReviewMediaSlot,
  PHAData,
} from './supabase/types'

// ──────────────────────────────────────────────────────────────────────────
// Required media slots — see roadmap Phase 1.3
// ──────────────────────────────────────────────────────────────────────────

export const REQUIRED_PHOTO_SLOTS: ReadonlyArray<DealReviewMediaSlot> = [
  'EXTERIOR_FRONT',
  'EXTERIOR_BACK',
  'KITCHEN',
  'BATHROOM',
  'ELECTRICAL_PANEL',
] as const

export const REQUIRED_VIDEO_SLOTS: ReadonlyArray<DealReviewMediaSlot> = [
  'WALKTHROUGH_VIDEO',
] as const

export const ALL_REQUIRED_SLOTS: ReadonlyArray<DealReviewMediaSlot> = [
  ...REQUIRED_PHOTO_SLOTS,
  ...REQUIRED_VIDEO_SLOTS,
]

/** Display label for each media slot. */
export const MEDIA_SLOT_LABEL: Record<DealReviewMediaSlot, string> = {
  EXTERIOR_FRONT: 'Exterior — Front',
  EXTERIOR_BACK: 'Exterior — Back',
  KITCHEN: 'Kitchen',
  BATHROOM: 'Bathroom',
  ELECTRICAL_PANEL: 'Electrical Panel',
  WALKTHROUGH_VIDEO: 'Walkthrough Video',
  EXTRA_PHOTO: 'Additional Photo',
}

// ──────────────────────────────────────────────────────────────────────────
// Weights (sum = 100)
// ──────────────────────────────────────────────────────────────────────────

export const SCORING_WEIGHTS = {
  LOCATION: 30,
  CASH_FLOW: 40,
  CONDITION: 20,
  WAITLIST: 10,
} as const

// ──────────────────────────────────────────────────────────────────────────
// Routing thresholds
// ──────────────────────────────────────────────────────────────────────────

export const AUTO_APPROVE_THRESHOLD = 75
export const AUTO_REJECT_THRESHOLD = 50

// ──────────────────────────────────────────────────────────────────────────
// Inputs / outputs
// ──────────────────────────────────────────────────────────────────────────

export interface ScoringPropertyInput {
  askingPrice: number
  estimatedRehab: number | null
  estimatedFmr: number | null   // monthly
  bedrooms: number | null
  bathrooms: number | null
  squareFootage: number | null
  yearBuilt: number | null
  currentCondition: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | null
  conditionChecklist: Record<string, boolean> | null
  zipCode: string | null
  city: string
  state: string
}

export interface ScoringMediaPresence {
  /** Slot → at least one media item uploaded for that slot */
  hasSlot: Record<DealReviewMediaSlot, boolean>
  totalCount: number
}

export interface CriterionScore {
  /** 0-10 raw score. */
  raw: number
  /** Human-readable reasons that drove the score. */
  reasons: string[]
}

export interface AutoScoreResult {
  scores: Record<DealReviewCriterion, CriterionScore>
  /** 0-100 weighted total */
  total: number
  /** What status the pipeline should transition into next. */
  nextStatus: Extract<DealReviewStatus, 'AUTO_APPROVED' | 'AUTO_REJECTED' | 'NEEDS_HUMAN' | 'NEEDS_REVISION'>
  /** True if any required media slot is missing — forces NEEDS_REVISION. */
  missingRequiredMedia: DealReviewMediaSlot[]
  /** Cached metrics from the deal calculator for the report card. */
  metrics: CalculatedMetrics | null
}

// ──────────────────────────────────────────────────────────────────────────
// Score helpers
// ──────────────────────────────────────────────────────────────────────────

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

/**
 * Build default calculator inputs for a Section 8 deal.
 * We use conservative defaults so the auto-score doesn't get gamed by
 * unrealistic inputs from the student.
 */
function defaultInputs(input: ScoringPropertyInput): CalculatorInputs {
  return {
    purchasePrice: input.askingPrice,
    downPaymentPercent: 25,
    interestRate: 7.5,
    loanTermYears: 30,
    closingCostPercent: 4,
    repairCosts: input.estimatedRehab ?? 0,
    monthlyRent: input.estimatedFmr ?? 0,
    vacancyRate: 7,
    propertyManagementPercent: 8,
    maintenancePercent: 8,
    propertyTaxAnnual: input.askingPrice * 0.012,
    insuranceAnnual: 1400,
    hoaMonthly: 0,
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Per-criterion scorers (each returns 0-10)
// ──────────────────────────────────────────────────────────────────────────

/**
 * Location score — driven by PHA voucher demand (1-10) on the matched PHAData
 * row. If no PHAData match, default to neutral 5/10 with a note.
 */
function scoreLocation(input: ScoringPropertyInput, pha: PHAData | null): CriterionScore {
  const reasons: string[] = []
  if (!pha) {
    reasons.push('No PHA data found for this market — using neutral 5/10. Admin should add this PHA.')
    return { raw: 5, reasons }
  }
  const raw = clamp(pha.voucherDemandScore ?? 5, 0, 10)
  reasons.push(`${pha.phaName} voucher demand: ${raw}/10`)
  if (pha.paymentStandardHighPct >= 105) {
    reasons.push(`Payment standard up to ${pha.paymentStandardHighPct}% of FMR — favorable`)
  } else if (pha.paymentStandardHighPct < 100) {
    reasons.push(`Payment standard capped at ${pha.paymentStandardHighPct}% of FMR — restrictive`)
  }
  return { raw, reasons }
}

/**
 * Cash flow score — driven by monthly cash flow + DSCR.
 *   • > $300/mo and DSCR > 1.25 → 10
 *   • > $200/mo and DSCR > 1.15 →  8
 *   • > $100/mo and DSCR > 1.05 →  6
 *   • > $0    and DSCR > 1.00   →  4
 *   • <= $0                     →  0-2
 */
function scoreCashFlow(metrics: CalculatedMetrics | null): CriterionScore {
  const reasons: string[] = []
  if (!metrics) {
    reasons.push('Insufficient inputs to compute cash flow.')
    return { raw: 0, reasons }
  }
  const cf = metrics.monthlyCashFlow
  const dscr = metrics.dscr

  reasons.push(`Monthly cash flow: $${cf.toFixed(0)}`)
  reasons.push(`DSCR: ${dscr.toFixed(2)}`)

  if (cf > 300 && dscr > 1.25) return { raw: 10, reasons: [...reasons, 'Strong margin'] }
  if (cf > 200 && dscr > 1.15) return { raw: 8, reasons }
  if (cf > 100 && dscr > 1.05) return { raw: 6, reasons }
  if (cf > 0 && dscr > 1.0) return { raw: 4, reasons }
  if (cf > -100) return { raw: 2, reasons: [...reasons, 'Break-even or marginally negative'] }
  return { raw: 0, reasons: [...reasons, 'Negative cash flow — does not meet Section 8 minimums'] }
}

/**
 * Condition score — driven by:
 *   • currentCondition self-report (40%)
 *   • 47-point checklist completion (40%)
 *   • Photo+video coverage (20%) — already validated as a hard gate, but
 *     extra (EXTRA_PHOTO) photos boost the score within this criterion.
 */
function scoreCondition(
  input: ScoringPropertyInput,
  media: ScoringMediaPresence
): CriterionScore {
  const reasons: string[] = []
  let scoreFloat = 0

  // Self-reported condition (max 4 pts)
  const conditionScoreMap: Record<string, number> = { EXCELLENT: 4, GOOD: 3, FAIR: 2, POOR: 1 }
  const selfReport = conditionScoreMap[input.currentCondition || 'FAIR'] ?? 2
  scoreFloat += selfReport
  reasons.push(`Self-reported condition: ${input.currentCondition || 'unknown'} (+${selfReport})`)

  // 47-point checklist (max 4 pts)
  const checklist = input.conditionChecklist || {}
  const checklistKeys = Object.keys(checklist)
  if (checklistKeys.length > 0) {
    const passed = checklistKeys.filter((k) => checklist[k] === true).length
    const pct = passed / 47
    const checklistPts = clamp(pct * 4, 0, 4)
    scoreFloat += checklistPts
    reasons.push(`Checklist: ${passed} / 47 items passed (+${checklistPts.toFixed(1)})`)
  } else {
    reasons.push('Checklist not submitted — checklist score 0/4')
  }

  // Media coverage (max 2 pts)
  const requiredCount = ALL_REQUIRED_SLOTS.filter((s) => media.hasSlot[s]).length
  const mediaPts = clamp((requiredCount / ALL_REQUIRED_SLOTS.length) * 2, 0, 2)
  scoreFloat += mediaPts
  reasons.push(`Required media: ${requiredCount} / ${ALL_REQUIRED_SLOTS.length} slots filled (+${mediaPts.toFixed(1)})`)

  if (media.totalCount >= 8) {
    reasons.push('Generous media coverage — easier review')
  }

  return { raw: clamp(Math.round(scoreFloat), 0, 10), reasons }
}

/**
 * Waitlist score — derived from PHAData.waitlistMonths.
 *   • <= 6 months → 10
 *   • <= 12       →  8
 *   • <= 24       →  6
 *   • <= 36       →  4
 *   • <= 60       →  2
 *   • > 60        →  0
 *   • Unknown     →  5  (neutral)
 */
function scoreWaitlist(pha: PHAData | null): CriterionScore {
  const reasons: string[] = []
  if (!pha || pha.waitlistMonths == null) {
    reasons.push('Waitlist data unknown — neutral 5/10')
    return { raw: 5, reasons }
  }
  const m = pha.waitlistMonths
  reasons.push(`PHA average waitlist: ${m} months`)
  if (m <= 6) return { raw: 10, reasons }
  if (m <= 12) return { raw: 8, reasons }
  if (m <= 24) return { raw: 6, reasons }
  if (m <= 36) return { raw: 4, reasons }
  if (m <= 60) return { raw: 2, reasons }
  return { raw: 0, reasons: [...reasons, 'Long waitlist — supply constrained'] }
}

// ──────────────────────────────────────────────────────────────────────────
// Public scorer
// ──────────────────────────────────────────────────────────────────────────

/**
 * Run the full auto-scoring pipeline on a deal review submission.
 *
 * Inputs are explicit (no DB fetch inside) so this function is testable
 * and side-effect-free. The caller is responsible for fetching PHAData
 * and counting media presence.
 */
export function runAutoScore(opts: {
  property: ScoringPropertyInput
  pha: PHAData | null
  media: ScoringMediaPresence
}): AutoScoreResult {
  // 1) Hard gate on required media
  const missing: DealReviewMediaSlot[] = ALL_REQUIRED_SLOTS.filter(
    (s) => !opts.media.hasSlot[s]
  )

  // 2) Compute calculator metrics for cash flow scoring
  let metrics: CalculatedMetrics | null = null
  try {
    metrics = calculateProfitability(opts.property.askingPrice, defaultInputs(opts.property))
  } catch {
    metrics = null
  }

  // 3) Per-criterion scoring
  const location = scoreLocation(opts.property, opts.pha)
  const cashFlow = scoreCashFlow(metrics)
  const condition = scoreCondition(opts.property, opts.media)
  const waitlist = scoreWaitlist(opts.pha)

  // 4) Weighted total (each criterion is 0-10; weights sum to 100)
  const total = Math.round(
    location.raw * SCORING_WEIGHTS.LOCATION +
      cashFlow.raw * SCORING_WEIGHTS.CASH_FLOW +
      condition.raw * SCORING_WEIGHTS.CONDITION +
      waitlist.raw * SCORING_WEIGHTS.WAITLIST
  ) / 10

  // 5) Routing
  let nextStatus: AutoScoreResult['nextStatus']
  if (missing.length > 0) {
    nextStatus = 'NEEDS_REVISION'
  } else if (total >= AUTO_APPROVE_THRESHOLD) {
    nextStatus = 'AUTO_APPROVED'
  } else if (total <= AUTO_REJECT_THRESHOLD) {
    nextStatus = 'AUTO_REJECTED'
  } else {
    nextStatus = 'NEEDS_HUMAN'
  }

  return {
    scores: {
      LOCATION: location,
      CASH_FLOW: cashFlow,
      CONDITION: condition,
      WAITLIST: waitlist,
    },
    total: Math.round(total),
    nextStatus,
    missingRequiredMedia: missing,
    metrics,
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Quota period helper (used everywhere the 3/month rule is enforced)
// ──────────────────────────────────────────────────────────────────────────

/** Returns the YYYY-MM period string for quota accounting. */
export function currentQuotaPeriod(now: Date = new Date()): string {
  const y = now.getUTCFullYear()
  const m = String(now.getUTCMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

// ──────────────────────────────────────────────────────────────────────────
// SLA deadlines
// ──────────────────────────────────────────────────────────────────────────

/** Standard SLA = 48h from routing-to-human. */
export const SLA_HOURS = 48
export const SLA_WARN_HOURS = 36

export function slaDeadline(routedAt: Date = new Date()): Date {
  return new Date(routedAt.getTime() + SLA_HOURS * 3600 * 1000)
}
