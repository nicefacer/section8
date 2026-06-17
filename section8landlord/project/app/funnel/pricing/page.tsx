'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  CheckCircle,
  TrendingUp,
  Shield,
  DollarSign,
  Award,
  Lock,
  ShieldCheck,
  X,
  Calendar,
  Users,
  RefreshCw,
} from 'lucide-react'
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion'
import { SmartCookieBanner } from '@/components/smart-cookie-banner'
import { PRICING, ADVERTISED_BONUS_VALUE, type PlanSlug } from '@/lib/pricing'

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function getVisitorId(): string {
  if (typeof window === 'undefined') return ''
  let visitorId = localStorage.getItem('visitorId')
  if (!visitorId) {
    visitorId = generateUUID()
    localStorage.setItem('visitorId', visitorId)
  }
  return visitorId
}

function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  let sessionId = sessionStorage.getItem('sessionId')
  if (!sessionId) {
    sessionId = generateUUID()
    sessionStorage.setItem('sessionId', sessionId)
  }
  return sessionId
}

function getDeviceType(): string {
  if (typeof window === 'undefined') return 'unknown'
  const ua = navigator.userAgent
  if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet'
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'mobile'
  return 'desktop'
}

const TrustBadges = () => (
  <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
    <div className="flex items-center gap-1 bg-slate-800/50 px-3 py-2 rounded-lg">
      <Lock className="w-4 h-4 text-green-500" />
      <span className="text-xs text-slate-300">256-bit SSL Encrypted</span>
    </div>
    <div className="flex items-center gap-1 bg-slate-800/50 px-3 py-2 rounded-lg">
      <ShieldCheck className="w-4 h-4 text-blue-500" />
      <span className="text-xs text-slate-300">90-Day Money-Back Guarantee</span>
    </div>
  </div>
)

// ──────────────────────────────────────────────────────────────────────────
// Plan tier card data
// ──────────────────────────────────────────────────────────────────────────

interface TierFeature {
  label: string
  included: boolean
}

interface TierCard {
  plan: PlanSlug
  name: string
  emoji: string
  priceDisplay: string
  priceSubtext: string
  ctaLabel: string
  highlight?: boolean
  badge?: string
  features: TierFeature[]
}

const TIERS: TierCard[] = [
  {
    plan: 'FREE',
    name: 'Free',
    emoji: '🎁',
    priceDisplay: '$0',
    priceSubtext: 'Forever — no card required',
    ctaLabel: 'Start Free Now',
    features: [
      { label: 'Module 1: Section 8 Foundations', included: true },
      { label: 'Deal Calculator (read-only preview)', included: true },
      { label: 'Email tips & free training', included: true },
      { label: 'Full course (Modules 2–12)', included: false },
      { label: 'Save deals + sensitivity analysis', included: false },
      { label: 'Deal reviews', included: false },
      { label: 'Community access', included: false },
      { label: 'Browser extension', included: false },
    ],
  },
  {
    plan: 'STANDARD',
    name: 'Standard',
    emoji: '📚',
    priceDisplay: `$${PRICING.STANDARD.toLocaleString()}`,
    priceSubtext: 'One-time payment — lifetime course access',
    ctaLabel: 'Get Lifetime Access',
    features: [
      { label: 'Full 12-module curriculum', included: true },
      { label: 'Deal Calculator (full save + export)', included: true },
      { label: 'Deal Engine (50-state property search)', included: true },
      { label: 'Portfolio submission system', included: true },
      { label: '90-day implementation tracker', included: true },
      { label: 'Recurring deal reviews', included: false },
      { label: 'Pro community + monthly market updates', included: false },
      { label: 'Browser extension (Hemlane/Zillow)', included: false },
    ],
  },
  {
    plan: 'PRO',
    name: 'Pro',
    emoji: '🚀',
    priceDisplay: `$${PRICING.PRO_MONTHLY}`,
    priceSubtext: 'per month — cancel anytime',
    ctaLabel: 'Start Pro Monthly',
    highlight: true,
    badge: 'MOST POPULAR',
    features: [
      { label: 'Everything in Standard', included: true },
      { label: '3 expert deal reviews per month (48-hour SLA)', included: true },
      { label: 'Monthly market updates (HUD policy + voucher data)', included: true },
      { label: 'Private community (deal partners + Q&A)', included: true },
      { label: 'Browser extension on Hemlane, Zillow, Redfin, Realtor.com', included: true },
      { label: 'Pre-recorded "live" Q&A access + replay archive', included: true },
      { label: 'LIHTC + Workforce Housing modules (added quarterly)', included: true },
      { label: '— Save $167/yr by switching to Elite annual →', included: true },
    ],
  },
  {
    plan: 'ELITE',
    name: 'Elite Annual',
    emoji: '🏆',
    priceDisplay: `$${PRICING.ELITE_ANNUAL.toLocaleString()}`,
    priceSubtext: `per year ≈ $${PRICING.ELITE_MONTHLY_EQUIVALENT}/mo — save $167`,
    ctaLabel: 'Lock In Elite Annual',
    badge: 'BEST VALUE',
    features: [
      { label: 'Everything in Pro', included: true },
      { label: 'Prepaid 12 months (save $167 vs monthly)', included: true },
      { label: 'Priority deal review queue', included: true },
      { label: 'Annual Section 8 portfolio strategy session', included: true },
      { label: 'Beta access to new tools (compliance audit, etc.)', included: true },
      { label: 'Founder-tier community badge', included: true },
      { label: 'Locked-in price for renewal', included: true },
      { label: 'Browser extension on all supported sites', included: true },
    ],
  },
]

// ──────────────────────────────────────────────────────────────────────────
// Page
// ──────────────────────────────────────────────────────────────────────────

export default function PricingPage() {
  const pageLoadTimeRef = useRef<number>(Date.now())
  const scrollPercentRef = useRef<number>(0)
  const { reportLeadConversion } = useGoogleAdsConversion()
  const [loadingPlan, setLoadingPlan] = useState<PlanSlug | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleScroll = () => {
      const scrollPercent = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      )
      scrollPercentRef.current = scrollPercent
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('scroll', handleScroll, { passive: true })
      return () => window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleCheckout = async (plan: PlanSlug, buttonId: string, buttonPosition: string) => {
    setError(null)
    setLoadingPlan(plan)

    try {
      reportLeadConversion()

      const visitorId = getVisitorId()
      const sessionId = getSessionId()
      const urlParams = new URLSearchParams(window.location.search)
      const timeOnPageSeconds = Math.round((Date.now() - pageLoadTimeRef.current) / 1000)

      // Fire-and-forget analytics tracking
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId,
          sessionId,
          buttonId,
          buttonLabel: `${plan} CTA`,
          buttonPosition,
          priceType: plan.toLowerCase(),
          scrollPercent: scrollPercentRef.current,
          timeOnPageSeconds,
          deviceType: getDeviceType(),
          utmSource: urlParams.get('utm_source'),
          utmMedium: urlParams.get('utm_medium'),
          utmCampaign: urlParams.get('utm_campaign'),
        }),
      }).catch(() => {})

      // Fetch the Whop URL from the server (keeps URLs server-side)
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (!data.success || !data.url) {
        setError(data.error || 'Checkout temporarily unavailable. Please try again or email support.')
        setLoadingPlan(null)
        return
      }

      // Pass through tracking params on redirect
      const params = new URLSearchParams()
      const utmSource = urlParams.get('utm_source')
      const utmMedium = urlParams.get('utm_medium')
      const utmCampaign = urlParams.get('utm_campaign')
      const referralCode = urlParams.get('ref') || urlParams.get('referral')

      if (utmSource) params.set('utm_source', utmSource)
      if (utmMedium) params.set('utm_medium', utmMedium)
      if (utmCampaign) params.set('utm_campaign', utmCampaign)
      if (referralCode) params.set('ref', referralCode)
      if (visitorId) params.set('visitor_id', visitorId)
      if (sessionId) params.set('session_id', sessionId)

      const finalUrl =
        data.url.startsWith('/') || params.toString() === ''
          ? data.url
          : `${data.url}${data.url.includes('?') ? '&' : '?'}${params.toString()}`

      window.location.href = finalUrl
    } catch (e: any) {
      console.error(e)
      setError('Something went wrong starting checkout. Please try again.')
      setLoadingPlan(null)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto text-center mb-12">
          <Badge className="mb-4 bg-yellow-500 text-slate-900 text-sm px-4 py-2">
            💎 Choose The Plan That Fits Your Investing Speed
          </Badge>

          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            Build Your Section 8 Portfolio.<br />
            <span className="text-yellow-400">One Membership At a Time.</span>
          </h1>

          <p className="text-xl text-slate-200 mb-4 max-w-3xl mx-auto">
            Free training to learn the basics. Standard for the full curriculum. Pro & Elite for ongoing
            deal reviews, the browser extension, and the community.
          </p>
        </div>
      </div>

      {/* ── 4-Tier Grid ────────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TIERS.map((tier) => {
              const isHighlighted = tier.highlight
              const cardClass = isHighlighted
                ? 'bg-gradient-to-b from-green-600/30 to-slate-900/80 border-2 border-yellow-500 shadow-2xl lg:-translate-y-4'
                : 'bg-slate-800 border border-slate-700 hover:border-slate-500 transition-colors'

              const isLoading = loadingPlan === tier.plan

              return (
                <Card key={tier.plan} className={`relative rounded-xl p-6 ${cardClass}`}>
                  {tier.badge && (
                    <div
                      className={`absolute -top-4 left-1/2 -translate-x-1/2 ${
                        tier.plan === 'PRO' ? 'bg-yellow-500' : 'bg-green-500'
                      } text-slate-900 font-black px-3 py-1.5 rounded-full text-xs whitespace-nowrap`}
                    >
                      {tier.badge}
                    </div>
                  )}

                  <div className="text-center mb-6">
                    <div className="text-4xl mb-2">{tier.emoji}</div>
                    <div className="text-yellow-400 text-xs uppercase tracking-widest mb-1 font-bold">
                      {tier.name}
                    </div>
                    <div className="text-4xl font-black text-white">{tier.priceDisplay}</div>
                    <div className="text-xs text-slate-400 mt-2 min-h-[2rem]">{tier.priceSubtext}</div>
                  </div>

                  <ul className="space-y-3 text-sm mb-6 min-h-[16rem]">
                    {tier.features.map((f, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        {f.included ? (
                          <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        ) : (
                          <X className="w-4 h-4 text-red-500/70 mt-0.5 flex-shrink-0" />
                        )}
                        <span className={f.included ? 'text-slate-100' : 'text-slate-500 line-through'}>
                          {f.label}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() =>
                      handleCheckout(tier.plan, `btn-tier-${tier.plan.toLowerCase()}`, 'tier_grid')
                    }
                    disabled={isLoading}
                    size="lg"
                    className={`w-full font-black ${
                      isHighlighted
                        ? 'bg-yellow-500 hover:bg-yellow-600 text-slate-900'
                        : tier.plan === 'FREE'
                          ? 'bg-blue-600 hover:bg-blue-500 text-white'
                          : 'bg-slate-700 hover:bg-slate-600 text-white'
                    }`}
                  >
                    {isLoading ? 'Redirecting…' : tier.ctaLabel}
                  </Button>

                  {tier.plan === 'STANDARD' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleCheckout('STANDARD_3X', 'btn-tier-standard-3x', 'tier_grid_3x')
                      }
                      className="mt-3 w-full text-xs text-slate-300 hover:text-yellow-400 underline underline-offset-2 transition-colors"
                    >
                      Or pay 3 × ${PRICING.STANDARD_3X} (total ${PRICING.STANDARD_3X_TOTAL.toLocaleString()})
                    </button>
                  )}
                </Card>
              )
            })}
          </div>

          {error && (
            <div className="mt-8 max-w-2xl mx-auto bg-red-900/40 border border-red-500/40 rounded-lg p-4 text-center text-sm text-red-200">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* ── Why Pro/Elite is the right choice ──────────────────────────── */}
      <div className="container mx-auto px-4 py-16 bg-slate-800/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-black text-white text-center mb-4">
            🚀 Why Most Serious Investors Pick Pro or Elite
          </h2>
          <p className="text-center text-slate-300 mb-12 max-w-3xl mx-auto">
            Section 8 rules change every year. PHA payment standards reset annually. Voucher waitlists shift
            quarterly. Standard gives you the foundation. <span className="text-yellow-400 font-bold">Pro and Elite keep you current — and keep the deals flowing.</span>
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-slate-900 rounded-xl p-8 border-2 border-green-500/30">
              <Calendar className="w-10 h-10 text-green-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Updated Monthly</h3>
              <p className="text-slate-300 text-sm">
                Voucher data, PHA contacts, and policy changes refreshed every month. No outdated playbooks.
              </p>
            </div>

            <div className="bg-slate-900 rounded-xl p-8 border-2 border-blue-500/30">
              <Award className="w-10 h-10 text-blue-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">3 Deal Reviews / Month</h3>
              <p className="text-slate-300 text-sm">
                Submit a property, get expert review within 48 hours with deal score, risks, and a
                recommended next step.
              </p>
            </div>

            <div className="bg-slate-900 rounded-xl p-8 border-2 border-purple-500/30">
              <Users className="w-10 h-10 text-purple-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Private Community</h3>
              <p className="text-slate-300 text-sm">
                Deal partnerships, urgent compliance questions, and a network of investors scaling Section 8
                portfolios.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bonus value reminder ──────────────────────────────────────── */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50 rounded-xl p-10 text-center">
          <Badge className="mb-4 bg-yellow-500 text-slate-900">Standard, Pro & Elite all include</Badge>
          <div className="text-3xl font-black text-white mb-2">
            ${ADVERTISED_BONUS_VALUE.toLocaleString()} in tools, templates & bonuses
          </div>
          <p className="text-slate-200 max-w-2xl mx-auto">
            Deal Calculator, 50-market spreadsheet, 47-point HUD checklist, lease templates, tenant screening
            scorecards, and 12 hours of expert investor interviews — included on every paid tier.
          </p>
        </div>
      </div>

      {/* ── Guarantee ─────────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto bg-green-900/20 border-2 border-green-500/40 rounded-xl p-10 text-center">
          <Shield className="w-12 h-12 text-green-400 mx-auto mb-4" />
          <h3 className="text-2xl font-black text-white mb-3">90-Day "First Deal or Refund" Guarantee</h3>
          <p className="text-slate-300">
            Complete the curriculum and submit your work within 90 days. Don't get a deal? Email support and
            we refund 100% — no questions, no fine print.
          </p>
          <div className="mt-6">
            <Button
              onClick={() => handleCheckout('PRO', 'btn-final', 'final_cta')}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-lg px-12 py-7 rounded-lg"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Start Pro Monthly — ${PRICING.PRO_MONTHLY}/mo
            </Button>
          </div>
          <TrustBadges />
        </div>
      </div>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <div className="border-t border-slate-700 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-slate-400 text-sm mb-6">
              © 2026 The Section 8 Landlord Cashflow Academy™. All rights reserved.
            </p>
            <p className="text-slate-500 text-xs mb-6">
              Results vary. Past performance doesn't guarantee future results. This is educational material only.
            </p>
            <div className="mt-4 flex justify-center gap-6 flex-wrap text-sm">
              <a href="/privacy" className="hover:text-yellow-400 transition-colors text-slate-400">
                Privacy Policy
              </a>
              <span className="text-slate-600">•</span>
              <a href="/terms" className="hover:text-yellow-400 transition-colors text-slate-400">
                Terms of Service
              </a>
              <span className="text-slate-600">•</span>
              <a href="/refund-policy" className="hover:text-yellow-400 transition-colors text-slate-400">
                Refund Policy
              </a>
              <span className="text-slate-600">•</span>
              <a href="/cookie-policy" className="hover:text-yellow-400 transition-colors text-slate-400">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>

      <SmartCookieBanner />
    </div>
  )
}
