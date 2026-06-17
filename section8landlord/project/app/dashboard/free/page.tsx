import { requirePlan } from '@/lib/plan-access'
import { loadDashboardData, findFreeModuleId } from '../loader'
import { FreeDashboardClient } from './free-dashboard-client'

export const dynamic = 'force-dynamic'

/**
 * Free dashboard.
 *
 * Per business decision: this dashboard is a marketing tool. We show ALL
 * paid features — visible but disabled — so the user understands exactly
 * what's behind each upgrade. No discounts. No fake urgency. Value only.
 */
export default async function DashboardFreePage() {
  const eff = await requirePlan('FREE')
  const data = await loadDashboardData(eff.userId!)
  const freeModuleId = findFreeModuleId(data.modules)

  // Filter the free user's progress + module list
  // (we still pass the full module list so the UI can show locked modules)
  return (
    <FreeDashboardClient
      modules={data.modules}
      progress={data.progress}
      stats={data.stats}
      userName={data.userName}
      serialId={data.serialId}
      freeModuleId={freeModuleId}
    />
  )
}
