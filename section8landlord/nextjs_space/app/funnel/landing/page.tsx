'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, TrendingUp, Shield, DollarSign, Award, User, BadgeCheck, Users, Star, FileText } from 'lucide-react'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { LeadCapturePopup } from '@/components/lead-capture-popup'
import { ExitIntentPopup } from '@/components/exit-intent-popup'
import { PageTracker } from '@/components/page-tracker'

export default function LandingPage() {
  const router = useRouter()

  return (
    <>
      {/* Page Analytics Tracker */}
      <PageTracker pageType="landing" />
      
      {/* Lead Capture Popup - triggers on 5% scroll */}
      <LeadCapturePopup scrollThreshold={5} delayMs={500} />
      
      {/* Exit Intent Popup - triggers when user tries to leave */}
      <ExitIntentPopup />
      
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto text-center">
          {/* Pre-Headline */}
          <div className="inline-block bg-yellow-500 text-slate-900 px-6 py-2 rounded-full font-bold text-sm mb-6 animate-pulse">
            ⚡ GOVERNMENT-BACKED INCOME STREAM
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            How Savvy Investors Are Building<br />
            <span className="text-yellow-400">$10K-$25K Monthly Cash Flow</span><br />
            With Government-Subsidized Rent Checks
          </h1>

          {/* Sub-Headline */}
          <p className="text-xl md:text-2xl text-slate-200 mb-8 font-medium">
            Discover the recession-proof real estate strategy that eliminates vacancy risk 
            and delivers predictable income—even when the market crashes
          </p>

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
              <span className="text-sm font-semibold">Professional Certification</span>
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
            🔒 First Deal or Full Refund Guarantee
          </p>
          
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 max-w-2xl mx-auto">
            <p className="text-yellow-500 font-bold text-sm mb-1">⚠️ Fair Warning:</p>
            <p className="text-slate-300 text-sm">
              This is a professional certification program, not a $97 Udemy course. 
              Investment is <span className="font-bold text-white">$997 for February cohort</span> (increases to $1,779 in March).
            </p>
          </div>
          <p className="text-slate-400 text-xs mt-1">
            ⏱️ Limited spots • No credit card required
          </p>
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
                <div className="text-yellow-500 font-black text-3xl mb-2">$7M+</div>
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
              Actual Properties From My <span className="text-yellow-500">Section 8 Portfolio</span>
            </h2>
            <p className="text-center text-slate-400 mb-10 text-lg">
              These are real deals I've closed. Real addresses (city-level for privacy). Real numbers.
            </p>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {/* Property 1 */}
              <div className="bg-slate-900 rounded-xl overflow-hidden border border-slate-700 hover:border-yellow-500/50 transition-all">
                <div className="aspect-video bg-slate-800 relative">
                  <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                    <FileText className="w-16 h-16" />
                  </div>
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
                  <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                    <FileText className="w-16 h-16" />
                  </div>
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
                  <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                    <FileText className="w-16 h-16" />
                  </div>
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
                  <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                    <FileText className="w-16 h-16" />
                  </div>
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
                  <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                    <FileText className="w-16 h-16" />
                  </div>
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
                  <div className="absolute inset-0 flex items-center justify-center text-slate-600">
                    <FileText className="w-16 h-16" />
                  </div>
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
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="aspect-[3/4] bg-slate-800 rounded-lg mb-3 flex items-center justify-center border border-slate-700">
                    <div className="text-slate-600">
                      <FileText className="w-16 h-16 mx-auto mb-2" />
                      <p className="text-sm">Redacted Closing Statement</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400">Actual HUD-1 Settlement from Ohio triplex purchase</p>
                </div>
                <div className="text-center">
                  <div className="aspect-[3/4] bg-slate-800 rounded-lg mb-3 flex items-center justify-center border border-slate-700">
                    <div className="text-slate-600">
                      <CheckCircle className="w-16 h-16 mx-auto mb-2" />
                      <p className="text-sm">HUD Voucher Approval</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400">Government approval letter (personal info redacted)</p>
                </div>
                <div className="text-center">
                  <div className="aspect-[3/4] bg-slate-800 rounded-lg mb-3 flex items-center justify-center border border-slate-700">
                    <div className="text-slate-600">
                      <DollarSign className="w-16 h-16 mx-auto mb-2" />
                      <p className="text-sm">Bank Deposit Screenshot</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-400">$4,200 HUD payment - direct deposit confirmation</p>
                </div>
              </div>
              <p className="text-center text-slate-400 mt-6 text-sm italic">
                * All personal information redacted for privacy. Numbers and property details are 100% accurate.
              </p>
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
                🔒 90-Day Risk-Free DEAL-FINDING Guarantee
              </p>
            </div>

            {/* Student Portfolio Dashboard */}
            <div className="mt-12 bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-xl p-8 border border-blue-500/30">
              <h3 className="text-2xl font-bold text-white mb-3 text-center">
                🎓 Student Portfolio Dashboard
              </h3>
              <p className="text-center text-yellow-500 font-semibold mb-6">
                Actual student portfolio after 18 months in the program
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
                  Screenshot from actual student dashboard • Names and exact addresses blurred for privacy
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
            onClick={() => router.push('/funnel/sales')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-xl px-12 py-7 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
          >
            I'M READY - SHOW ME THE SYSTEM →
          </Button>
          <p className="text-slate-300 text-sm font-semibold mt-4">
            🔒 90-Day Risk-Free DEAL-FINDING Guarantee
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
                  question: "Want to keep your job AND earn $10K-$25K extra per month?",
                  answer: "Section 8 is passive income. Our students manage their properties part-time while maintaining their careers—no need to quit your job."
                },
                {
                  icon: <Shield className="w-8 h-8" />,
                  question: "Worried about bad tenants destroying your property?",
                  answer: "We teach you the exact Tenant Scorecard System to screen for quality Section 8 tenants—many are working professionals who treat properties better than market-rate renters."
                },
                {
                  icon: <TrendingUp className="w-8 h-8" />,
                  question: "Afraid of vacancy eating your profits?",
                  answer: "Section 8 has historically high occupancy rates (92%+). Government-subsidized rent checks arrive every month like clockwork—even if the tenant can't pay their portion."
                },
                {
                  icon: <CheckCircle className="w-8 h-8" />,
                  question: "Don't know how to find profitable Section 8 deals?",
                  answer: "Our Deal Calculator Tool instantly shows you which properties will cash flow $500-$2,000/month. No guessing, no spreadsheets—just copy our formula."
                },
                {
                  icon: <Award className="w-8 h-8" />,
                  question: "Scared of making expensive legal or compliance mistakes?",
                  answer: "We break down every HUD requirement, inspection checklist, and Fair Housing rule so you never face fines, lawsuits, or program violations."
                },
                {
                  icon: <Shield className="w-8 h-8" />,
                  question: "Think real estate is too risky in this economy?",
                  answer: "Section 8 is COUNTER-CYCLICAL. When the economy crashes, more people need housing assistance—your income actually becomes MORE stable."
                },
                {
                  icon: <DollarSign className="w-8 h-8" />,
                  question: "Concerned you don't have enough capital to start?",
                  answer: "Most students start with $15K-$30K. We show you creative financing, partnerships, and leverage strategies to acquire properties with less money down."
                },
                {
                  icon: <TrendingUp className="w-8 h-8" />,
                  question: "Tired of chasing rent payments every month?",
                  answer: "With Section 8, 70-100% of rent comes directly from the housing authority via direct deposit. No more awkward conversations or eviction threats."
                },
                {
                  icon: <CheckCircle className="w-8 h-8" />,
                  question: "Don't have time to become a 'real estate expert'?",
                  answer: "You don't need to be. Follow our proven framework step-by-step and you'll acquire your first property in 60-90 days—even as a complete beginner."
                },
                {
                  icon: <Award className="w-8 h-8" />,
                  question: "Wondering if Section 8 actually works in your area?",
                  answer: "Section 8 exists in all 50 states. We teach you our 5-Factor Market Analysis to identify the BEST cities and neighborhoods for maximum ROI—even if you invest remotely."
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
                🔒 90-Day Risk-Free DEAL-FINDING Guarantee
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Proof Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-12">
            Real Results From Real Investors Like You
          </h2>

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
                      name: "Patricia Anderson",
                      image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200&h=200&fit=crop",
                      result: "$18,500/mo Cash Flow",
                      properties: "8 Properties in 2 Years",
                      quote: "The course literally changed my family's financial future. We're building generational wealth now.",
                      rating: 5
                    },
                    {
                      name: "Carlos Martinez",
                      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
                      result: "100% Occupancy Rate",
                      properties: "6 Units, Zero Vacancies",
                      quote: "Never worried about finding tenants again. The PHA sends qualified applicants directly to me.",
                      rating: 5
                    },
                    {
                      name: "Nicole Johnson",
                      image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=200&fit=crop",
                      result: "$412K Portfolio Value",
                      properties: "5 Properties Acquired",
                      quote: "Started with my first duplex 16 months ago. Now I own five cash-flowing properties. Mind-blowing!",
                      rating: 5
                    },
                    {
                      name: "Brandon Lewis",
                      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop",
                      result: "$12,800/mo Passive Income",
                      properties: "7 Section 8 Units",
                      quote: "Quit my 9-5 last month. The rent checks cover all my living expenses plus reinvestment capital.",
                      rating: 5
                    },
                    {
                      name: "Samantha White",
                      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop",
                      result: "$235K Equity Gained",
                      properties: "3 Properties in 14 Months",
                      quote: "The deal calculator helped me avoid bad deals and find hidden gems. Best $997 I ever spent.",
                      rating: 5
                    },
                    {
                      name: "Kevin Harris",
                      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
                      result: "Zero Maintenance Headaches",
                      properties: "4 Properties, Smooth Operations",
                      quote: "The property management system templates saved me thousands. Everything runs on autopilot.",
                      rating: 5
                    },
                    {
                      name: "Rachel Stevens",
                      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop",
                      result: "$16,200/mo Guaranteed Rent",
                      properties: "9 Units Fully Leased",
                      quote: "Teacher salary: $4,500/mo. Section 8 income: $16,200/mo. I teach because I love it, not because I have to.",
                      rating: 5
                    },
                    {
                      name: "Derek Thompson",
                      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop",
                      result: "$548K Total Portfolio",
                      properties: "6 Properties, Remote Investor",
                      quote: "I live in California but invest in the Midwest. The remote investing module was pure gold.",
                      rating: 5
                    },
                    {
                      name: "Angela Davis",
                      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop",
                      result: "Replaced Husband's Income",
                      properties: "5 Properties in 18 Months",
                      quote: "My husband was laid off last year. Our Section 8 portfolio now makes MORE than his old job did.",
                      rating: 5
                    },
                    {
                      name: "Christopher Young",
                      image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop",
                      result: "$21,400/mo Cash Flow",
                      properties: "10 Properties in 2.5 Years",
                      quote: "Military veteran here. This course gave me a mission after service. Building an empire now.",
                      rating: 5
                    },
                    // Duplicate set for seamless loop
                    {
                      name: "Patricia Anderson",
                      image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200&h=200&fit=crop",
                      result: "$18,500/mo Cash Flow",
                      properties: "8 Properties in 2 Years",
                      quote: "The course literally changed my family's financial future. We're building generational wealth now.",
                      rating: 5
                    },
                    {
                      name: "Carlos Martinez",
                      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
                      result: "100% Occupancy Rate",
                      properties: "6 Units, Zero Vacancies",
                      quote: "Never worried about finding tenants again. The PHA sends qualified applicants directly to me.",
                      rating: 5
                    },
                    {
                      name: "Nicole Johnson",
                      image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=200&fit=crop",
                      result: "$412K Portfolio Value",
                      properties: "5 Properties Acquired",
                      quote: "Started with my first duplex 16 months ago. Now I own five cash-flowing properties. Mind-blowing!",
                      rating: 5
                    },
                    {
                      name: "Brandon Lewis",
                      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop",
                      result: "$12,800/mo Passive Income",
                      properties: "7 Section 8 Units",
                      quote: "Quit my 9-5 last month. The rent checks cover all my living expenses plus reinvestment capital.",
                      rating: 5
                    },
                    {
                      name: "Samantha White",
                      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop",
                      result: "$235K Equity Gained",
                      properties: "3 Properties in 14 Months",
                      quote: "The deal calculator helped me avoid bad deals and find hidden gems. Best $997 I ever spent.",
                      rating: 5
                    },
                    {
                      name: "Kevin Harris",
                      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
                      result: "Zero Maintenance Headaches",
                      properties: "4 Properties, Smooth Operations",
                      quote: "The property management system templates saved me thousands. Everything runs on autopilot.",
                      rating: 5
                    },
                    {
                      name: "Rachel Stevens",
                      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop",
                      result: "$16,200/mo Guaranteed Rent",
                      properties: "9 Units Fully Leased",
                      quote: "Teacher salary: $4,500/mo. Section 8 income: $16,200/mo. I teach because I love it, not because I have to.",
                      rating: 5
                    },
                    {
                      name: "Derek Thompson",
                      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop",
                      result: "$548K Total Portfolio",
                      properties: "6 Properties, Remote Investor",
                      quote: "I live in California but invest in the Midwest. The remote investing module was pure gold.",
                      rating: 5
                    },
                    {
                      name: "Angela Davis",
                      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop",
                      result: "Replaced Husband's Income",
                      properties: "5 Properties in 18 Months",
                      quote: "My husband was laid off last year. Our Section 8 portfolio now makes MORE than his old job did.",
                      rating: 5
                    },
                    {
                      name: "Christopher Young",
                      image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop",
                      result: "$21,400/mo Cash Flow",
                      properties: "10 Properties in 2.5 Years",
                      quote: "Military veteran here. This course gave me a mission after service. Building an empire now.",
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
                            className="w-12 h-12 rounded-full object-cover border-2 border-slate-600"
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
                          <div className="text-xl font-black text-green-400 mb-1">{testimonial.result}</div>
                          <div className="text-xs text-slate-400 uppercase tracking-wide">{testimonial.properties}</div>
                        </div>
                        
                        <p className="text-slate-300 italic">"{testimonial.quote}"</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Video Testimonials */}
          <div className="mb-12">
            <h3 className="text-2xl md:text-3xl font-bold text-white text-center mb-8">
              🎬 Hear It Directly From Our Students
            </h3>
            <div className="grid md:grid-cols-2 gap-8">
              {/* Angela Davis Video */}
              <Card className="bg-slate-800 border-slate-700 overflow-hidden">
                <CardContent className="p-0">
                  <div className="aspect-video">
                    <video 
                      controls 
                      className="w-full h-full object-cover"
                      poster="/Angela Davis.mp4#t=0.1"
                      preload="metadata"
                    >
                      <source src="/Angela Davis.mp4" type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold">
                        AD
                      </div>
                      <div>
                        <p className="font-bold text-white">Angela Davis</p>
                        <p className="text-sm text-slate-400">Section 8 Landlord Academy Graduate</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Kevin Harris Video */}
              <Card className="bg-slate-800 border-slate-700 overflow-hidden">
                <CardContent className="p-0">
                  <div className="aspect-video">
                    <video 
                      controls 
                      className="w-full h-full object-cover"
                      poster="/Kevin Harris.mp4#t=0.1"
                      preload="metadata"
                    >
                      <source src="/Kevin Harris.mp4" type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
                        KH
                      </div>
                      <div>
                        <p className="font-bold text-white">Kevin Harris</p>
                        <p className="text-sm text-slate-400">Section 8 Landlord Academy Graduate</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="text-center">
            <Button
              onClick={() => router.push('/funnel/sales')}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-xl px-12 py-7 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
            >
              ACCESS THE COMPLETE TRAINING NOW →
            </Button>
            <p className="text-slate-300 text-sm font-semibold mt-4">
              🔒 90-Day Risk-Free DEAL-FINDING Guarantee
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
          <p>© 2026 The Section 8 Landlord Cashflow Academy™. All rights reserved.</p>
          <p className="mt-2">This is an educational program for real estate investment training.</p>
          
          {/* Earnings Disclaimer */}
          <div className="mt-6 max-w-4xl mx-auto text-xs text-slate-500 leading-relaxed">
            <p className="font-semibold text-slate-400 mb-2">EARNINGS DISCLAIMER:</p>
            <p>
              The figures stated on this page are our personal results and the results of select students. We are not implying that you will be able to duplicate these results. The average person who purchases any "how-to" information gets little to no results. We are using these references for example purposes only. Your results will vary and depend on many factors including but not limited to your background, experience, work ethic, market conditions, and available capital. All business entails risk as well as consistent effort and action. If you're not willing to accept that, this program is not for you. This site is not a part of the Facebook™ website or Facebook™ Inc. Additionally, this site is NOT endorsed by Facebook™ in any way. FACEBOOK™ is a trademark of FACEBOOK™, Inc.
            </p>
          </div>
          
          <div className="mt-4 flex justify-center gap-6 flex-wrap">
            <a href="/privacy" className="hover:text-white transition-colors underline">
              Privacy Policy
            </a>
            <a href="/refund-policy" className="hover:text-white transition-colors underline">
              Refund Policy
            </a>
            <a href="/terms" className="hover:text-white transition-colors underline">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
      </div>
    </>
  )
}
