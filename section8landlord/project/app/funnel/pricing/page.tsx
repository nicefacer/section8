'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  CheckCircle, 
  TrendingUp, 
  Shield,
  DollarSign,
  Award,
  Lock,
  ShieldCheck,
  X
} from 'lucide-react'
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion'
import { SmartCookieBanner } from '@/components/smart-cookie-banner'

// Simple UUID generator
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

// Get or create persistent visitor ID
function getVisitorId(): string {
  if (typeof window === 'undefined') return ''
  let visitorId = localStorage.getItem('visitorId')
  if (!visitorId) {
    visitorId = generateUUID()
    localStorage.setItem('visitorId', visitorId)
  }
  return visitorId
}

// Get or create session ID
function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  let sessionId = sessionStorage.getItem('sessionId')
  if (!sessionId) {
    sessionId = generateUUID()
    sessionStorage.setItem('sessionId', sessionId)
  }
  return sessionId
}

// Get device type
function getDeviceType(): string {
  if (typeof window === 'undefined') return 'unknown'
  const ua = navigator.userAgent
  if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet'
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'mobile'
  return 'desktop'
}

// Trust Badges Component
const TrustBadges = () => (
  <div className="flex flex-wrap items-center justify-center gap-4 mt-4">
    <div className="flex items-center gap-1 bg-slate-800/50 px-3 py-2 rounded-lg">
      <Lock className="w-4 h-4 text-green-500" />
      <span className="text-xs text-slate-300">256-bit SSL Encrypted</span>
    </div>
    <div className="flex items-center gap-1 bg-slate-800/50 px-3 py-2 rounded-lg">
      <ShieldCheck className="w-4 h-4 text-blue-500" />
      <span className="text-xs text-slate-300">Verified Secure</span>
    </div>
  </div>
)

// Bonus Card Component
const BonusCard = ({ title, value, description, icon: Icon }: any) => (
  <div className="bg-slate-800 rounded-xl p-6 border-2 border-yellow-500/30 hover:border-yellow-500/80 transition-colors">
    <div className="flex items-start gap-4 mb-3">
      <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon className="w-6 h-6 text-yellow-500" />
      </div>
      <div className="flex-1">
        <h4 className="text-xl font-bold text-white mb-1">{title}</h4>
        <Badge className="bg-yellow-500 text-slate-900 font-black">${value}</Badge>
      </div>
    </div>
    <p className="text-slate-300 text-sm">{description}</p>
  </div>
)

export default function PricingPage() {
  const [expandedBonus, setExpandedBonus] = useState<number | null>(null)
  const pageLoadTimeRef = useRef<number>(Date.now())
  const scrollPercentRef = useRef<number>(0)
  const { reportLeadConversion } = useGoogleAdsConversion()

  const price = 997
  const nextCohortPrice = 1779
  const totalBonusValue = 10455

  // Track scroll percent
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

  const bonuses = [
    {
      title: 'Full 12-Module Certification System',
      value: 2997,
      description: 'Complete step-by-step video curriculum covering market selection, property analysis, tenant screening, compliance, and scaling.',
      icon: Award
    },
    {
      title: 'Deal Calculator Software',
      value: 497,
      description: 'Analyze any property in 30 seconds. Instant cash flow projections, ROI calculations, and expense breakdowns.',
      icon: DollarSign
    },
    {
      title: 'Market Selection Spreadsheet',
      value: 597,
      description: '50 pre-ranked Section 8 markets sorted by cash flow potential, voucher demand, and investment opportunity.',
      icon: TrendingUp
    },
    {
      title: 'Property Compliance Checklist',
      value: 297,
      description: '47-point inspection guide. Pass HUD inspections on your first attempt—every time.',
      icon: CheckCircle
    },
    {
      title: 'Inspection Readiness Checklist',
      value: 297,
      description: 'Pre-inspection audit to identify issues before the government inspector arrives.',
      icon: CheckCircle
    },
    {
      title: 'Tenant Screening System',
      value: 397,
      description: 'Proven scorecard system that identifies quality tenants and eliminates eviction risks. 0% eviction rate among users.',
      icon: Shield
    },
    {
      title: 'Expert Lease & Legal Templates',
      value: 497,
      description: '50-state HUD-approved lease templates. Attorney-reviewed for maximum protection.',
      icon: Shield
    },
    {
      title: 'PHA Vetting Checklist',
      value: 297,
      description: 'Evaluate Local Housing Authority quality before investing. Find the best PHAs for cash flow.',
      icon: CheckCircle
    },
    {
      title: 'Risk Mitigation Framework',
      value: 397,
      description: 'Protect your portfolio from regulatory changes, vacancy, and unexpected expenses.',
      icon: Shield
    },
    {
      title: 'Entity Structure Diagram',
      value: 297,
      description: 'LLC setup blueprint for asset protection. Shield your properties from liability.',
      icon: Lock
    },
    {
      title: 'Seller Negotiation Scripts',
      value: 197,
      description: 'Pre-written scripts for cold calling, follow-ups, and deal structuring conversations.',
      icon: Award
    },
    {
      title: 'Off-Market Deal Templates',
      value: 297,
      description: 'Negotiation frameworks and offer structuring for below-market acquisitions.',
      icon: TrendingUp
    },
    {
      title: 'Email Follow-Up Sequences',
      value: 197,
      description: '20+ pre-written email templates for multi-step seller engagement.',
      icon: Award
    },
    {
      title: 'Insider Investor Interviews',
      value: 997,
      description: 'Learn from 7-figure portfolio owners. Exclusive strategies from investors scaling to 20+ properties.',
      icon: Award
    },
    {
      title: 'Lifetime Community Access',
      value: 1597,
      description: 'Private mastermind group with 50 serious investors. Network, share deals, collaborate on larger projects.',
      icon: Award
    }
  ]

  const handleEnrollClick = async (buttonId: string, buttonPosition: string, buttonLabel: string) => {
    reportLeadConversion()

    const visitorId = getVisitorId()
    const sessionId = getSessionId()
    const urlParams = new URLSearchParams(window.location.search)
    const timeOnPageSeconds = Math.round((Date.now() - pageLoadTimeRef.current) / 1000)

    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId,
        sessionId,
        buttonId,
        buttonLabel,
        buttonPosition,
        priceType: 'pricing',
        scrollPercent: scrollPercentRef.current,
        timeOnPageSeconds,
        deviceType: getDeviceType(),
        utmSource: urlParams.get('utm_source'),
        utmMedium: urlParams.get('utm_medium'),
        utmCampaign: urlParams.get('utm_campaign'),
      }),
    }).catch(console.error)

    const whopCheckoutUrl = 'https://whop.com/section-8-landlord-cashflow-academy-cd9c/course-e1-bcb5/'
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
    
    const finalUrl = params.toString() 
      ? `${whopCheckoutUrl}?${params.toString()}` 
      : whopCheckoutUrl
    
    window.location.href = finalUrl
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <Badge className="mb-4 bg-yellow-500 text-slate-900 text-sm px-4 py-2">
            💎 Complete Pricing & Bonus Breakdown
          </Badge>
          
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            What You're <span className="text-yellow-400">Really Getting</span><br />
            For $997
          </h1>
          
          <p className="text-xl text-slate-200 mb-4">
            Stop guessing about value. Here's every single bonus, tool, and resource included:
          </p>
          
          <div className="bg-green-900/30 border border-green-500/50 rounded-xl p-6 mb-8">
            <div className="text-2xl font-black text-white mb-2">
              💰 ${totalBonusValue.toLocaleString()} Total Value
            </div>
            <div className="text-lg text-green-400 font-bold">
              You Save ${(totalBonusValue - price).toLocaleString()} (91% Off)
            </div>
          </div>
          
          <Button
            onClick={() => handleEnrollClick('btn-hero', 'hero', 'JOIN APRIL COHORT - $997')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all mb-6"
          >
            JOIN APRIL COHORT - $997
          </Button>
          <TrustBadges />
        </div>
      </div>

      {/* Pricing Comparison */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto mb-16">
          <h2 className="text-3xl font-black text-white text-center mb-12">
            🎯 Why $997 Is The Real Investment Price
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-slate-800 rounded-xl p-8 border border-slate-700">
              <div className="text-center mb-4">
                <div className="text-slate-400 text-sm uppercase tracking-widest mb-2">Traditional Real Estate Course</div>
                <div className="text-3xl font-black text-white">$697</div>
              </div>
              <ul className="space-y-3 text-slate-300 text-sm">
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>Generic real estate videos</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>No live coaching</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>No community</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>No deal reviews</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>No tools or templates</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-b from-green-600/40 to-slate-900/80 rounded-xl p-8 border-2 border-yellow-500 relative md:-translate-y-4 shadow-2xl">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-yellow-500 text-slate-900 font-black px-4 py-2 rounded-full text-sm">
                🏆 BEST VALUE
              </div>
              <div className="text-center mb-4">
                <div className="text-yellow-400 text-sm uppercase tracking-widest mb-2 font-black">Section 8 Cashflow Academy</div>
                <div className="text-4xl font-black text-white">$997</div>
              </div>
              <ul className="space-y-3 text-slate-200 text-sm font-semibold">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Section 8 specific curriculum</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Monthly live Q&A coaching</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Private 50-person mastermind</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Personal deal reviews (48hr)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>$10,455 in tools & templates</span>
                </li>
              </ul>
            </div>

            <div className="bg-slate-800 rounded-xl p-8 border border-slate-700">
              <div className="text-center mb-4">
                <div className="text-slate-400 text-sm uppercase tracking-widest mb-2">Hiring a Real Estate Coach</div>
                <div className="text-3xl font-black text-white">$15K+</div>
              </div>
              <ul className="space-y-3 text-slate-300 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>One-on-one coaching</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>Generic strategies (not Section 8)</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>Limited time access</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Deal reviews included</span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span>Community depends on coach</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* All Bonuses Listed */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto mb-16">
          <h2 className="text-3xl font-black text-white text-center mb-4">
            📦 Your Complete Bonus Package
          </h2>
          <p className="text-center text-slate-400 mb-12">
            Every tool, template, and resource you'll use to find and close your first Section 8 deal:
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {bonuses.map((bonus, index) => (
              <BonusCard key={index} {...bonus} />
            ))}
          </div>

          <div className="mt-12 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50 rounded-xl p-8 text-center">
            <div className="text-4xl font-black text-white mb-2">
              Total Value: ${totalBonusValue.toLocaleString()}
            </div>
            <div className="text-2xl text-yellow-400 font-black mb-4">
              Your Investment: $997
            </div>
            <div className="text-xl text-green-400 font-bold">
              You Save: ${(totalBonusValue - price).toLocaleString()} (91% OFF!)
            </div>
          </div>

          <div className="mt-8 text-center">
            <Button
              onClick={() => handleEnrollClick('btn-bonuses', 'bonuses', 'CLAIM $10,455 IN BONUSES - $997')}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-lg px-12 py-8 rounded-lg shadow-xl hover:scale-105 transition-all"
            >
              CLAIM $10,455 IN BONUSES - $997
            </Button>
          </div>
        </div>
      </div>

      {/* ROI Justification */}
      <div className="container mx-auto px-4 py-16 bg-slate-800/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-black text-white text-center mb-4">
            📊 This Investment Pays For Itself
          </h2>
          <p className="text-center text-slate-400 mb-12 text-lg">
            Here's why $997 is actually cheap:
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-slate-900 rounded-xl p-8 border-2 border-green-500/30">
              <div className="text-center mb-4">
                <div className="text-5xl font-black text-green-400 mb-2">2.3</div>
                <div className="text-slate-400 text-sm uppercase tracking-widest">Months to Break Even</div>
              </div>
              <p className="text-slate-300 text-center text-sm">
                Average student's first property generates $650/month cash flow = pays off course investment in 2.3 months
              </p>
            </div>

            <div className="bg-slate-900 rounded-xl p-8 border-2 border-blue-500/30">
              <div className="text-center mb-4">
                <div className="text-5xl font-black text-blue-400 mb-2">521%</div>
                <div className="text-slate-400 text-sm uppercase tracking-widest">ROI After 12 Months</div>
              </div>
              <p className="text-slate-300 text-center text-sm">
                $997 investment → $7,800 annual cash flow from one property = 521% return
              </p>
            </div>

            <div className="bg-slate-900 rounded-xl p-8 border-2 border-purple-500/30">
              <div className="text-center mb-4">
                <div className="text-5xl font-black text-purple-400 mb-2">$10K+</div>
                <div className="text-slate-400 text-sm uppercase tracking-widest">Monthly Income Potential</div>
              </div>
              <p className="text-slate-300 text-center text-sm">
                Most 12-month students own 2-4 properties generating $2K-$4K monthly combined cash flow
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Price Lock Warning */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-red-900/50 to-orange-900/50 border-2 border-red-500/50 rounded-xl p-10">
          <h3 className="text-2xl font-black text-white text-center mb-4">
            ⚠️ April Special Expires Soon
          </h3>
          
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div className="text-center">
              <div className="text-slate-400 text-sm mb-2">APRIL COHORT</div>
              <div className="text-5xl font-black text-green-400">${price}</div>
              <div className="text-sm text-slate-400 mt-2">Limited slots • Closes when full</div>
            </div>
            <div className="text-center border-l border-slate-700">
              <div className="text-slate-400 text-sm mb-2">JUNE COHORT + FUTURE</div>
              <div className="text-5xl font-black text-red-400">${nextCohortPrice}</div>
              <div className="text-sm text-slate-400 mt-2">90+ day delay after April closes</div>
            </div>
          </div>

          <div className="bg-black/40 rounded-lg p-6 text-center">
            <p className="text-white text-lg font-bold mb-2">
              That's a ${nextCohortPrice - price} difference (180% increase)
            </p>
            <p className="text-slate-300 text-sm">
              Plus your first deal gets pushed back another 90 days. At $650/month cash flow, that's $1,950 in lost rent you'll never recover.
            </p>

            <div className="mt-8">
              <Button
                onClick={() => handleEnrollClick('btn-pricelock', 'pricelock', 'LOCK IN APRIL PRICE NOW - $997')}
                size="lg"
                className="bg-green-500 hover:bg-green-600 text-white font-black text-lg px-12 py-8 rounded-lg shadow-xl hover:scale-105 transition-all"
              >
                LOCK IN APRIL PRICE NOW - $997
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <Button
            onClick={() => handleEnrollClick('btn-final', 'final', 'SECURE MY SPOT - $997')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all mb-6"
          >
            SECURE MY SPOT - $997
          </Button>
          <TrustBadges />

          <div className="mt-8 bg-blue-900/30 border border-blue-500/30 rounded-lg p-6">
            <p className="text-slate-300 text-sm">
              <CheckCircle className="inline w-4 h-4 mr-2 text-blue-400" />
              Instant access after payment
            </p>
            <p className="text-slate-300 text-sm">
              <CheckCircle className="inline w-4 h-4 mr-2 text-blue-400" />
              90-Day Money-Back Guarantee
            </p>
            <p className="text-slate-300 text-sm">
              <CheckCircle className="inline w-4 h-4 mr-2 text-blue-400" />
              All $10,455 in bonuses included
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-700 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-slate-400 text-sm mb-6">© 2026 The Section 8 Landlord Cashflow Academy™. All rights reserved.</p>
            <p className="text-slate-500 text-xs mb-6">Results vary. Past performance doesn't guarantee future results. This is educational material only.</p>
            
            {/* Policy Links */}
            <div className="mt-4 flex justify-center gap-6 flex-wrap">
              <a href="/privacy" className="hover:text-yellow-400 transition-colors text-slate-400 text-sm">
                Privacy Policy
              </a>
              <span className="text-slate-600">•</span>
              <a href="/terms" className="hover:text-yellow-400 transition-colors text-slate-400 text-sm">
                Terms of Service
              </a>
              <span className="text-slate-600">•</span>
              <a href="/refund-policy" className="hover:text-yellow-400 transition-colors text-slate-400 text-sm">
                Refund Policy
              </a>
              <span className="text-slate-600">•</span>
              <a href="/cookie-policy" className="hover:text-yellow-400 transition-colors text-slate-400 text-sm">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Smart Cookie Banner */}
      <SmartCookieBanner />
    </div>
  )
}
