'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, TrendingUp, Shield, DollarSign, Award, User, BadgeCheck, Users, Star, FileText } from 'lucide-react'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { LeadCapturePopup } from '@/components/lead-capture-popup'
import { ExitIntentPopup } from '@/components/exit-intent-popup'
import { PageTracker } from '@/components/page-tracker'
import { SmartCookieBanner } from '@/components/smart-cookie-banner'
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion'

export default function LandingPage() {
  const router = useRouter()
  const { reportLeadConversion } = useGoogleAdsConversion()

  // Capture gclid and UTM parameters on landing page load and persist them
  useEffect(() => {
    if (typeof window === 'undefined') return
    const urlParams = new URLSearchParams(window.location.search)
    const gclid = urlParams.get('gclid')
    const gbraid = urlParams.get('gbraid')
    const wbraid = urlParams.get('wbraid')
    const utm_source = urlParams.get('utm_source')
    const utm_medium = urlParams.get('utm_medium')
    const utm_campaign = urlParams.get('utm_campaign')
    const utm_content = urlParams.get('utm_content')
    const utm_term = urlParams.get('utm_term')

    // Only store if we have at least one tracking parameter
    if (gclid || gbraid || wbraid || utm_source || utm_medium || utm_campaign) {
      const trackingData = {
        gclid, gbraid, wbraid,
        utm_source, utm_medium, utm_campaign, utm_content, utm_term,
        landingUrl: window.location.href,
        timestamp: Date.now(),
      }
      localStorage.setItem('s8_tracking', JSON.stringify(trackingData))
      console.log('📊 Tracking data captured on landing page:', trackingData)
    }
  }, [])

  const handleCtaClick = async () => {
    // Report Google Ads conversion for button click
    reportLeadConversion()
    
    // Navigate to sales page with slight delay to allow conversion to be recorded
    setTimeout(() => {
      router.push('/funnel/sales')
    }, 100)
  }

  return (
    <>
      {/* Page Analytics Tracker */}
      <PageTracker pageType="landing" />
      
      {/* Lead Capture and Exit Intent popups disabled for Google Ads compliance */}
      {/* <LeadCapturePopup scrollThreshold={5} delayMs={500} /> */}
      {/* <ExitIntentPopup /> */}
      
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto text-center">
          {/* Risk Disclaimer - Above the fold for Google Ads compliance */}
          <div className="text-xs text-slate-400 text-center mb-4 max-w-2xl mx-auto">
            *Results not typical. Real estate investing involves risk including loss of capital. 
            Not affiliated with HUD or any government housing program.
          </div>
          
          {/* Trust Signals */}
          <div className="flex justify-center items-center gap-4 mb-6">
            <div className="flex items-center gap-1">
              <Shield className="w-4 h-4 text-green-400" />
              <span className="text-xs text-slate-400">Secure Checkout</span>
            </div>
            <div className="flex items-center gap-1">
              <BadgeCheck className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-slate-400">Verified Business</span>
            </div>
          </div>
          
          {/* Pre-Headline */}
          <div className="inline-block bg-yellow-500 text-slate-900 px-6 py-2 rounded-full font-bold text-sm mb-6 animate-pulse">
            ⚡ SECTION 8 REAL ESTATE EDUCATION
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            How Some Investors Are Building<br />
            <span className="text-yellow-400">Supplemental Income</span><br />
            With Section 8 Properties
          </h1>

          {/* Sub-Headline */}
          <p className="text-xl md:text-2xl text-slate-200 mb-8 font-medium">
            Learn a real estate strategy that may help reduce vacancy concerns 
            and potentially provide more predictable rental income*
          </p>
          <p className="text-xs text-slate-400 mb-4">*Individual results vary. Investing involves risk.</p>

          {/* Social Proof */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-10 text-white">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 border-2 border-white flex items-center justify-center text-xs font-bold">
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <span className="text-sm font-semibold">800+ Students Certified</span>
            </div>
            <div className="hidden md:block w-px h-8 bg-slate-500" />
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
              <span className="text-sm font-semibold">Course Completion Certificate</span>
            </div>
          </div>

          {/* CTA Button */}
          <Button
            onClick={() => router.push('/funnel/sales')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-lg sm:text-xl px-8 sm:px-12 py-6 sm:py-8 rounded-lg shadow-2xl transform hover:scale-105 transition-all mb-4 w-full sm:w-auto"
          >
            YES! SHOW ME HOW THIS WORKS →
          </Button>
          
          <p className="text-slate-400 text-sm font-semibold mb-3">
            🔒 90-Day Course Satisfaction Guarantee
          </p>
          
          {/* What's Included */}
          <div className="bg-slate-800/50 rounded-lg p-4 mb-6 max-w-md mx-auto">
            <p className="text-white font-bold mb-2">What's Included:</p>
            <ul className="text-slate-300 text-sm space-y-1 text-left">
              <li>✓ 45+ Step-by-Step Video Training</li>
              <li>✓ Deal Calculator & 10+ Tool Templates</li>
              <li>✓ Private Community Access</li>
              <li>✓ Monthly Coaching Calls</li>
              <li>✓ Deals Reviews Support</li>
              <li>✓ 24/7 Superior Support</li>
              <li>✓ Access to Dashboard Forever</li>
            </ul>
          </div>
          
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 max-w-2xl mx-auto">
            <p className="text-yellow-500 font-bold text-sm mb-1">⚠️ Important Notice:</p>
            <p className="text-slate-300 text-sm">
              This is a comprehensive educational program, not a $97 Udemy course. 
              Program fee: <span className="font-bold text-white">$997</span>
            </p>
          </div>
          <p className="text-slate-400 text-xs mt-1">
            No credit card required to watch presentation
          </p>
          
          {/* Investment Risk Warning */}
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3 max-w-2xl mx-auto mt-4">
            <p className="text-red-400 text-xs">
              ⚠️ <strong>RISK DISCLOSURE:</strong> Real estate investing involves substantial risk, including loss of principal. 
              Past performance does not guarantee future results. Results shown are not typical.
            </p>
          </div>
        </div>
      </div>

      {/* 3-Step Blueprint Section - CLARITY GAP */}
      <div className="bg-slate-900 py-20 border-y border-slate-700">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white">
              The Simple <span className="text-yellow-500">3-Step Blueprint</span>
            </h2>
            <p className="text-xl text-slate-300">
              Forget the paperwork nightmares. We've simplified the government process into a repeatable system anyone can follow.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 relative hover:border-yellow-500/50 transition-colors">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-yellow-500 text-slate-900 font-bold w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-lg">1</div>
              <h3 className="text-2xl font-bold text-white mb-4 mt-4 text-center">Acquire</h3>
              <p className="text-slate-400 text-center">
                Use our "Invisible Deal Finder" to locate properties that qualify for high Section 8 vouchers, often for pennies on the dollar.
              </p>
            </div>
            <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 relative hover:border-yellow-500/50 transition-colors">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-yellow-500 text-slate-900 font-bold w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-lg">2</div>
              <h3 className="text-2xl font-bold text-white mb-4 mt-4 text-center">Approve</h3>
              <p className="text-slate-400 text-center">
                Pass inspection on the first try using our "Compliance Checklist." We show you exactly what inspectors look for.
              </p>
            </div>
            <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 relative hover:border-yellow-500/50 transition-colors">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-yellow-500 text-slate-900 font-bold w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-lg">3</div>
              <h3 className="text-2xl font-bold text-white mb-4 mt-4 text-center">Automate</h3>
              <p className="text-slate-400 text-center">
                Plug in the government direct deposit. Rent shows up in your account on the 1st of every month like clockwork.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Instructor/Authority Section - Portfolio Proof */}
      <div className="bg-slate-800 py-20">
        <div className="container mx-auto px-4">
          {/* Why Avatar Explanation */}
          <div className="max-w-4xl mx-auto mb-12 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6">
            <h3 className="text-xl font-bold text-yellow-500 mb-3 flex items-center gap-2">
              <Shield className="w-6 h-6" />
              Why Am I Using an Avatar?
            </h3>
            <p className="text-slate-300 leading-relaxed">
              Fair question. I own 50+ Section 8 units across multiple states. If I put my face online, I'd have tenants Googling me, competitors tracking my moves, and privacy concerns with my portfolio. <span className="text-white font-semibold">I let my results speak for themselves.</span> The properties, the numbers, and the student results below are 100% real.
            </p>
          </div>

          {/* Achievement Badges */}
          <div className="max-w-5xl mx-auto mb-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 text-center">
                <div className="text-yellow-500 font-black text-3xl mb-2">50+</div>
                <div className="text-slate-400 text-sm">Section 8 Units Owned</div>
              </div>
              <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 text-center">
                <div className="text-yellow-500 font-black text-3xl mb-2">$17M+</div>
                <div className="text-slate-400 text-sm">Portfolio Value</div>
              </div>
              <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 text-center">
                <div className="text-yellow-500 font-black text-3xl mb-2">800+</div>
                <div className="text-slate-400 text-sm">Students Trained</div>
              </div>
              <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 text-center">
                <div className="text-yellow-500 font-black text-3xl mb-2">92%</div>
                <div className="text-slate-400 text-sm">Occupancy Rate</div>
              </div>
            </div>
          </div>

          {/* Portfolio Showcase */}
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4">
              Example Properties From a <span className="text-yellow-500">Section 8 Portfolio</span>
            </h2>
            <p className="text-center text-slate-400 mb-2 text-lg">
              Sample deals showing actual transaction details (city-level for privacy).
            </p>
            <p className="text-center text-yellow-500/80 text-xs mb-10">
              *Cash flow figures represent specific properties and circumstances. Your results will vary based on market, financing, and other factors.
            </p>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {/* Property 1 */}
              <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700 hover:border-yellow-500/50 transition-all">
                <div className="aspect-video bg-slate-800 relative">
                  <Image
                    src="/houses/Cleveland Duplex.png"
                    alt="Cleveland Duplex"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-green-600">100% Occupied</Badge>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-white text-lg">Cleveland Duplex</h4>
                      <p className="text-sm text-slate-400">Cleveland, OH</p>
                    </div>
                    <Badge variant="outline" className="text-yellow-500">Section 8</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Purchase:</span>
                      <span className="text-white font-semibold">$127,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Monthly Rent:</span>
                      <span className="text-white font-semibold">$1,675</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-700 pt-2">
                      <span className="text-slate-400">Cash Flow:</span>
                      <span className="text-green-500 font-bold">$600/mo</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Property 2 */}
              <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700 hover:border-yellow-500/50 transition-all">
                <div className="aspect-video bg-slate-800 relative">
                  <Image
                    src="/houses/Atlanta Single-Family.png"
                    alt="Atlanta Single-Family"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-green-600">100% Occupied</Badge>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-white text-lg">Atlanta Single-Family</h4>
                      <p className="text-sm text-slate-400">Atlanta, GA</p>
                    </div>
                    <Badge variant="outline" className="text-yellow-500">Section 8</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Purchase:</span>
                      <span className="text-white font-semibold">$145,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Monthly Rent:</span>
                      <span className="text-white font-semibold">$1,450</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-700 pt-2">
                      <span className="text-slate-400">Cash Flow:</span>
                      <span className="text-green-500 font-bold">$750/mo</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Property 3 */}
              <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700 hover:border-yellow-500/50 transition-all">
                <div className="aspect-video bg-slate-800 relative">
                  <Image
                    src="/houses/Midwest Triplex.png"
                    alt="Midwest Triplex"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-green-600">100% Occupied</Badge>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-white text-lg">Midwest Triplex</h4>
                      <p className="text-sm text-slate-400">Columbus, OH</p>
                    </div>
                    <Badge variant="outline" className="text-yellow-500">Section 8</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Purchase:</span>
                      <span className="text-white font-semibold">$210,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Monthly Rent:</span>
                      <span className="text-white font-semibold">$2,020</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-700 pt-2">
                      <span className="text-slate-400">Cash Flow:</span>
                      <span className="text-green-500 font-bold">$1,200/mo</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Property 4 */}
              <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700 hover:border-yellow-500/50 transition-all">
                <div className="aspect-video bg-slate-800 relative">
                  <Image
                    src="/houses/Midwest Quadplex.webp"
                    alt="Midwest Quadplex"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-green-600">100% Occupied</Badge>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-white text-lg">Midwest Quadplex</h4>
                      <p className="text-sm text-slate-400">Dayton, OH</p>
                    </div>
                    <Badge variant="outline" className="text-yellow-500">Section 8</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Purchase:</span>
                      <span className="text-white font-semibold">$120,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Monthly Rent:</span>
                      <span className="text-white font-semibold">$2,350</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-700 pt-2">
                      <span className="text-slate-400">Cash Flow:</span>
                      <span className="text-green-500 font-bold">$1,300/mo</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Property 5 */}
              <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700 hover:border-yellow-500/50 transition-all">
                <div className="aspect-video bg-slate-800 relative">
                  <Image
                    src="/houses/Ohio Two-Triplex.webp"
                    alt="Ohio Two-Triplex"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-green-600">100% Occupied</Badge>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-white text-lg">Ohio Two-Triplex</h4>
                      <p className="text-sm text-slate-400">Akron, OH</p>
                    </div>
                    <Badge variant="outline" className="text-yellow-500">Section 8</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Purchase:</span>
                      <span className="text-white font-semibold">$395,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Monthly Rent:</span>
                      <span className="text-white font-semibold">$4,200</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-700 pt-2">
                      <span className="text-slate-400">Cash Flow:</span>
                      <span className="text-green-500 font-bold">$3,000/mo</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Property 6 */}
              <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700 hover:border-yellow-500/50 transition-all">
                <div className="aspect-video bg-slate-800 relative">
                  <Image
                    src="/houses/Ohio Triplex.webp"
                    alt="Ohio Triplex"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-green-600">100% Occupied</Badge>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-white text-lg">Ohio Triplex</h4>
                      <p className="text-sm text-slate-400">Toledo, OH</p>
                    </div>
                    <Badge variant="outline" className="text-yellow-500">Section 8</Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Purchase:</span>
                      <span className="text-white font-semibold">$195,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Monthly Rent:</span>
                      <span className="text-white font-semibold">$2,200</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-700 pt-2">
                      <span className="text-slate-400">Cash Flow:</span>
                      <span className="text-green-500 font-bold">$1,000/mo</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Documentation Proof */}
            <div className="bg-slate-900 rounded-xl p-8 border border-yellow-500/30">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">
                📋 Documentation Overload (Because You Deserve Proof)
              </h3>
              <p className="text-center text-slate-400 mb-6 text-sm italic">
                * These are sample documents, you will learn more about them in your dashboard
              </p>
              <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                <div className="text-center">
                  <div className="aspect-[3/4] bg-slate-800 rounded-lg mb-3 overflow-hidden border border-slate-700 relative">
                    <Image
                      src="/houses/Sample Closing Disclosure.jpg"
                      alt="Sample Closing Disclosure"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <p className="text-sm text-slate-400">Sample HUD-1 Settlement form</p>
                </div>
                <div className="text-center">
                  <div className="aspect-[3/4] bg-slate-800 rounded-lg mb-3 overflow-hidden border border-slate-700 relative">
                    <Image
                      src="/houses/Sample HUD Voucher Approval letter.png"
                      alt="HUD Voucher Approval Letter"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <p className="text-sm text-slate-400">Sample Government approval letter</p>
                </div>
              </div>
            </div>

            {/* CTA Button Before Dashboard */}
            <div className="mt-12 text-center">
              <Button
                onClick={() => router.push('/funnel/sales')}
                size="lg"
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-xl px-12 py-7 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
              >
                I'M READY - SHOW ME THE SYSTEM →
              </Button>
              <p className="text-slate-300 text-sm font-semibold mt-4">
                🔒 90-Day Course Satisfaction Guarantee
              </p>
            </div>

            {/* Student Portfolio Dashboard */}
            <div className="mt-12 bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-xl p-8 border border-blue-500/30">
              <h3 className="text-2xl font-bold text-white mb-3 text-center">
                🎓 Example Student Portfolio
              </h3>
              <p className="text-center text-yellow-500 font-semibold mb-2">
                One student's portfolio after 18 months*
              </p>
              <p className="text-center text-slate-400 text-xs mb-6">
                *This represents one student's results. Results are NOT typical and vary significantly.
              </p>
              <div className="bg-slate-900/50 rounded-lg p-6 backdrop-blur-sm">
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
                    <div className="text-sm text-slate-400 mb-1">Property 1 - Detroit SFR</div>
                    <div className="flex justify-between">
                      <span className="text-white">$89,000</span>
                      <span className="text-green-500 font-semibold">$725/mo</span>
                    </div>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
                    <div className="text-sm text-slate-400 mb-1">Property 2 - Cleveland Duplex</div>
                    <div className="flex justify-between">
                      <span className="text-white">$135,000</span>
                      <span className="text-green-500 font-semibold">$950/mo</span>
                    </div>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
                    <div className="text-sm text-slate-400 mb-1">Property 3 - Indianapolis SFR</div>
                    <div className="flex justify-between">
                      <span className="text-white">$78,000</span>
                      <span className="text-green-500 font-semibold">$650/mo</span>
                    </div>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
                    <div className="text-sm text-slate-400 mb-1">Property 4 - Toledo Triplex</div>
                    <div className="flex justify-between">
                      <span className="text-white">$185,000</span>
                      <span className="text-green-500 font-semibold">$1,200/mo</span>
                    </div>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
                    <div className="text-sm text-slate-400 mb-1">Property 5 - Memphis SFR</div>
                    <div className="flex justify-between">
                      <span className="text-white">$95,000</span>
                      <span className="text-green-500 font-semibold">$800/mo</span>
                    </div>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded border border-slate-700">
                    <div className="text-sm text-slate-400 mb-1">Property 6 - Akron Duplex</div>
                    <div className="flex justify-between">
                      <span className="text-white">$142,000</span>
                      <span className="text-green-500 font-semibold">$1,100/mo</span>
                    </div>
                  </div>
                </div>
                <div className="border-t border-slate-700 pt-4 flex justify-between items-center">
                  <div>
                    <div className="text-slate-400 text-sm">Total Investment</div>
                    <div className="text-white font-bold text-2xl">$724,000</div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400 text-sm">Monthly Cash Flow</div>
                    <div className="text-green-500 font-black text-3xl">$5,425</div>
                  </div>
                </div>
                <p className="text-center text-xs text-slate-500 mt-4">
                  Example from one student • Names and addresses anonymized • <strong>Results NOT typical</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Who This ISN'T For Section */}
      <div className="bg-gradient-to-b from-red-900/20 to-slate-900 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-slate-900 border-2 border-red-500/50 rounded-2xl p-10">
              <h2 className="text-3xl md:text-4xl font-black text-white text-center mb-4">
                🚨 Brutal Honesty: This <span className="text-red-500">ISN'T</span> For You If...
              </h2>
              <p className="text-center text-slate-400 mb-10 text-lg">
                We turn away more people than we accept. Here's who should NOT enroll:
              </p>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-800 border border-red-500/30 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-red-500 text-3xl font-black">❌</div>
                    <div>
                      <h4 className="text-white font-bold text-lg mb-2">You're looking for "get rich quick"</h4>
                      <p className="text-slate-400 text-sm">
                        This is a real business. It takes 60-90 days to acquire your first property, 12-18 months to build serious cash flow. No shortcuts.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800 border border-red-500/30 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-red-500 text-3xl font-black">❌</div>
                    <div>
                      <h4 className="text-white font-bold text-lg mb-2">You have less than $10K saved</h4>
                      <p className="text-slate-400 text-sm">
                        Most students start with $15K-$30K. If you're broke, focus on earning capital first. We can't help you without investment funds.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800 border border-red-500/30 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-red-500 text-3xl font-black">❌</div>
                    <div>
                      <h4 className="text-white font-bold text-lg mb-2">You're terrified of paperwork</h4>
                      <p className="text-slate-400 text-sm">
                        Section 8 requires HUD forms, lease agreements, and inspections. We simplify it, but if documents give you anxiety, this isn't for you.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800 border border-red-500/30 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-red-500 text-3xl font-black">❌</div>
                    <div>
                      <h4 className="text-white font-bold text-lg mb-2">You expect to avoid tenants entirely</h4>
                      <p className="text-slate-400 text-sm">
                        Section 8 tenants are often great, but they're still people. If you want zero human interaction, buy stocks instead.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800 border border-red-500/30 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-red-500 text-3xl font-black">❌</div>
                    <div>
                      <h4 className="text-white font-bold text-lg mb-2">You can't invest 5-10 hours/week for 90 days</h4>
                      <p className="text-slate-400 text-sm">
                        Finding your first deal requires market research, property analysis, and due diligence. If you can't carve out time, you'll fail.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-800 border border-red-500/30 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-red-500 text-3xl font-black">❌</div>
                    <div>
                      <h4 className="text-white font-bold text-lg mb-2">You won't follow instructions</h4>
                      <p className="text-slate-400 text-sm">
                        This system works if you execute it as taught. If you're the type to "do your own thing," you'll waste your money and our time.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-6 text-center">
                <p className="text-green-400 font-bold text-xl mb-2">Still reading? Good.</p>
                <p className="text-white text-lg">
                  That means you're serious. You're not looking for easy—you're looking for <span className="font-black">proven</span>. 
                  That's exactly who we want in our cohort.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Button Before Qualifying Questions */}
      <div className="bg-slate-900 py-12">
        <div className="container mx-auto px-4 text-center">
          <Button
            onClick={handleCtaClick}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-xl px-12 py-7 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
          >
            I'M READY - SHOW ME THE SYSTEM →
          </Button>
          <p className="text-slate-300 text-sm font-semibold mt-4">
            🔒 90-Day Course Satisfaction Guarantee
          </p>
        </div>
      </div>

      {/* Qualifying Questions Section */}
      <div className="bg-slate-800 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-12">
              Is This For You? Answer These Questions:
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              {[
                {
                  icon: <DollarSign className="w-8 h-8" />,
                  question: "Want to keep your job AND potentially build supplemental income?",
                  answer: "Many Section 8 landlords manage their properties part-time while maintaining their careers. Results vary based on market, capital, and effort."
                },
                {
                  icon: <Shield className="w-8 h-8" />,
                  question: "Worried about tenant screening challenges?",
                  answer: "We teach tenant screening best practices. Many Section 8 tenants are working professionals, though individual experiences vary."
                },
                {
                  icon: <TrendingUp className="w-8 h-8" />,
                  question: "Concerned about vacancy periods?",
                  answer: "Section 8 programs historically have strong demand. Government-assisted rent payments can provide more predictability, though vacancies can still occur."
                },
                {
                  icon: <CheckCircle className="w-8 h-8" />,
                  question: "Don't know how to analyze Section 8 deals?",
                  answer: "Our Deal Calculator Tool helps you analyze potential cash flow scenarios. Learn our analysis framework to make more informed decisions."
                },
                {
                  icon: <Award className="w-8 h-8" />,
                  question: "Concerned about legal or compliance requirements?",
                  answer: "We cover HUD requirements, inspection preparation, and Fair Housing guidelines to help you understand the regulatory landscape."
                },
                {
                  icon: <Shield className="w-8 h-8" />,
                  question: "Concerned about economic uncertainty?",
                  answer: "Section 8 demand has historically remained strong during economic downturns, though all real estate investments carry risk regardless of market conditions."
                },
                {
                  icon: <DollarSign className="w-8 h-8" />,
                  question: "Concerned you don't have enough capital to start?",
                  answer: "We discuss various financing approaches and strategies. Capital requirements vary by market—we help you understand the options available."
                },
                {
                  icon: <TrendingUp className="w-8 h-8" />,
                  question: "Looking for more predictable rent collection?",
                  answer: "With Section 8, a significant portion of rent typically comes directly from the housing authority. This can reduce—but doesn't eliminate—collection challenges."
                },
                {
                  icon: <CheckCircle className="w-8 h-8" />,
                  question: "New to real estate investing?",
                  answer: "Our step-by-step framework is designed for beginners. Timelines vary based on your market, capital, and effort level."
                },
                {
                  icon: <Award className="w-8 h-8" />,
                  question: "Wondering if Section 8 is available in your area?",
                  answer: "Section 8 exists in all 50 states. We teach market analysis to help you identify areas that may fit your investment criteria."
                },
              ].map((item, index) => (
                <Card key={index} className="bg-slate-700 border-slate-600 p-6">
                  <div className="flex gap-4">
                    <div className="text-yellow-400 flex-shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg mb-2">
                        {item.question}
                      </h3>
                      <p className="text-slate-300 text-sm">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="text-center mt-12">
              <Button
                onClick={() => router.push('/funnel/sales')}
                size="lg"
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-xl px-12 py-7 rounded-lg shadow-2xl"
              >
                I'M READY - SHOW ME THE SYSTEM →
              </Button>
              <p className="text-slate-300 text-sm font-semibold mt-4">
                🔒 90-Day Course Satisfaction Guarantee
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Proof Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4">
            Results From Section 8 Investors
          </h2>
          <p className="text-center text-slate-400 text-sm mb-8">
            *Results not typical. Individual results vary based on effort, market conditions, and capital. 
            Stock photos used for privacy—names and details represent real student experiences.
          </p>

          {/* Scrolling Testimonials */}
          <div className="mb-12 overflow-hidden">
            <div className="relative">
              <style jsx>{`
                @keyframes scrollReverse {
                  0% {
                    transform: translateX(-50%);
                  }
                  100% {
                    transform: translateX(0);
                  }
                }
                .scroll-container:hover .scroll-content {
                  animation-play-state: paused;
                }
                .scroll-content {
                  animation: scrollReverse 60s linear infinite;
                }
              `}</style>
              
              <div className="scroll-container">
                <div className="scroll-content flex gap-6" style={{ width: 'max-content' }}>
                  {[
                    {
                      name: "Nicole Johnson",
                      image: "/testimonials/Nicole Johnson.webp",
                      result: "$412K Portfolio Value",
                      properties: "5 Properties Acquired",
                      quote: "Started with my first duplex 16 months ago. Now I own five cash-flowing properties. Mind-blowing!",
                      rating: 5
                    },
                    {
                      name: "Samantha White",
                      image: "/testimonials/Samantha White.webp",
                      result: "$235K Equity Gained",
                      properties: "3 Properties in 14 Months",
                      quote: "The deal calculator helped me avoid bad deals and find hidden gems. Best $997 I ever spent.",
                      rating: 5
                    },
                    {
                      name: "Kevin Harris",
                      image: "/testimonials/Kevin Harris.webp",
                      result: "Zero Maintenance Headaches",
                      properties: "4 Properties, Smooth Operations",
                      quote: "The property management system templates saved me thousands. Everything runs on autopilot.",
                      rating: 5
                    },
                    {
                      name: "Rachel Stevens",
                      image: "/testimonials/Rachel Stevens.webp",
                      result: "$16,200/mo Rental Income",
                      properties: "9 Units Fully Leased",
                      quote: "Teacher salary: $4,500/mo. Section 8 income: $16,200/mo. I teach because I love it, not because I have to.",
                      rating: 5
                    },
                    {
                      name: "Derek Thompson",
                      image: "/testimonials/Derek Thompson.webp",
                      result: "$548K Total Portfolio",
                      properties: "6 Properties, Remote Investor",
                      quote: "I live in California but invest in the Midwest. The remote investing module was pure gold.",
                      rating: 5
                    },
                    // Duplicate set for seamless loop
                    {
                      name: "Patricia Anderson",
                      image: "/testimonials/Patricia Anderson.webp",
                      result: "$18,500/mo Cash Flow",
                      properties: "8 Properties in 2 Years",
                      quote: "The course literally changed my family's financial future. We're building generational wealth now.",
                      rating: 5
                    },
                    {
                      name: "Carlos Martinez",
                      image: "/testimonials/Carlos Martinez.webp",
                      result: "100% Occupancy Rate",
                      properties: "6 Units, Zero Vacancies",
                      quote: "Never worried about finding tenants again. The PHA sends qualified applicants directly to me.",
                      rating: 5
                    },
                    {
                      name: "Nicole Johnson",
                      image: "/testimonials/Nicole Johnson.webp",
                      result: "$412K Portfolio Value",
                      properties: "5 Properties Acquired",
                      quote: "Started with my first duplex 16 months ago. Now I own five cash-flowing properties. Mind-blowing!",
                      rating: 5
                    },
                    {
                      name: "Samantha White",
                      image: "/testimonials/Samantha White.webp",
                      result: "$235K Equity Gained",
                      properties: "3 Properties in 14 Months",
                      quote: "The deal calculator helped me avoid bad deals and find hidden gems. Best $997 I ever spent.",
                      rating: 5
                    },
                    {
                      name: "Kevin Harris",
                      image: "/testimonials/Kevin Harris.webp",
                      result: "Zero Maintenance Headaches",
                      properties: "4 Properties, Smooth Operations",
                      quote: "The property management system templates saved me thousands. Everything runs on autopilot.",
                      rating: 5
                    },
                    {
                      name: "Rachel Stevens",
                      image: "/testimonials/Rachel Stevens.webp",
                      result: "$16,200/mo Rental Income",
                      properties: "9 Units Fully Leased",
                      quote: "Teacher salary: $4,500/mo. Section 8 income: $16,200/mo. I teach because I love it, not because I have to.",
                      rating: 5
                    },
                    {
                      name: "Derek Thompson",
                      image: "/testimonials/Derek Thompson.webp",
                      result: "$548K Total Portfolio",
                      properties: "6 Properties, Remote Investor",
                      quote: "I live in California but invest in the Midwest. The remote investing module was pure gold.",
                      rating: 5
                    },
                    {
                      name: "Angela Davis",
                      image: "/testimonials/Angela Davis.webp",
                      result: "Replaced Husband's Income",
                      properties: "5 Properties in 18 Months",
                      quote: "My husband was laid off last year. Our Section 8 portfolio now makes MORE than his old job did.",
                      rating: 5
                    },
                  ].map((testimonial, index) => (
                    <Card key={index} className="bg-slate-800 border-slate-600 relative overflow-hidden flex-shrink-0 w-[380px]">
                      <div className="absolute top-0 right-0 p-2 opacity-10">
                        <Users size={100} />
                      </div>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <img 
                            src={testimonial.image} 
                            alt={testimonial.name}
                            className="w-16 h-16 rounded-full object-cover border-2 border-slate-600"
                          />
                          <div>
                            <div className="font-bold text-white flex items-center gap-1">
                              {testimonial.name}
                              <CheckCircle className="w-4 h-4 text-blue-400" />
                            </div>
                            <div className="flex">
                              {[...Array(testimonial.rating)].map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                          </div>
                        </div>
                        
                        <div className="bg-slate-900/50 p-3 rounded mb-4 border border-slate-700">
                          <div className="text-xl font-black text-green-400 mb-1">{testimonial.result}*</div>
                          <div className="text-xs text-slate-400 uppercase tracking-wide">{testimonial.properties}</div>
                        </div>
                        
                        <p className="text-slate-300 italic text-sm">"{testimonial.quote}"</p>
                        <p className="text-slate-500 text-xs mt-2 italic">*Results not typical.</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Video Testimonials */}
          <div className="mb-12 overflow-hidden">
            <h3 className="text-2xl md:text-3xl font-bold text-white text-center mb-4">
              🎬 Hear From Program Participants
            </h3>
            <p className="text-center text-slate-400 text-xs mb-8">
              Videos used with permission. Results shown are not typical and may not be representative of all students.
            </p>
            
            <div className="relative">
              <style jsx>{`
                @keyframes scrollVideos {
                  0% {
                    transform: translateX(0);
                  }
                  100% {
                    transform: translateX(-50%);
                  }
                }
                .video-scroll-container:hover .video-scroll-content {
                  animation-play-state: paused;
                }
                .video-scroll-content {
                  animation: scrollVideos 40s linear infinite;
                }
              `}</style>
              
              <div className="video-scroll-container">
                <div className="video-scroll-content flex gap-6" style={{ width: 'max-content' }}>
                  {[
                    {
                      name: "Angela Davis",
                      initials: "AD",
                      color: "from-purple-400 to-purple-600",
                      youtubeId: "2MUicrZy_48"
                    },
                    {
                      name: "Carlos Martinez",
                      initials: "CM",
                      color: "from-blue-400 to-blue-600",
                      youtubeId: "TZzAiwK1AfA"
                    },
                    {
                      name: "Kerry Furrow",
                      initials: "KF",
                      color: "from-green-400 to-green-600",
                      youtubeId: "LEmiWsP6Y84"
                    },
                    {
                      name: "Nelson Sand",
                      initials: "NS",
                      color: "from-orange-400 to-orange-600",
                      youtubeId: "P_sY1NuvfYU"
                    },
                    {
                      name: "Patricia Anderson",
                      initials: "PA",
                      color: "from-pink-400 to-pink-600",
                      youtubeId: "SUXWPz5uWfQ"
                    },
                    // Duplicate set for seamless loop
                    {
                      name: "Angela Davis",
                      initials: "AD",
                      color: "from-purple-400 to-purple-600",
                      youtubeId: "2MUicrZy_48"
                    },
                    {
                      name: "Carlos Martinez",
                      initials: "CM",
                      color: "from-blue-400 to-blue-600",
                      youtubeId: "TZzAiwK1AfA"
                    },
                    {
                      name: "Kerry Furrow",
                      initials: "KF",
                      color: "from-green-400 to-green-600",
                      youtubeId: "LEmiWsP6Y84"
                    },
                    {
                      name: "Nelson Sand",
                      initials: "NS",
                      color: "from-orange-400 to-orange-600",
                      youtubeId: "P_sY1NuvfYU"
                    },
                    {
                      name: "Patricia Anderson",
                      initials: "PA",
                      color: "from-pink-400 to-pink-600",
                      youtubeId: "SUXWPz5uWfQ"
                    },
                  ].map((video, index) => (
                    <Card key={index} className="bg-slate-800 border-slate-700 overflow-hidden flex-shrink-0 w-[400px]">
                      <CardContent className="p-0">
                        <div className="aspect-video">
                          <iframe
                            src={`https://www.youtube.com/embed/${video.youtubeId}`}
                            title={`${video.name} Testimonial`}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full"
                          />
                        </div>
                        <div className="p-4">
                          <div className="flex items-center gap-3 mb-2">
                            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${video.color} flex items-center justify-center text-white font-bold`}>
                              {video.initials}
                            </div>
                            <div>
                              <p className="font-bold text-white">{video.name}</p>
                              <p className="text-sm text-slate-400">Section 8 Landlord Academy Graduate</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 mb-2">
                            {[1, 2, 3, 4, 5].map((i) => (
                              <Star key={`${index}-star-${i}`} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                          <p className="text-xs text-slate-500 text-center italic">Video used with explicit written consent. Results not typical.</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Button
              onClick={handleCtaClick}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-xl px-12 py-7 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
            >
              ACCESS THE COMPLETE TRAINING NOW →
            </Button>
            <p className="text-slate-300 text-sm font-semibold mt-4">
              🔒 90-Day Course Satisfaction Guarantee
            </p>
            <p className="text-slate-400 text-xs mt-1">
              ⚡ Watch the full presentation (no opt-in required)
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-700 py-8">
        <div className="container mx-auto px-4 text-center text-slate-400 text-sm">
          {/* Business Information - Required for Google Ads compliance */}
          <div className="mb-6 p-4 bg-slate-800 rounded-lg max-w-xl mx-auto">
            <p className="font-semibold text-white">DedeNice LLC</p>
            <p>2709 North Hayden Island Drive, STE 911606</p>
            <p>Portland, Oregon 97217</p>
            <p className="mt-2">
              <a href="mailto:support@mail.section8landlordcourse.online" className="hover:text-white">support@mail.section8landlordcourse.online</a>
              {" | "}
              <a href="tel:5304471922" className="hover:text-white">(530) 447-1922</a>
            </p>
          </div>
          
          <p>© 2026 The Section 8 Landlord Cashflow Academy™. All rights reserved.</p>
          <p className="mt-2">This is an educational program for real estate investment training.</p>
          
          {/* Government Affiliation Disclaimer */}
          <div className="mt-4 p-3 bg-red-900/20 border border-red-500/30 rounded-lg max-w-3xl mx-auto">
            <p className="text-red-400 text-xs font-semibold">
              ⚠️ NOT AFFILIATED WITH HUD OR ANY GOVERNMENT AGENCY: This course is an independent educational program. 
              We are not endorsed by, affiliated with, or sponsored by the U.S. Department of Housing and Urban Development (HUD), 
              any Public Housing Authority, or any other government agency.
            </p>
          </div>
          
          {/* Investment Risk Disclaimer */}
          <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg max-w-3xl mx-auto">
            <p className="text-yellow-400 text-xs font-semibold">
              ⚠️ INVESTMENT RISK WARNING: Real estate investing involves substantial risk, including the potential loss of principal. 
              Past performance does not guarantee future results. There is no guarantee that any investment strategy will be successful.
            </p>
          </div>
          
          {/* Earnings Disclaimer */}
          <div className="mt-6 max-w-4xl mx-auto text-xs text-slate-500 leading-relaxed">
            <p className="font-semibold text-slate-400 mb-2">EARNINGS DISCLAIMER:</p>
            <p>
              The figures stated on this page represent our personal results and the results of select students. <strong>Results are NOT typical.</strong> 
              We are not implying that you will be able to duplicate these results. The average person who purchases any "how-to" information gets little to no results. 
              Your results will vary and depend on many factors including but not limited to your background, experience, work ethic, market conditions, and available capital. 
              All real estate investing entails risk including loss of capital. This program does not guarantee any specific results or income.
            </p>
            <p className="mt-2">
              This site is not a part of the Facebook™ website or Facebook™ Inc. Additionally, this site is NOT endorsed by Facebook™ in any way. 
              FACEBOOK™ is a trademark of FACEBOOK™, Inc. This site is not a part of the Google™ website or Alphabet Inc. 
              Additionally, this site is NOT endorsed by Google™ in any way. GOOGLE™ is a trademark of ALPHABET™, Inc.
            </p>
          </div>
          
          <div className="mt-4 flex justify-center gap-6 flex-wrap">
            <a href="/blog" className="hover:text-white transition-colors underline">
              Blog
            </a>
            <a href="/privacy" className="hover:text-white transition-colors underline">
              Privacy Policy
            </a>
            <a href="/refund-policy" className="hover:text-white transition-colors underline">
              Refund Policy
            </a>
            <a href="/terms" className="hover:text-white transition-colors underline">
              Terms of Service
            </a>
            <a href="/cookie-policy" className="hover:text-white transition-colors underline">
              Cookie Policy
            </a>
          </div>
        </div>
      </div>
      
      {/* Smart Cookie Banner */}
      <SmartCookieBanner />
      </div>
    </>
  )
}
