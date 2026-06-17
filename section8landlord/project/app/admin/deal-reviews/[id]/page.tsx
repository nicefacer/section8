import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { isReviewer } from '@/lib/deal-review'
import { supabaseAdmin } from '@/lib/supabase-db'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NavHeader } from '@/components/nav-header'
import { ArrowLeft, PlayCircle, Image as ImageIcon, User as UserIcon } from 'lucide-react'
import { MEDIA_SLOT_LABEL, SCORING_WEIGHTS } from '@/lib/deal-review-scoring'
import { AdminDealReviewDecisionForm } from './admin-deal-review-decision-form'
import type {
  DealReview,
  DealReviewMedia,
  DealReviewEvent,
  DealReviewCriterion,
} from '@/lib/supabase/types'

export const dynamic = 'force-dynamic'

const CRITERION_LABEL: Record<DealReviewCriterion, string> = {
  LOCATION: 'Location (PHA Demand)',
  CASH_FLOW: 'Cash Flow',
  CONDITION: 'Property Condition',
  WAITLIST: 'Voucher Waitlist',
}

export default async function AdminDealReviewDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session?.user) redirect(`/auth/student-login?next=/admin/deal-reviews/${id}`)
  if (!isReviewer(role)) redirect('/dashboard')

  const userId = (session.user as any).id

  const [{ data: review }, { data: media }, { data: events }] = await Promise.all([
    (supabaseAdmin.from('DealReview') as any)
      .select(`
        *,
        user:User!userId(id, email, name, activePlan, serialId),
        assignee:User!assigneeId(id, name, email)
      `)
      .eq('id', id)
      .single(),
    (supabaseAdmin.from('DealReviewMedia') as any).select('*').eq('dealReviewId', id),
    (supabaseAdmin.from('DealReviewEvent') as any)
      .select('*')
      .eq('dealReviewId', id)
      .order('createdAt', { ascending: true }),
  ])

  if (!review) notFound()

  const r = review as DealReview & {
    user: any
    assignee: any
  }

  const reasons = (r.autoScoreReasons as Record<string, { raw: number; reasons: string[] }> | null) || null
  const checklist = (r.conditionChecklist as Record<string, boolean> | null) || {}
  const checklistTotal = Object.keys(checklist).length
  const checklistPassed = Object.values(checklist).filter(Boolean).length

  const isMyClaim = r.assigneeId === userId
  const canDecide = isMyClaim && (r.status === 'CLAIMED' || r.status === 'IN_REVIEW')

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="container mx-auto px-4 py-8 max-w-5xl space-y-6">
        <Link
          href="/admin/deal-reviews"
          className="inline-flex items-center text-sm text-slate-400 hover:text-yellow-400"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Queue
        </Link>

        {/* Header */}
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <Badge className="bg-cyan-600 text-white mb-2">{r.status.replace(/_/g, ' ')}</Badge>
            <h1 className="text-2xl md:text-3xl font-black text-white">{r.propertyAddress}</h1>
            <p className="text-slate-400">
              {r.city}, {r.state} {r.zipCode || ''} ·{' '}
              {r.askingPrice ? `$${Number(r.askingPrice).toLocaleString()}` : '—'}
            </p>
          </div>
          {r.autoScore != null && (
            <div className="text-right">
              <div className="text-5xl font-black text-white">{r.autoScore}</div>
              <div className="text-xs text-slate-400 uppercase tracking-wide">/ 100 auto</div>
            </div>
          )}
        </div>

        {/* Student + plan */}
        <Card className="bg-slate-800/60 border-slate-700 p-4">
          <div className="flex items-center gap-3 text-sm">
            <UserIcon className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-white">{r.user?.name || 'Unnamed'}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">{r.user?.email}</span>
            <Badge className="bg-slate-700 text-slate-200 text-xs ml-auto">{r.user?.activePlan || 'unknown'}</Badge>
            {r.user?.serialId && (
              <span className="text-xs text-slate-500 font-mono">{r.user.serialId}</span>
            )}
          </div>
        </Card>

        {/* Auto-score breakdown */}
        {reasons && (
          <Card className="bg-slate-800/60 border-slate-700 p-6">
            <h2 className="text-lg font-bold text-white mb-4">Auto-Score Breakdown</h2>
            <div className="grid md:grid-cols-2 gap-3">
              {(['LOCATION', 'CASH_FLOW', 'CONDITION', 'WAITLIST'] as DealReviewCriterion[]).map(
                (c) => {
                  const data = reasons[c]
                  if (!data) return null
                  const tone =
                    data.raw >= 7 ? 'bg-emerald-500' : data.raw >= 5 ? 'bg-amber-500' : 'bg-rose-500'
                  return (
                    <div key={c} className="bg-slate-900/50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="font-bold text-white text-sm">{CRITERION_LABEL[c]}</div>
                          <div className="text-xs text-slate-500">Weight: {SCORING_WEIGHTS[c]}%</div>
                        </div>
                        <div className="text-2xl font-black text-white">{data.raw}/10</div>
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded-full mb-2">
                        <div className={`h-2 rounded-full ${tone}`} style={{ width: `${data.raw * 10}%` }} />
                      </div>
                      <ul className="text-xs text-slate-400 space-y-1">
                        {data.reasons.map((r, i) => (
                          <li key={i}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                  )
                }
              )}
            </div>
          </Card>
        )}

        {/* Property facts */}
        <Card className="bg-slate-800/60 border-slate-700 p-6">
          <h2 className="text-lg font-bold text-white mb-4">Property Facts</h2>
          <div className="grid md:grid-cols-3 gap-3 text-sm">
            <Fact label="Asking" value={r.askingPrice ? `$${Number(r.askingPrice).toLocaleString()}` : '—'} />
            <Fact label="Estimated rehab" value={r.estimatedRehab ? `$${Number(r.estimatedRehab).toLocaleString()}` : '—'} />
            <Fact label="Estimated FMR" value={r.estimatedFmr ? `$${Number(r.estimatedFmr).toLocaleString()}/mo` : '—'} />
            <Fact label="Type" value={r.propertyType || '—'} />
            <Fact label="Beds / Baths" value={`${r.bedrooms ?? '—'} / ${r.bathrooms ?? '—'}`} />
            <Fact label="Year built" value={r.yearBuilt?.toString() || '—'} />
            <Fact label="Sq ft" value={r.squareFootage?.toString() || '—'} />
            <Fact label="Self-reported condition" value={r.currentCondition || '—'} />
            <Fact label="Checklist" value={checklistTotal > 0 ? `${checklistPassed} / ${checklistTotal}` : '—'} />
          </div>
          {r.additionalNotes && (
            <div className="mt-4 p-3 bg-slate-900/50 rounded-lg">
              <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Student notes</div>
              <p className="text-sm text-slate-200 whitespace-pre-wrap">{r.additionalNotes}</p>
            </div>
          )}
        </Card>

        {/* Media gallery */}
        <Card className="bg-slate-800/60 border-slate-700 p-6">
          <h2 className="text-lg font-bold text-white mb-4">Submitted Media</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {(media || []).map((m: DealReviewMedia) => (
              <div key={m.id} className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
                {m.mimeType.startsWith('video/') ? (
                  <video src={m.fileUrl} controls className="w-full aspect-video bg-black" />
                ) : (
                  <img src={m.fileUrl} alt={m.fileName} className="w-full aspect-video object-cover" />
                )}
                <div className="p-2 text-xs font-bold text-white">
                  {m.mimeType.startsWith('video/') ? (
                    <PlayCircle className="w-3 h-3 inline mr-1" />
                  ) : (
                    <ImageIcon className="w-3 h-3 inline mr-1" />
                  )}
                  {MEDIA_SLOT_LABEL[m.slot]}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Decision form */}
        {canDecide ? (
          <AdminDealReviewDecisionForm reviewId={r.id} status={r.status} autoScore={r.autoScore} />
        ) : r.status === 'NEEDS_HUMAN' ? (
          <Card className="bg-amber-500/10 border-amber-500/40 p-4 text-sm text-amber-100">
            Claim this review from the queue to start working on it.
          </Card>
        ) : r.assigneeId && r.assigneeId !== userId ? (
          <Card className="bg-slate-800/60 border-slate-700 p-4 text-sm text-slate-300">
            This review is currently claimed by{' '}
            <strong className="text-white">{r.assignee?.name || r.assignee?.email || 'another reviewer'}</strong>.
          </Card>
        ) : null}

        {/* Timeline */}
        <Card className="bg-slate-800/60 border-slate-700 p-6">
          <h2 className="text-lg font-bold text-white mb-4">Timeline</h2>
          <ol className="relative border-l border-slate-700 ml-2 space-y-4">
            {(events || []).map((e: DealReviewEvent) => (
              <li key={e.id} className="ml-4">
                <div className="absolute -left-1.5 mt-1.5 w-3 h-3 rounded-full bg-yellow-400 border-2 border-slate-900" />
                <div className="text-sm font-semibold text-white">{e.eventType.replace(/_/g, ' ')}</div>
                <div className="text-xs text-slate-500">
                  {new Date(e.createdAt).toLocaleString()}
                  {e.fromStatus && e.toStatus && (
                    <>
                      {' · '}
                      {e.fromStatus} → {e.toStatus}
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </main>
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-900/50 rounded-lg p-3">
      <div className="text-xs text-slate-500 uppercase tracking-wide">{label}</div>
      <div className="text-sm text-white font-semibold mt-1 truncate">{value}</div>
    </div>
  )
}
