import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getEffectivePlan } from '@/lib/plan-access'
import { canSubmitDealReview } from '@/lib/plan-access'
import { supabaseAdmin } from '@/lib/supabase-db'
import { NavHeader } from '@/components/nav-header'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Award,
  Plus,
  Lock,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
} from 'lucide-react'
import type { DealReview } from '@/lib/supabase/types'

/**
 * /deal-review — Student-facing list of submissions + quota status.
 *
 * Pro / Elite only. Standard / Free see an upgrade card.
 */
export const dynamic = 'force-dynamic'

const STATUS_DISPLAY: Record<
  DealReview['status'],
  { label: string; tone: string; icon: any }
> = {
  DRAFT: { label: 'Draft', tone: 'bg-slate-600', icon: Clock },
  SUBMITTED: { label: 'Submitted', tone: 'bg-blue-500', icon: Clock },
  AUTO_SCORED: { label: 'Auto-Scored', tone: 'bg-blue-500', icon: Clock },
  AUTO_APPROVED: { label: 'Auto-Approved', tone: 'bg-emerald-500', icon: CheckCircle2 },
  AUTO_REJECTED: { label: 'Auto-Rejected', tone: 'bg-rose-500', icon: XCircle },
  NEEDS_HUMAN: { label: 'In Queue', tone: 'bg-amber-500', icon: Clock },
  CLAIMED: { label: 'Reviewing', tone: 'bg-blue-500', icon: Eye },
  IN_REVIEW: { label: 'Reviewing', tone: 'bg-blue-500', icon: Eye },
  DECIDED: { label: 'Decision Ready', tone: 'bg-emerald-500', icon: CheckCircle2 },
  NEEDS_REVISION: { label: 'Needs Revision', tone: 'bg-amber-500', icon: AlertTriangle },
  WITHDRAWN: { label: 'Withdrawn', tone: 'bg-slate-500', icon: XCircle },
}

export default async function DealReviewListPage() {
  const eff = await getEffectivePlan()
  if (!eff.userId) redirect('/auth/student-login?next=/deal-review')

  // Free / Standard → upgrade pitch
  if (eff.plan !== 'PRO' && eff.plan !== 'ELITE') {
    return <UpgradePitch currentPlan={eff.plan} />
  }

  const userId = eff.userId
  const quota = await canSubmitDealReview()
  const { data: reviews } = await (supabaseAdmin.from('DealReview') as any)
    .select('*')
    .eq('userId', userId)
    .order('createdAt', { ascending: false })
    .limit(50)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
          <div>
            <Badge className="mb-2 bg-cyan-500 text-slate-900">{eff.plan}</Badge>
            <h1 className="text-3xl md:text-4xl font-black text-white">Deal Reviews</h1>
            <p className="text-slate-400 mt-2 max-w-2xl">
              Submit a property and our review associate scores it on PHA demand, cash flow,
              property condition, and voucher waitlist — with feedback inside 48 hours.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-3xl font-black text-white">
                {quota.used} <span className="text-slate-500 text-lg">/ {quota.limit < 0 ? '∞' : quota.limit}</span>
              </div>
              <div className="text-xs text-slate-400 uppercase tracking-wide">used this month</div>
            </div>
            <Button
              asChild
              disabled={!quota.allowed}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold disabled:opacity-50"
            >
              <Link href={quota.allowed ? '/deal-review/new' : '#'}>
                <Plus className="w-4 h-4 mr-2" />
                New Submission
              </Link>
            </Button>
          </div>
        </div>

        {!quota.allowed && quota.reason === 'monthly_quota_exceeded' && (
          <Card className="bg-amber-500/10 border-amber-500/40 p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5" />
              <div className="text-sm">
                <div className="font-bold text-white">Monthly quota reached</div>
                <p className="text-slate-300">
                  You've used all {quota.limit} review slots this calendar month. Quota resets on the
                  1st of next month. Need more? Reply to any onboarding email — we can talk about a
                  custom plan.
                </p>
              </div>
            </div>
          </Card>
        )}

        {(reviews || []).length === 0 ? (
          <Card className="bg-slate-800/40 border-slate-700 p-12 text-center">
            <Award className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No deal reviews yet</h3>
            <p className="text-slate-400 mb-6 max-w-md mx-auto">
              Submit a property and get a 0-100 score on PHA demand, cash flow, property condition,
              and voucher waitlist with expert feedback in 48 hours.
            </p>
            <Button asChild className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold">
              <Link href="/deal-review/new">
                <Plus className="w-4 h-4 mr-2" />
                Submit Your First Deal
              </Link>
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {(reviews as DealReview[]).map((r) => {
              const status = STATUS_DISPLAY[r.status]
              const StatusIcon = status.icon
              return (
                <Card
                  key={r.id}
                  className="bg-slate-800/60 border-slate-700 p-5 hover:border-slate-500 transition group"
                >
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={`${status.tone} text-slate-900 text-xs`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {status.label}
                        </Badge>
                        {r.autoScore != null && (
                          <span className="text-xs text-slate-400">
                            Score: <span className="text-white font-bold">{r.autoScore}/100</span>
                          </span>
                        )}
                        {r.slaDeadline && r.status === 'NEEDS_HUMAN' && (
                          <SlaCountdown deadline={r.slaDeadline} />
                        )}
                      </div>
                      <h4 className="font-bold text-white truncate">{r.propertyAddress}</h4>
                      <p className="text-xs text-slate-400">
                        {r.city}, {r.state} {r.zipCode || ''} ·{' '}
                        {r.askingPrice ? `$${Number(r.askingPrice).toLocaleString()}` : '—'}
                      </p>
                    </div>

                    <Button asChild variant="outline" size="sm" className="border-slate-600">
                      <Link href={`/deal-review/${r.id}`}>
                        Open
                        <ArrowRight className="w-3 h-3 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────

function SlaCountdown({ deadline }: { deadline: string }) {
  const ms = new Date(deadline).getTime() - Date.now()
  const hours = Math.max(0, Math.floor(ms / 3600000))
  const tone = ms <= 0 ? 'text-rose-400' : hours < 12 ? 'text-amber-400' : 'text-slate-400'
  return (
    <span className={`text-xs ${tone} flex items-center gap-1`}>
      <Clock className="w-3 h-3" />
      {ms <= 0 ? 'SLA breached' : `${hours}h left`}
    </span>
  )
}

function UpgradePitch({ currentPlan }: { currentPlan: string }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />
      <main className="container mx-auto px-4 py-16 max-w-3xl">
        <Card className="bg-slate-800/60 border-slate-700 p-10 text-center">
          <Lock className="w-12 h-12 text-slate-500 mx-auto mb-6" />
          <h1 className="text-3xl font-black text-white mb-3">Deal Reviews are a Pro feature</h1>
          <p className="text-slate-300 mb-2 max-w-xl mx-auto">
            You're on <strong className="text-white">{currentPlan}</strong>. Pro and Elite members
            submit up to 3 deal reviews per month with a 48-hour SLA, expert scoring, and module
            recommendations on weak areas.
          </p>
          <p className="text-slate-400 mb-8 text-sm">
            One catch on one bad deal pays for the year of Pro.
          </p>
          <Button asChild size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold">
            <Link href="/funnel/pricing">
              See Pro & Elite Plans
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </Card>
      </main>
    </div>
  )
}
