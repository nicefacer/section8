import { requirePlan, canSubmitDealReview } from '@/lib/plan-access'
import { DashboardClient } from '../dashboard-client'
import { loadDashboardData } from '../loader'
import { ProEnhancements } from './pro-enhancements'

export const dynamic = 'force-dynamic'

/**
 * Pro / Elite dashboard.
 *
 * Renders the standard course view + Pro-only enhancements (deal review counter,
 * community link, browser-extension activation, monthly market update teaser).
 *
 * Until Epic D ships, the deal review counter falls back to counting legacy
 * SupportTicket "Deal Review Request:" rows (handled inside canSubmitDealReview).
 */
export default async function DashboardProPage() {
  const eff = await requirePlan('PRO')
  const data = await loadDashboardData(eff.userId!)
  const dealReviewQuota = await canSubmitDealReview()

  return (
    <>
      <ProEnhancements
        plan={eff.plan as 'PRO' | 'ELITE'}
        dealReviewsUsed={dealReviewQuota.used}
        dealReviewsLimit={dealReviewQuota.limit}
        communityUrl={process.env.NEXT_PUBLIC_PRO_COMMUNITY_URL || null}
      />
      <DashboardClient {...data} />
    </>
  )
}
