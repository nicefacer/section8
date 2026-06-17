import { redirect } from 'next/navigation'
import { getEffectivePlan } from '@/lib/plan-access'

/**
 * /dashboard — Plan-aware router.
 *
 * Decides which dashboard variant to render based on the user's effective plan.
 * The actual dashboards live in:
 *   • /dashboard/free      → marketing-first, Module 1 only, paid features grayed out
 *   • /dashboard/standard  → full curriculum + tools, no community / no deal reviews
 *   • /dashboard/pro       → everything (covers PRO and ELITE)
 */
export const dynamic = 'force-dynamic'

export default async function DashboardRouterPage() {
  const eff = await getEffectivePlan()

  if (!eff.userId) {
    redirect('/auth/student-login')
  }

  switch (eff.plan) {
    case 'FREE':
      redirect('/dashboard/free')
    case 'STANDARD':
    case 'STANDARD_3X':
      redirect('/dashboard/standard')
    case 'PRO':
    case 'ELITE':
      redirect('/dashboard/pro')
    default:
      redirect('/dashboard/free')
  }
}
