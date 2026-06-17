import { requirePlan } from '@/lib/plan-access'
import { DashboardClient } from '../dashboard-client'
import { loadDashboardData } from '../loader'

export const dynamic = 'force-dynamic'

/**
 * Standard / Standard_3x dashboard.
 *
 * Identical to the legacy v1 dashboard for now. Additional Pro/Elite features
 * (deal reviews, community, browser extension, monthly market updates) are
 * advertised inside the dashboard via a separate UpgradeBanner — to be added
 * in a follow-up patch as we wire each Pro feature.
 */
export default async function DashboardStandardPage() {
  const eff = await requirePlan('STANDARD')
  const data = await loadDashboardData(eff.userId!)

  return <DashboardClient {...data} />
}
