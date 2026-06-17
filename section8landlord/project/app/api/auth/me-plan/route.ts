import { NextResponse } from 'next/server'
import { getEffectivePlan } from '@/lib/plan-access'

/**
 * GET /api/auth/me-plan
 *
 * Lightweight endpoint that returns the caller's effective plan and feature
 * flags. Used by client components (e.g. the Deal Calculator) to render
 * read-only mode without re-running the full plan resolution server-side.
 */
export const dynamic = 'force-dynamic'

export async function GET() {
  const eff = await getEffectivePlan()
  if (!eff.userId) {
    return NextResponse.json({ plan: null }, { status: 200 })
  }
  return NextResponse.json({
    plan: eff.plan,
    features: eff.features,
    subscriptionStatus: eff.subscriptionStatus,
  })
}
