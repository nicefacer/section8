import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { isReviewer } from '@/lib/deal-review'
import { supabaseAdmin } from '@/lib/supabase-db'
import { AdminDealReviewQueue } from './admin-deal-review-queue'

export const dynamic = 'force-dynamic'

/**
 * /admin/deal-reviews — Reviewer queue (associate dashboard).
 *
 * Visible to: ADMIN, INSTRUCTOR, TEACHING_ASSISTANT, ASSOCIATE_REVIEWER
 */
export default async function AdminDealReviewsPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session?.user) redirect('/auth/student-login?next=/admin/deal-reviews')
  if (!isReviewer(role)) redirect('/dashboard')

  const userId = (session.user as any).id

  // Initial server-fetched data; the client component refreshes from /api
  const { data: queue } = await (supabaseAdmin.from('DealReview') as any)
    .select(`
      id, status, propertyAddress, city, state, zipCode, askingPrice,
      autoScore, locationScore, cashFlowScore, conditionScore, waitlistScore,
      assigneeId, slaDeadline, slaWarnedAt, slaBreachedAt,
      createdAt, updatedAt, userId,
      user:User!userId(id, email, name, activePlan, serialId)
    `)
    .in('status', ['NEEDS_HUMAN', 'CLAIMED', 'IN_REVIEW'])
    .order('slaDeadline', { ascending: true, nullsFirst: false })
    .order('createdAt', { ascending: false })
    .limit(100)

  return <AdminDealReviewQueue initialReviews={queue || []} currentUserId={userId} role={role} />
}
