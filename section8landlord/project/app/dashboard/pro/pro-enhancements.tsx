'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Award, Users, Chrome, Newspaper, ArrowRight, ShieldCheck } from 'lucide-react'
import Link from 'next/link'

interface Props {
  plan: 'PRO' | 'ELITE'
  dealReviewsUsed: number
  dealReviewsLimit: number
  communityUrl: string | null
}

/**
 * Pro/Elite-only widgets shown above the standard dashboard.
 *
 * The deal review counter uses the legacy SupportTicket fallback until Epic D
 * ships the proper DealReview model.
 */
export function ProEnhancements({ plan, dealReviewsUsed, dealReviewsLimit, communityUrl }: Props) {
  const remaining = dealReviewsLimit < 0 ? -1 : Math.max(0, dealReviewsLimit - dealReviewsUsed)
  const limitDisplay = dealReviewsLimit < 0 ? '∞' : dealReviewsLimit

  return (
    <section className="bg-slate-950">
      <div className="container mx-auto px-4 pt-6 pb-2">
        <div className="flex items-center gap-3 mb-4">
          <Badge className={plan === 'ELITE' ? 'bg-yellow-500 text-slate-900' : 'bg-cyan-500 text-slate-900'}>
            {plan} member
          </Badge>
          <span className="text-slate-400 text-sm">Your Pro features</span>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Deal Reviews */}
          <Card className="bg-slate-800/80 border-slate-700 p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <Award className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="text-xs text-slate-400">this month</span>
            </div>
            <div className="text-3xl font-black text-white mb-1">
              {dealReviewsUsed}
              <span className="text-slate-500 text-lg"> / {limitDisplay}</span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              {remaining === -1
                ? 'Unlimited deal reviews this month'
                : remaining > 0
                  ? `${remaining} expert reviews remaining (48-hour SLA)`
                  : 'Quota used. Resets next month.'}
            </p>
            <Button asChild size="sm" variant="outline" className="w-full border-slate-600">
              <Link href="/deal-review">
                Submit a Deal
                <ArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </Button>
          </Card>

          {/* Community */}
          <Card className="bg-slate-800/80 border-slate-700 p-5">
            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center mb-3">
              <Users className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-lg font-bold text-white mb-1">Pro Community</div>
            <p className="text-xs text-slate-400 mb-4">
              {communityUrl
                ? 'Deal partnerships, urgent compliance Q&A, weekly threads.'
                : 'Community link coming soon.'}
            </p>
            <Button
              asChild={!!communityUrl}
              disabled={!communityUrl}
              size="sm"
              variant="outline"
              className="w-full border-slate-600"
            >
              {communityUrl ? (
                <a href={communityUrl} target="_blank" rel="noopener noreferrer">
                  Open Community
                  <ArrowRight className="w-3 h-3 ml-1" />
                </a>
              ) : (
                <span>Coming soon</span>
              )}
            </Button>
          </Card>

          {/* Browser Extension */}
          <Card className="bg-slate-800/80 border-slate-700 p-5">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center mb-3">
              <Chrome className="w-5 h-5 text-blue-400" />
            </div>
            <div className="text-lg font-bold text-white mb-1">Browser Extension</div>
            <p className="text-xs text-slate-400 mb-4">
              Hemlane, Zillow, Redfin, Realtor.com overlays. Coming soon — Epic E.
            </p>
            <Button disabled size="sm" variant="outline" className="w-full border-slate-600">
              Activate (soon)
            </Button>
          </Card>

          {/* Monthly Market Update */}
          <Card className="bg-slate-800/80 border-slate-700 p-5">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center mb-3">
              <Newspaper className="w-5 h-5 text-amber-400" />
            </div>
            <div className="text-lg font-bold text-white mb-1">Monthly Update</div>
            <p className="text-xs text-slate-400 mb-4">
              HUD policy + voucher waitlist deltas + 3 markets to watch. Lands in your inbox each month.
            </p>
            <Button asChild size="sm" variant="outline" className="w-full border-slate-600">
              <Link href="/resources">View Archive</Link>
            </Button>
          </Card>
        </div>

        {plan === 'PRO' && (
          <Card className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/30 p-4 mb-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-yellow-400" />
                <div>
                  <div className="text-sm font-bold text-white">Switch to Elite Annual — save $167/yr</div>
                  <div className="text-xs text-slate-400">
                    Same features, locked-in price, priority deal review queue.
                  </div>
                </div>
              </div>
              <Button asChild size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold">
                <Link href="/funnel/pricing">See Elite</Link>
              </Button>
            </div>
          </Card>
        )}
      </div>
    </section>
  )
}
