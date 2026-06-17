import { redirect } from 'next/navigation'
import { getEffectivePlan, canSubmitDealReview } from '@/lib/plan-access'
import { NewDealReviewClient } from './new-deal-review-client'

export const dynamic = 'force-dynamic'

export default async function NewDealReviewPage() {
  const eff = await getEffectivePlan()
  if (!eff.userId) redirect('/auth/student-login?next=/deal-review/new')
  if (eff.plan !== 'PRO' && eff.plan !== 'ELITE') redirect('/deal-review')

  const quota = await canSubmitDealReview()
  if (!quota.allowed && quota.reason === 'monthly_quota_exceeded') {
    redirect('/deal-review')
  }

  return <NewDealReviewClient />
}
