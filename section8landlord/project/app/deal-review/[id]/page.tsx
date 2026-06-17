import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { getEffectivePlan } from '@/lib/plan-access'
import { supabaseAdmin } from '@/lib/supabase-db'
import { NavHeader } from '@/components/nav-header'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Eye,
  PlayCircle,
  Image as ImageIcon,
} from 'lucide-react'
import { SCORING_WEIGHTS, MEDIA_SLOT_LABEL } from '@/lib/deal-review-scoring'
import { DealReviewActions } from './deal-review-actions'
import type {
  DealReview,
  DealReviewMedia,
  DealReviewEvent,
  DealReviewCriterion,
  Module as ModuleRow,
} from '@/lib/supabase/types'

export const dynamic = 'force-dynamic'

const STATUS_LABEL: Record<DealReview['status'], { label: string; tone: string; icon: any }> = {
  DRAFT: { label: 'Draft', tone: 'bg-slate-600', icon: Clock },
  SUBMITTED: { label: 'Submitted — scoring', tone: 'bg-blue-500', icon: Clock },
  AUTO_SCORED: { label: 'Auto-Scored', tone: 'bg-blue-500', icon: Clock },
  AUTO_APPROVED: { label: 'Auto-Approved', tone: 'bg-emerald-500', icon: CheckCircle2 },
  AUTO_REJECTED: { label: 'Auto-Rejected', tone: 'bg-rose-500', icon: XCircle },
  NEEDS_HUMAN: { label: 'In Review Queue', tone: 'bg-amber-500', icon: Clock },
  CLAIMED: { label: 'Reviewer Assigned', tone: 'bg-blue-500', icon: Eye },
  IN_REVIEW: { label: 'Under Review', tone: 'bg-blue-500', icon: Eye },
  DECIDED: { label: 'Decision Ready', tone: 'bg-emerald-500', icon: CheckCircle2 },
  NEEDS_REVISION: { label: 'Needs Revision', tone: 'bg-amber-500', icon: AlertTriangle },
  WITHDRAWN: { label: 'Withdrawn', tone: 'bg-slate-500', icon: XCircle },
}

const CRITERION_LABEL: Record<DealReviewCriterion, string> = {
  LOCATION: 'Location (PHA Demand)',
  CASH_FLOW: 'Cash Flow',
  CONDITION: 'Property Condition',
  WAITLIST: 'Voucher Waitlist',
}

export default async function DealReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const eff = await getEffectivePlan()
  if (!eff.userId) redirect('/auth/student-login?next=/deal-review')

  const { data: review } = await (supabaseAdmin.from('DealReview') as any)
    .select('*')
    .eq('id', id)
    .single()

  if (!review || (review as DealReview).userId !== eff.userId) {
    notFound()
  }

  const r = review as DealReview

  const [{ data: media }, { data: events }, { data: modules }] = await Promise.all([
    (supabaseAdmin.from('DealReviewMedia') as any).select('*').eq('dealReviewId', id),
    (supabaseAdmin.from('DealReviewEvent') as any)
      .select('*')
      .eq('dealReviewId', id)
      .order('createdAt', { ascending: true }),
    (supabaseAdmin.from('Module') as any)
      .select('id, title, chapterNumber, recommendsForCriterion')
      .not('recommendsForCriterion', 'is', null),
  ])

  const status = STATUS_LABEL[r.status]
  const StatusIcon = status.icon
  const reasons = (r.autoScoreReasons as Record<string, { raw: number; reasons: string[] }> | null) || null

  // Identify low-scoring criteria for module recommendations
  const recsByCriterion: Record<DealReviewCriterion, ModuleRow[]> = {
    LOCATION: [],
    CASH_FLOW: [],
    CONDITION: [],
    WAITLIST: [],
  }
  for (const m of (modules || []) as ModuleRow[]) {
    if (m.recommendsForCriterion) recsByCriterion[m.recommendsForCriterion].push(m)
  }
  const weakCriteria: DealReviewCriterion[] = (
    ['LOCATION', 'CASH_FLOW', 'CONDITION', 'WAITLIST'] as DealReviewCriterion[]
  ).filter((c) => {
    const rawScore = reasons?.[c]?.raw
    return typeof rawScore === 'number' && rawScore <= 5
  })

  const isEditable = r.status === 'DRAFT' || r.status === 'NEEDS_REVISION'
  const showDecision =
    r.status === 'DECIDED' ||
    r.status === 'AUTO_APPROVED' ||
    r.status === 'AUTO_REJECTED'

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="container mx-auto px-4 py-8 max-w-5xl space-y-6">
        <Link
          href="/deal-review"
          className="inline-flex items-center text-sm text-slate-400 hover:text-yellow-400"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Deal Reviews
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="min-w-0">
            <Badge className={`${status.tone} text-slate-900 mb-2`}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {status.label}
            </Badge>
            <h1 className="text-2xl md:text-3xl font-black text-white truncate">{r.propertyAddress}</h1>
            <p className="text-slate-400 mt-1">
              {r.city}, {r.state} {r.zipCode || ''} · {r.askingPrice ? `$${Number(r.askingPrice).toLocaleString()}` : '—'}
            </p>
          </div>

          {r.autoScore != null && (
            <div className="text-right">
              <div className="text-5xl font-black text-white">{r.autoScore}</div>
              <div className="text-xs text-slate-400 uppercase tracking-wide">/ 100 score</div>
            </div>
          )}
        </div>

        {/* Status banner */}
        {r.status === 'NEEDS_REVISION' && (
          <Card className="bg-amber-500/10 border-amber-500/40 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5" />
              <div className="text-sm">
                <div className="font-bold text-white mb-1">Needs revision before review</div>
                <p className="text-slate-300">
                  Your submission is missing required media. Upload the missing items below — you have
                  until{' '}
                  <strong className="text-white">
                    {r.revisionDeadline
                      ? new Date(r.revisionDeadline).toLocaleDateString()
                      : '14 days from rejection'}
                  </strong>{' '}
                  to resubmit. <strong>This doesn't burn a review slot.</strong>
                </p>
              </div>
            </div>
          </Card>
        )}

        {r.status === 'AUTO_REJECTED' && (
          <Card className="bg-rose-500/10 border-rose-500/40 p-4">
            <div className="flex items-start gap-3">
              <XCircle className="w-5 h-5 text-rose-400 mt-0.5" />
              <div className="text-sm">
                <div className="font-bold text-white mb-1">Auto-rejected</div>
                <p className="text-slate-300">
                  This deal scored {r.autoScore}/100 — below our auto-reject threshold. The score
                  breakdown below shows where it fell short. We've recommended specific course
                  modules to revisit before you keep looking.
                </p>
              </div>
            </div>
          </Card>
        )}

        {r.status === 'AUTO_APPROVED' && (
          <Card className="bg-emerald-500/10 border-emerald-500/40 p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5" />
              <div className="text-sm">
                <div className="font-bold text-white mb-1">Auto-approved — strong deal</div>
                <p className="text-slate-300">
                  This deal scored {r.autoScore}/100 — above our auto-approve threshold. Section 8
                  fundamentals are solid. Use the breakdown below as your due-diligence checklist
                  before making an offer.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Score breakdown */}
        {reasons && (
          <Card className="bg-slate-800/60 border-slate-700 p-6">
            <h2 className="text-lg font-bold text-white mb-4">Score Breakdown</h2>
            <div className="space-y-4">
              {(['LOCATION', 'CASH_FLOW', 'CONDITION', 'WAITLIST'] as DealReviewCriterion[]).map((c) => {
                const data = reasons[c]
                if (!data) return null
                const weight = SCORING_WEIGHTS[c]
                const tone =
                  data.raw >= 7 ? 'bg-emerald-500' : data.raw >= 5 ? 'bg-amber-500' : 'bg-rose-500'
                return (
                  <div key={c} className="bg-slate-900/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="font-bold text-white">{CRITERION_LABEL[c]}</div>
                        <div className="text-xs text-slate-500">Weight: {weight}%</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-white">{data.raw}/10</div>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full mb-3">
                      <div className={`h-2 rounded-full ${tone}`} style={{ width: `${data.raw * 10}%` }} />
                    </div>
                    <ul className="text-xs text-slate-400 space-y-1">
                      {data.reasons.map((r, i) => (
                        <li key={i}>• {r}</li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          </Card>
        )}

        {/* Decision feedback */}
        {showDecision && r.decisionFeedback && (
          <Card className="bg-slate-800/60 border-slate-700 p-6">
            <h2 className="text-lg font-bold text-white mb-3">Reviewer Feedback</h2>
            <div className="prose prose-invert max-w-none whitespace-pre-wrap text-sm text-slate-200">
              {r.decisionFeedback}
            </div>
          </Card>
        )}

        {/* Module recommendations on weak criteria */}
        {weakCriteria.length > 0 && (
          <Card className="bg-slate-800/60 border-slate-700 p-6">
            <h2 className="text-lg font-bold text-white mb-3">📚 Recommended next learning</h2>
            <p className="text-sm text-slate-400 mb-4">
              These modules address the criteria where this deal scored low.
            </p>
            <div className="space-y-2">
              {weakCriteria.map((c) => (
                <div key={c}>
                  <div className="text-xs uppercase tracking-wide text-yellow-400 mb-1">
                    {CRITERION_LABEL[c]}
                  </div>
                  {recsByCriterion[c].length > 0 ? (
                    recsByCriterion[c].map((m) => (
                      <Link
                        key={m.id}
                        href={`/course?module=${m.id}`}
                        className="block bg-slate-900 border border-slate-700 hover:border-yellow-500/50 rounded-lg p-3 text-sm transition mb-1"
                      >
                        <span className="text-slate-400">Module {m.chapterNumber}:</span>{' '}
                        <span className="text-white font-semibold">{m.title}</span>
                      </Link>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500 italic">
                      No module mapped yet — admin can configure this in /admin/module-recommendations
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Media gallery */}
        <Card className="bg-slate-800/60 border-slate-700 p-6">
          <h2 className="text-lg font-bold text-white mb-4">Submitted Media</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {(media || []).map((m: DealReviewMedia) => (
              <div
                key={m.id}
                className="bg-slate-900 border border-slate-700 rounded-lg overflow-hidden"
              >
                {m.mimeType.startsWith('video/') ? (
                  <video src={m.fileUrl} controls className="w-full aspect-video bg-black" />
                ) : (
                  <img src={m.fileUrl} alt={m.fileName} className="w-full aspect-video object-cover" />
                )}
                <div className="p-2">
                  <div className="text-xs font-bold text-white">
                    {m.mimeType.startsWith('video/') ? (
                      <PlayCircle className="w-3 h-3 inline mr-1" />
                    ) : (
                      <ImageIcon className="w-3 h-3 inline mr-1" />
                    )}
                    {MEDIA_SLOT_LABEL[m.slot]}
                  </div>
                </div>
              </div>
            ))}
            {(!media || media.length === 0) && (
              <p className="text-sm text-slate-500 italic">No media uploaded yet.</p>
            )}
          </div>
        </Card>

        {/* Timeline */}
        <Card className="bg-slate-800/60 border-slate-700 p-6">
          <h2 className="text-lg font-bold text-white mb-4">Status Timeline</h2>
          <ol className="relative border-l border-slate-700 ml-2 space-y-4">
            {(events || []).map((e: DealReviewEvent) => (
              <li key={e.id} className="ml-4 pb-2">
                <div className="absolute -left-1.5 mt-1.5 w-3 h-3 rounded-full bg-yellow-400 border-2 border-slate-900" />
                <div className="text-sm font-semibold text-white">{e.eventType.replace(/_/g, ' ')}</div>
                <div className="text-xs text-slate-500">
                  {new Date(e.createdAt).toLocaleString()}
                  {e.fromStatus && e.toStatus && (
                    <>
                      {' '}
                      · {e.fromStatus} → {e.toStatus}
                    </>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Card>

        {/* Actions */}
        {(isEditable || r.status === 'NEEDS_HUMAN' || r.status === 'CLAIMED' || r.status === 'IN_REVIEW') && (
          <DealReviewActions reviewId={r.id} status={r.status} />
        )}
      </main>
    </div>
  )
}
