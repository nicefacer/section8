'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  MessageCircle,
  Mail,
  Clock,
  Users,
  Zap,
  Lock,
  ShieldCheck,
  CheckCircle,
  Phone,
  Headphones,
  Heart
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

// Support Channel Card
const SupportChannelCard = ({ icon: Icon, title, description, action, actionLabel, responseTime }: any) => (
  <Card className="bg-slate-800 border-yellow-500/30 hover:border-yellow-500/80 transition-colors">
    <CardContent className="p-8">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
          <Icon className="w-6 h-6 text-yellow-500" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white">{title}</h3>
          <p className="text-slate-400 text-sm mt-1">{description}</p>
        </div>
      </div>

      <div className="bg-slate-900/50 rounded-lg p-3 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <Clock className="w-4 h-4 text-green-400" />
          <span className="text-slate-300">{responseTime}</span>
        </div>
      </div>

      {action && (
        <a
          href={action}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block w-full text-center bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-2 rounded-lg transition-colors"
        >
          {actionLabel}
        </a>
      )}
    </CardContent>
  </Card>
)

export default function SupportPage() {
  const pageLoadTimeRef = useRef<number>(Date.now())
  const scrollPercentRef = useRef<number>(0)
  const { reportLeadConversion } = useGoogleAdsConversion()

  const price = 997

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
        priceType: 'support',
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
        <div className="max-w-5xl mx-auto text-center mb-16">
          <Badge className="mb-4 bg-yellow-500 text-slate-900 text-sm px-4 py-2">
            <Headphones className="inline w-4 h-4 mr-2" />
            We've Got Your Back
          </Badge>
          
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            World-Class Support<br/>
            <span className="text-yellow-400">24/7/365</span>
          </h1>
          
          <p className="text-xl text-slate-200 mb-8">
            You're never alone. Our support team is available 24 hours a day, 7 days a week, 365 days a year for all April cohort members.
          </p>

          <div className="bg-green-900/30 border-2 border-green-500/50 rounded-xl p-8">
            <div className="text-2xl font-black text-green-400 mb-2">
              ✅ All Channels Available in Your Dashboard
            </div>
            <p className="text-slate-300">
              Once you enroll, you'll get instant access to your private dashboard with direct links to all support channels. One click connects you to help.
            </p>
          </div>
        </div>
      </div>

      {/* Support Channels */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto mb-16">
          <h2 className="text-3xl font-black text-white text-center mb-12">
            📞 Multiple Ways to Reach Us
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            <SupportChannelCard
              icon={MessageCircle}
              title="Telegram Chat"
              description="Instant messaging for quick questions. Chat directly with support team and community members."
              action="https://t.me/niceface0"
              actionLabel="Chat on Telegram"
              responseTime="⚡ Response time: 15-30 minutes"
            />

            <SupportChannelCard
              icon={Mail}
              title="Email Support"
              description="For detailed questions, deal reviews, and documentation. Monitored 24/7."
              action="mailto:support@mail.section8landlordcourse.online"
              actionLabel="Send Email"
              responseTime="📧 Response time: Under 2 hours"
            />

            <SupportChannelCard
              icon={Users}
              title="Private Community"
              description="Direct messaging with 50 other serious investors in your cohort. Network and collaborate."
              action={null}
              actionLabel=""
              responseTime="👥 Available after enrollment"
            />

            <SupportChannelCard
              icon={Zap}
              title="Live Q&A Sessions"
              description="Monthly live calls with instructors. Ask questions, get real-time feedback on your deals."
              action={null}
              actionLabel=""
              responseTime="🔴 First Thursday, 7pm EST"
            />
          </div>

          <div className="text-center mt-12">
            <Button
              onClick={() => handleEnrollClick('btn-support-channels', 'support-channels', 'GET FULL SUPPORT ACCESS - $997')}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-lg px-12 py-8 rounded-lg shadow-xl hover:scale-105 transition-all"
            >
              GET FULL SUPPORT ACCESS - $997
            </Button>
          </div>
        </div>
      </div>

      {/* Support Commitment */}
      <div className="container mx-auto px-4 py-16 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-black text-white text-center mb-12">
            🤝 Our Support Commitment
          </h2>

          <div className="space-y-6">
            <div className="bg-slate-800 rounded-xl p-8 border-l-4 border-yellow-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-yellow-500 text-slate-900">
                    <CheckCircle className="w-6 h-6 font-black" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">No Bulk Ignore</h3>
                  <p className="text-slate-300">Even with 50 students per cohort, every question gets answered. You won't get lost in a huge community with 10,000+ members.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-8 border-l-4 border-blue-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                    <Zap className="w-6 h-6 font-black" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">48-Hour Deal Reviews</h3>
                  <p className="text-slate-300">Submit any property you're considering. Guaranteed feedback within 48 hours. Is it worth pursuing? We'll tell you before you waste time.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-8 border-l-4 border-green-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-green-500 text-white">
                    <Users className="w-6 h-6 font-black" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">Expert Guidance</h3>
                  <p className="text-slate-300">Support from people who actually own Section 8 properties. Not generic real estate coaches. Real experience, real advice.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-8 border-l-4 border-purple-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-purple-500 text-white">
                    <Clock className="w-6 h-6 font-black" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">24/7 Availability</h3>
                  <p className="text-slate-300">Got a question at 2am? Can't wait until business hours? Telegram is monitored 24/7. Someone will get back to you even late at night.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Support in the Dashboard */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-black text-white text-center mb-12">
            📊 Support Resources in Your Dashboard
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            <Card className="bg-slate-800 border-yellow-500/30">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold text-white mb-4">Course Resources</h3>
                <ul className="space-y-3 text-slate-300">
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>All 12 modules with transcripts</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Downloadable templates & checklists</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Tools database & spreadsheets</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Live class recordings & notes</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Lifetime access to updates</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-yellow-500/30">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold text-white mb-4">Direct Support Links</h3>
                <ul className="space-y-3 text-slate-300">
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>One-click Telegram messaging</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Email support form</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Deal submission portal</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Live Q&A call instructions</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>Community forum messaging</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-12">
            <Button
              onClick={() => handleEnrollClick('btn-support-commitment', 'support-commitment', 'LOCK IN YOUR SUPPORT - $997')}
              size="lg"
              className="bg-green-500 hover:bg-green-600 text-white font-black text-lg px-12 py-8 rounded-lg shadow-xl hover:scale-105 transition-all"
            >
              LOCK IN YOUR SUPPORT - $997
            </Button>
          </div>
        </div>
      </div>

      {/* What April Cohort Members Say About Support */}
      <div className="container mx-auto px-4 py-16 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-black text-white text-center mb-12">
            💬 What April Cohort Members Say
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">JD</div>
                  </div>
                  <div>
                    <p className="font-bold text-white">John D.</p>
                    <p className="text-xs text-slate-400">Atlanta, GA</p>
                  </div>
                </div>
                <p className="text-slate-300 italic">
                  "I submitted my first deal for review. Got feedback within 24 hours. Turned out it was a bad deal—they saved me from losing money. That one review was worth way more than the $997."
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold">SR</div>
                  </div>
                  <div>
                    <p className="font-bold text-white">Sarah R.</p>
                    <p className="text-xs text-slate-400">Tennessee</p>
                  </div>
                </div>
                <p className="text-slate-300 italic">
                  "The community is amazing. Asked a financing question in Telegram at 11pm. Had 3 answers within 30 minutes from people who actually closed deals like that."
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold">MC</div>
                  </div>
                  <div>
                    <p className="font-bold text-white">Mike C.</p>
                    <p className="text-xs text-slate-400">Ohio</p>
                  </div>
                </div>
                <p className="text-slate-300 italic">
                  "Being in the live Q&A calls is priceless. Real talk, real questions, real answers. Way better than watching pre-recorded videos alone."
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 flex items-center justify-center text-white font-bold">LP</div>
                  </div>
                  <div>
                    <p className="font-bold text-white">Lauren P.</p>
                    <p className="text-xs text-slate-400">Texas</p>
                  </div>
                </div>
                <p className="text-slate-300 italic">
                  "Emailed support at 2am with a tenant question. Got a response by morning. Never felt like I was being ignored or bothering anyone."
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* FAQ Quick Links */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-2 border-blue-500/30 rounded-xl p-10 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">
            Have a Specific Question?
          </h3>
          <p className="text-slate-300 mb-6">
            Check out our detailed FAQ or reach out directly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="/funnel/faq"
              className="inline-block bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold px-8 py-3 rounded-lg transition-colors"
            >
              📖 Read Full FAQ
            </a>
            <a 
              href="https://t.me/niceface0"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#0088cc] hover:bg-[#0077b5] text-white font-bold px-8 py-3 rounded-lg transition-colors"
            >
              💬 Chat Now
            </a>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-black text-white mb-6">
            You Won't Be Alone on This Journey
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Amazing support combined with a proven system = your success.
          </p>
          
          <Button
            onClick={() => handleEnrollClick('btn-support-final', 'support-final', 'JOIN APRIL COHORT - $997')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all mb-6"
          >
            JOIN APRIL COHORT - $997
          </Button>
          
          <TrustBadges />

          <div className="mt-8 space-y-3 text-slate-300">
            <p className="flex items-center justify-center gap-2">
              <Heart className="w-5 h-5 text-red-500" />
              Real people supporting your success
            </p>
            <p className="flex items-center justify-center gap-2">
              <Clock className="w-5 h-5 text-green-400" />
              24/7/365 availability
            </p>
            <p className="flex items-center justify-center gap-2">
              <Headphones className="w-5 h-5 text-blue-400" />
              Multiple ways to reach us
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
