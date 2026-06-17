import { NextRequest, NextResponse } from 'next/server'
import { getWhopCheckoutUrl, type PlanSlug } from '@/lib/pricing'

/**
 * V2 checkout dispatcher.
 *
 * Body: { plan: PlanSlug } where plan ∈ { 'FREE', 'STANDARD', 'STANDARD_3X', 'PRO', 'ELITE' }
 * Returns: { url, success }
 *
 * Backward compatibility: legacy { priceType: 'special' | 'standard' | 'cohort' }
 * is still supported and maps to STANDARD.
 */

const VALID_PLANS: ReadonlyArray<PlanSlug> = ['FREE', 'STANDARD', 'STANDARD_3X', 'PRO', 'ELITE']

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    let plan: PlanSlug | null = null

    if (typeof body.plan === 'string' && (VALID_PLANS as readonly string[]).includes(body.plan)) {
      plan = body.plan as PlanSlug
    } else if (typeof body.priceType === 'string') {
      // Legacy mapping: special/cohort/standard → STANDARD
      plan = 'STANDARD'
    }

    if (!plan) {
      return NextResponse.json(
        { error: 'Invalid plan. Expected one of FREE | STANDARD | STANDARD_3X | PRO | ELITE.', success: false },
        { status: 400 }
      )
    }

    if (plan === 'FREE') {
      return NextResponse.json({ url: '/free', success: true, plan })
    }

    const url = getWhopCheckoutUrl(plan)
    if (!url) {
      return NextResponse.json(
        {
          error: `No Whop checkout URL configured for plan ${plan}. Set NEXT_PUBLIC_WHOP_CHECKOUT_URL_${plan} in env.`,
          success: false,
        },
        { status: 500 }
      )
    }

    return NextResponse.json({ url, success: true, plan })
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request', success: false }, { status: 400 })
  }
}
