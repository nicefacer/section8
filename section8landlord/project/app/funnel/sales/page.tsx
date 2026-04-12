'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  CheckCircle, 
  TrendingUp, 
  Shield, 
  Award, 
  Play, 
  DollarSign,
  Users,
  Star,
  Clock,
  AlertCircle,
  ChevronDown,
  Laptop,
  FileText,
  Calculator,
  Lock,
  Calendar,
  Video,
  CreditCard,
  ShieldCheck,
  MessageCircle,
  Mail
} from 'lucide-react'
import { TelegramChatWidget } from '@/components/telegram-chat-widget'
import { StickyMobileCTA } from '@/components/sticky-mobile-cta'
import { CohortCountdown } from '@/components/cohort-countdown'
import { SalesExitIntentPopup } from '@/components/sales-exit-intent-popup'
import { LeadCapturePopup } from '@/components/lead-capture-popup'
import { SmartCookieBanner } from '@/components/smart-cookie-banner'
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion'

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
    <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-2 rounded-lg">
      <svg className="w-8 h-5" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="38" height="24" rx="4" fill="#1A1F71"/>
        <path d="M15.5 16.5L17 7.5H19.5L18 16.5H15.5Z" fill="white"/>
        <path d="M25.5 7.7C25 7.5 24.2 7.3 23.2 7.3C20.7 7.3 19 8.6 19 10.4C19 11.7 20.2 12.4 21.1 12.9C22 13.4 22.3 13.7 22.3 14.1C22.3 14.7 21.6 15 20.9 15C19.9 15 19.4 14.9 18.6 14.5L18.3 14.4L18 16.3C18.6 16.6 19.6 16.8 20.7 16.8C23.4 16.8 25 15.5 25 13.6C25 12.6 24.4 11.8 23 11.1C22.2 10.7 21.7 10.4 21.7 10C21.7 9.6 22.1 9.2 23 9.2C23.8 9.2 24.4 9.4 24.8 9.5L25 9.6L25.5 7.7Z" fill="white"/>
        <path d="M28.5 7.5C28 7.5 27.6 7.7 27.4 8.2L23.5 16.5H26.2L26.7 15H30L30.3 16.5H32.7L30.6 7.5H28.5ZM27.4 13.2C27.6 12.7 28.5 10.3 28.5 10.3C28.5 10.3 28.7 9.7 28.9 9.4L29.1 10.2C29.1 10.2 29.6 12.5 29.7 13.2H27.4Z" fill="white"/>
        <path d="M13.5 7.5L11 13.5L10.7 12C10.3 10.7 9 9.3 7.5 8.5L9.8 16.5H12.5L16.2 7.5H13.5Z" fill="white"/>
        <path d="M9 7.5H5L5 7.7C8.2 8.5 10.3 10.6 11 12.5L10.2 8.3C10.1 7.7 9.6 7.5 9 7.5Z" fill="#F9A51A"/>
      </svg>
      <span className="text-xs text-slate-300">Visa</span>
    </div>
    <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-2 rounded-lg">
      <svg className="w-8 h-5" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="38" height="24" rx="4" fill="#000"/>
        <circle cx="15" cy="12" r="7" fill="#EB001B"/>
        <circle cx="23" cy="12" r="7" fill="#F79E1B"/>
        <path d="M19 6.8C20.5 8 21.5 9.9 21.5 12C21.5 14.1 20.5 16 19 17.2C17.5 16 16.5 14.1 16.5 12C16.5 9.9 17.5 8 19 6.8Z" fill="#FF5F00"/>
      </svg>
      <span className="text-xs text-slate-300">Mastercard</span>
    </div>
    <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-2 rounded-lg">
      <svg className="w-8 h-5" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="38" height="24" rx="4" fill="#016FD0"/>
        <path d="M19 5L15 12L19 19L23 12L19 5Z" fill="white"/>
        <text x="19" y="14" textAnchor="middle" fill="white" fontSize="4" fontWeight="bold">AMEX</text>
      </svg>
      <span className="text-xs text-slate-300">Amex</span>
    </div>
    <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-2 rounded-lg">
      <svg className="w-8 h-5" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="38" height="24" rx="4" fill="#635BFF"/>
        <path d="M17.5 15.5C17.5 14.1 18.6 13 20 13C21.4 13 22.5 14.1 22.5 15.5C22.5 16.9 21.4 18 20 18C18.6 18 17.5 16.9 17.5 15.5Z" fill="white"/>
        <path d="M13 9H15V18H13V9Z" fill="white"/>
        <path d="M25 9C26.7 9 28 10.3 28 12V18H26V12C26 11.4 25.6 11 25 11C24.4 11 24 11.4 24 12V18H22V12C22 10.3 23.3 9 25 9Z" fill="white"/>
      </svg>
      <span className="text-xs text-slate-300">Stripe</span>
    </div>
    <div className="flex items-center gap-2 bg-slate-800/50 px-3 py-2 rounded-lg">
      <svg className="w-8 h-5" viewBox="0 0 38 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="38" height="24" rx="4" fill="#003087"/>
        <path d="M14 8C16 8 17.5 9 17.5 11C17.5 13 16 14.5 14 14.5H12.5L12 17H9.5L11 8H14ZM13.5 10H12.5L12 12.5H13C14 12.5 14.5 12 14.5 11.2C14.5 10.5 14 10 13.5 10Z" fill="#009CDE"/>
        <path d="M20 8C22 8 23.5 9 23.5 11C23.5 13 22 14.5 20 14.5H18.5L18 17H15.5L17 8H20ZM19.5 10H18.5L18 12.5H19C20 12.5 20.5 12 20.5 11.2C20.5 10.5 20 10 19.5 10Z" fill="white"/>
        <path d="M26 10L25.5 12.5H27L26.5 15H24L24.5 12.5H23L23.5 10H26Z" fill="white"/>
      </svg>
      <span className="text-xs text-slate-300">PayPal</span>
    </div>
  </div>
)

export default function SalesPage() {
  const [showVideo, setShowVideo] = useState(false)
  const [enrollmentNumber, setEnrollmentNumber] = useState(15)
  const pageLoadTimeRef = useRef<number>(Date.now())
  const scrollPercentRef = useRef<number>(0)
  const { reportLeadConversion } = useGoogleAdsConversion()
  
  // Track scroll percent
  useEffect(() => {
    const handleScroll = () => {
      const scrollPercent = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      )
      scrollPercentRef.current = scrollPercent
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  
  useEffect(() => {
    // Get or set enrollment tracking
    const storedDate = localStorage.getItem('section8_enrollment_date')
    const storedNumber = localStorage.getItem('section8_enrollment_number')
    
    if (!storedDate || !storedNumber) {
      // First visit - set initial values
      localStorage.setItem('section8_enrollment_date', Date.now().toString())
      localStorage.setItem('section8_enrollment_number', '15')
      setEnrollmentNumber(15)
    } else {
      // Check if 24 hours have passed
      const lastUpdate = parseInt(storedDate)
      const hoursSinceUpdate = (Date.now() - lastUpdate) / (1000 * 60 * 60)
      
      if (hoursSinceUpdate >= 24) {
        // Increment enrollment number every 24 hours
        const newNumber = Math.min(parseInt(storedNumber) + 1, 50)
        localStorage.setItem('section8_enrollment_number', newNumber.toString())
        localStorage.setItem('section8_enrollment_date', Date.now().toString())
        setEnrollmentNumber(newNumber)
      } else {
        setEnrollmentNumber(parseInt(storedNumber))
      }
    }
  }, [])

  const spotsRemaining = 50 - enrollmentNumber
  const percentageFilled = Math.round((enrollmentNumber / 50) * 100)
  const price = 997
  const nextCohortPrice = 1779

  // Get stored tracking data from landing page
  const getStoredTracking = () => {
    if (typeof window === 'undefined') return null
    try {
      const stored = localStorage.getItem('s8_tracking')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  }

  // Track button click and navigate to checkout
  const handleEnrollClick = async (buttonId: string, buttonPosition: string, buttonLabel: string) => {
    // Report Google Ads conversion for button click
    reportLeadConversion()

    // Track the click for analytics
    const visitorId = getVisitorId()
    const sessionId = getSessionId()
    const urlParams = new URLSearchParams(window.location.search)
    const timeOnPageSeconds = Math.round((Date.now() - pageLoadTimeRef.current) / 1000)
    
    // Get stored gclid from landing page
    const storedTracking = getStoredTracking()
    const gclid = storedTracking?.gclid || urlParams.get('gclid')

    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId,
        sessionId,
        buttonId,
        buttonLabel,
        buttonPosition,
        priceType: 'cohort',
        scrollPercent: scrollPercentRef.current,
        timeOnPageSeconds,
        deviceType: getDeviceType(),
        utmSource: urlParams.get('utm_source') || storedTracking?.utm_source,
        utmMedium: urlParams.get('utm_medium') || storedTracking?.utm_medium,
        utmCampaign: urlParams.get('utm_campaign') || storedTracking?.utm_campaign,
      }),
    }).catch(console.error)

    // Store attribution data in sessionStorage for Thank You page (primary method)
    sessionStorage.setItem('s8_attribution', JSON.stringify({
      visitorId,
      gclid,
      gbraid: storedTracking?.gbraid,
      wbraid: storedTracking?.wbraid,
      utm_source: storedTracking?.utm_source || urlParams.get('utm_source'),
      utm_medium: storedTracking?.utm_medium || urlParams.get('utm_medium'),
      utm_campaign: storedTracking?.utm_campaign || urlParams.get('utm_campaign'),
      timestamp: Date.now(),
    }))
    console.log('📊 Attribution stored in sessionStorage:', { visitorId, gclid })

    // Store click data in database for server-side fallback
    await fetch('/api/store-click-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gclid: gclid || null,
        gbraid: storedTracking?.gbraid,
        wbraid: storedTracking?.wbraid,
        utmSource: storedTracking?.utm_source || urlParams.get('utm_source'),
        utmMedium: storedTracking?.utm_medium || urlParams.get('utm_medium'),
        utmCampaign: storedTracking?.utm_campaign || urlParams.get('utm_campaign'),
        utmContent: storedTracking?.utm_content || urlParams.get('utm_content'),
        utmTerm: storedTracking?.utm_term || urlParams.get('utm_term'),
        visitorId,
        sessionId,
        timestamp: Date.now(),
      }),
    }).catch(console.error)

    // Redirect to Whop checkout
    const whopCheckoutUrl = 'https://sandbox.whop.com/cashflow/s8now/'
    
    // Build UTM parameters - encode gclid and visitorId into UTM fields
    // Whop only preserves utm params, so we piggyback gclid in utm_content
    const params = new URLSearchParams()
    const utmSource = urlParams.get('utm_source') || storedTracking?.utm_source
    const utmMedium = urlParams.get('utm_medium') || storedTracking?.utm_medium
    const utmCampaign = urlParams.get('utm_campaign') || storedTracking?.utm_campaign
    const referralCode = urlParams.get('ref') || urlParams.get('referral')
    
    // Standard UTMs (always send so Whop returns them in webhook)
    params.set('utm_source', utmSource || 'direct')
    params.set('utm_medium', utmMedium || 'web')
    params.set('utm_campaign', utmCampaign || 'section8_course')
    // Encode gclid into utm_content (Whop preserves this)
    if (gclid) params.set('utm_content', `gclid_${gclid}`)
    // Encode visitorId into utm_term (Whop preserves this)
    if (visitorId) params.set('utm_term', `vid_${visitorId}`)
    if (referralCode) params.set('ref', referralCode)
    
    const finalUrl = params.toString() 
      ? `${whopCheckoutUrl}?${params.toString()}` 
      : whopCheckoutUrl
    
    console.log('🚀 Redirecting to Whop checkout:', finalUrl)
    window.location.href = finalUrl
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      {/* Cohort Enrollment Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-6 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-3">
              <div className="font-black text-2xl mb-2">🎓 APRIL 2026 COHORT NOW ENROLLING — ⭐ APRIL SPECIAL ⭐</div>
              <div className="text-lg mb-3">
                Cohort Starts: <span className="font-black text-yellow-300">April 25th, 2026</span>
              </div>
              {/* Cohort Countdown Timer */}
              <CohortCountdown targetDate="2026-04-25T00:00:00" />
            </div>
            
            {/* Progress Bar */}
            <div className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-bold">{enrollmentNumber}/50 Spots Filled</span>
                <span className="font-bold">{spotsRemaining} Spots Remaining</span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-4 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-yellow-400 to-orange-500 h-full transition-all duration-500 flex items-center justify-center text-xs font-black text-slate-900"
                  style={{ width: `${percentageFilled}%` }}
                >
                  {percentageFilled}% FULL
                </div>
              </div>
              <p className="text-xs text-slate-400 text-center mt-1 opacity-75">Enrollment counts updated every 24 hours</p>
            </div>
            
            <div className="text-center text-sm">
              <span className="opacity-90">Next Cohort: </span>
              <span className="font-bold text-yellow-300">June 9th @ ${nextCohortPrice}</span>
              <span className="opacity-90"> (90+ day wait)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="max-w-6xl mx-auto mb-12">
          <div className="text-center mb-8">
            <Badge className="mb-4 bg-yellow-500 text-slate-900 text-sm px-4 py-2">
              🏆 Professional Certification Program
            </Badge>
            <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
              How Savvy Investors Are Building<br />
              $10K-$25K Monthly Cash Flow<br />
              <span className="text-yellow-400">With Government-Subsidized Rent Checks And You Too Can—Even When The Market Crashes</span>
            </h1>
            <p className="text-xl text-slate-200 mb-6">
              The Complete Section 8 Real Estate Certification System—Recession-Proof, Predictable, Passive Income
            </p>
          </div>

          {/* Video Section */}
          <Card className="bg-slate-800 border-slate-700 mb-8">
            <CardContent className="p-8">
              <div className="relative aspect-video bg-slate-900 rounded-lg flex items-center justify-center mb-4">
                {!showVideo ? (
                  <Button
                    onClick={() => setShowVideo(true)}
                    size="lg"
                    className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-xl px-12 py-8 rounded-full"
                  >
                    <Play className="w-8 h-8 mr-3" />
                    WATCH THE FULL PRESENTATION
                  </Button>
                ) : (
                  <iframe
                    src="https://www.youtube.com/embed/eCVlKxSJWcQ?autoplay=1"
                    className="w-full h-full rounded-lg"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="Section 8 Cashflow Academy Sales Video"
                  />
                )}
              </div>
              <div className="text-center">
                <p className="text-slate-300 text-sm">
                  <Clock className="inline w-4 h-4 mr-1" />
                  15 Minutes • Watch the complete breakdown of the Section 8 system
                </p>
              </div>
            </CardContent>
          </Card>

          {/* CTA Button */}
          <div className="max-w-4xl mx-auto mb-12 text-center">
            <Button
              onClick={() => handleEnrollClick('btn-hero', 'hero', 'JOIN APRIL COHORT - $997')}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
            >
              JOIN APRIL COHORT - $997
            </Button>
            <p className="text-slate-400 text-sm mt-3">
              🔒 Secure payment via Whop • Instant access after payment
            </p>
          <TrustBadges /></div>

          {/* QUICK DECISION SECTION - For scroll-averse visitors */}
          <div className="max-w-4xl mx-auto mb-12 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-2xl p-8 border border-slate-600">
            <h2 className="text-2xl font-black text-white text-center mb-6">
              ⚡ Quick Decision? Here's Everything You Need to Know
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-5">
                <h3 className="text-green-400 font-bold mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" /> This Course IS For You If:
                </h3>
                <ul className="text-slate-300 text-sm space-y-2">
                  <li>✓ You want government-guaranteed rent (recession-proof)</li>
                  <li>✓ You have $5K-$30K to invest in your first property</li>
                  <li>✓ You can commit 5-10 hours/week for 90 days</li>
                  <li>✓ You want passive income, not a second job</li>
                  <li>✓ You're coachable and will follow a proven system</li>
                </ul>
              </div>
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-5">
                <h3 className="text-red-400 font-bold mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" /> This Course is NOT For You If:
                </h3>
                <ul className="text-slate-300 text-sm space-y-2">
                  <li>✗ You're looking for "get rich quick" schemes</li>
                  <li>✗ You won't take action on what you learn</li>
                  <li>✗ You have zero capital to invest</li>
                  <li>✗ You expect results without doing the work</li>
                  <li>✗ You're not comfortable with real estate</li>
                </ul>
              </div>
            </div>
            <div className="mt-6 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-center">
              <p className="text-yellow-400 font-bold text-lg mb-2">
                📊 The Bottom Line
              </p>
              <p className="text-slate-300">
                <span className="font-bold text-white">$997 investment</span> → Average student earns it back in 
                <span className="font-bold text-green-400"> 2.3 months</span> → 
                <span className="font-bold text-yellow-400"> 521% ROI</span> after 12 months
              </p>
            </div>
          </div>

          {/* The Math Doesn't Lie - ROI Calculator */}
          <div className="max-w-4xl mx-auto mb-12 bg-gradient-to-br from-blue-900/30 to-purple-900/30 rounded-2xl p-10 border-2 border-blue-500/50">
            <h2 className="text-4xl font-black text-white text-center mb-4">
              📊 The Math Doesn't Lie
            </h2>
            <p className="text-center text-slate-300 mb-8 text-lg">
              See exactly how fast this program pays for itself:
            </p>

            <div className="bg-slate-900/50 rounded-xl p-8 mb-6">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <div className="text-center mb-6">
                    <div className="text-slate-400 text-sm mb-2">COURSE INVESTMENT</div>
                    <div className="text-red-400 text-5xl font-black">$997</div>
                  </div>
                </div>
                <div>
                  <div className="text-center mb-6">
                    <div className="text-slate-400 text-sm mb-2">AVERAGE FIRST DEAL CASH FLOW</div>
                    <div className="text-green-400 text-5xl font-black">$650/mo</div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-700 pt-6 mt-6">
                <div className="grid md:grid-cols-3 gap-6 text-center">
                  <div className="bg-slate-800 rounded-lg p-6">
                    <div className="text-yellow-500 text-3xl font-black mb-2">2.3</div>
                    <div className="text-slate-400 text-sm">Months to Recoup Investment</div>
                  </div>
                  <div className="bg-slate-800 rounded-lg p-6">
                    <div className="text-green-500 text-3xl font-black mb-2">$7,800</div>
                    <div className="text-slate-400 text-sm">Annual Cash Flow (Year 1)</div>
                  </div>
                  <div className="bg-slate-800 rounded-lg p-6">
                    <div className="text-blue-500 text-3xl font-black mb-2">521%</div>
                    <div className="text-slate-400 text-sm">ROI After 12 Months</div>
                  </div>
                </div>
              </div>
            </div>

            {/* ROI Timeline */}
            <div className="bg-slate-900/50 rounded-xl p-8">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">📈 Your ROI Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="bg-red-500 rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 font-bold text-white">1</div>
                  <div className="flex-1">
                    <div className="font-bold text-white mb-1">Month 1: Course Investment</div>
                    <div className="text-slate-400 text-sm">Enroll today, complete modules, start analyzing deals</div>
                    <div className="text-red-400 font-semibold mt-1">-$997</div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-yellow-500 rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 font-bold text-slate-900">2</div>
                  <div className="flex-1">
                    <div className="font-bold text-white mb-1">Month 2: First Deal Closes</div>
                    <div className="text-slate-400 text-sm">Tenant moves in, first rent check arrives</div>
                    <div className="text-green-400 font-semibold mt-1">+$650/mo cash flow starts</div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-green-500 rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 font-bold text-white">3</div>
                  <div className="flex-1">
                    <div className="font-bold text-white mb-1">Month 3: Course Paid Off</div>
                    <div className="text-slate-400 text-sm">Cash flow covers entire course investment</div>
                    <div className="text-green-400 font-semibold mt-1">Break Even + Pure Profit From Here</div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-blue-500 rounded-full w-12 h-12 flex items-center justify-center flex-shrink-0 font-bold text-white">12</div>
                  <div className="flex-1">
                    <div className="font-bold text-white mb-1">Month 12: $7,800+ Annual Cash Flow</div>
                    <div className="text-slate-400 text-sm">From just ONE property - most students have 2-3 by now</div>
                    <div className="text-green-400 font-semibold mt-1 text-xl">521% ROI + Property Equity</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center mt-8">
              <p className="text-slate-300 italic text-lg">
                "The average student makes their investment back in <span className="text-yellow-500 font-bold">2.3 months</span>. 
                After that, it's pure profit for life."
              </p>
            </div>
          </div>

          {/* Price Announcement */}
          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-lg p-8 text-center mb-8 shadow-2xl">
            <div className="text-white">
              {/* Value Badge */}
              <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
                <div className="bg-yellow-500/20 border-2 border-yellow-500 rounded-full px-6 py-2">
                  <span className="text-yellow-300 font-black text-lg">💎 $10,455 Total Value</span>
                </div>
                <div className="bg-green-500/20 border-2 border-green-400 rounded-full px-6 py-2">
                  <span className="text-green-300 font-black text-lg">You Save 91%!</span>
                </div>
              </div>
              
              <h2 className="text-3xl font-black mb-4">
                🎯 APRIL COHORT SPECIAL PRICING ⭐ APRIL SPECIAL ⭐
              </h2>
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="text-2xl line-through opacity-75">${nextCohortPrice}</div>
                <div className="text-7xl font-black">${price}</div>
              </div>
              <div className="text-3xl font-bold mb-6 text-yellow-300">
                Save ${nextCohortPrice - price} - April Cohort ONLY! ⭐ April Special
              </div>
              
              {/* Cohort Details Card */}
              <div className="bg-black/30 rounded-lg p-6 max-w-3xl mx-auto mb-6">
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="text-yellow-400 font-black text-2xl mb-1">{spotsRemaining}</div>
                    <div className="text-sm">Spots Left</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="text-yellow-400 font-black text-2xl mb-1">Apr 25th</div>
                    <div className="text-sm">Cohort Starts</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="text-yellow-400 font-black text-2xl mb-1">${nextCohortPrice}</div>
                    <div className="text-sm">Next Cohort Price</div>
                  </div>
                </div>
                
                <div className="text-left space-y-3">
                  <h3 className="font-black text-xl text-yellow-400 mb-3">Why We Limit to 50 Students:</h3>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span className="text-lg">Personal attention during live Q&A calls (impossible with 500+ students)</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span className="text-lg">Dedicated group accountability and peer support network</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span className="text-lg">Quality implementation help from instructors (not just video watching)</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/20 rounded-lg p-5 max-w-2xl mx-auto">
                <AlertCircle className="inline w-6 h-6 mr-2 mb-1" />
                <strong className="text-xl">WHAT HAPPENS IF YOU WAIT:</strong>
                <div className="mt-4 text-left space-y-3">
                  <div className="flex items-start gap-2">
                    <span className="text-red-300 font-black">❌</span>
                    <div>
                      <div className="font-bold">3 Months of Lost Cash Flow</div>
                      <div className="text-sm opacity-90">$1,950-$3,120 in potential rent you could be collecting</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-red-300 font-black">❌</span>
                    <div>
                      <div className="font-bold">No Group Momentum</div>
                      <div className="text-sm opacity-90">Self-study only - no accountability partners or live support</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-red-300 font-black">❌</span>
                    <div>
                      <div className="font-bold">Pay ${nextCohortPrice - price} More</div>
                      <div className="text-sm opacity-90">June cohort price increases to ${nextCohortPrice}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="max-w-4xl mx-auto mb-12 text-center">
            <Button
              onClick={() => handleEnrollClick('btn-comparison', 'comparison', 'JOIN APRIL COHORT - $997')}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
            >
              JOIN APRIL COHORT - $997
            </Button>
            <p className="text-slate-400 text-sm mt-3">
              🔒 Secure payment via Whop • Instant access after payment
            </p>
          <TrustBadges /></div>

          {/* Live Implementation Calendar */}
          <div className="max-w-4xl mx-auto mb-8">
            <Card className="bg-slate-800 border-slate-600">
              <CardContent className="p-8">
                <h3 className="text-2xl font-black text-white mb-6 text-center">
                  📅 Live Implementation Calendar - April Cohort ⭐
                </h3>
                <p className="text-slate-300 text-center mb-6">
                  Join live workshops, get your deals reviewed, and implement alongside your cohort
                </p>
                <div className="space-y-4">
                  <div className="bg-slate-900 rounded-lg p-5 border-l-4 border-blue-500">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-black text-white text-lg">Week 1: Deal Analysis Workshop</div>
                      <Badge className="bg-blue-600">LIVE</Badge>
                    </div>
                    <div className="text-slate-400 text-sm mb-2">May 1st, 2026 • 8:00 PM ET</div>
                    <p className="text-slate-300">Walk through real deals together, learn to spot winners vs. losers</p>
                  </div>
                  
                  <div className="bg-slate-900 rounded-lg p-5 border-l-4 border-purple-500">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-black text-white text-lg">Week 2: HUD Paperwork Deep Dive</div>
                      <Badge className="bg-purple-600">LIVE</Badge>
                    </div>
                    <div className="text-slate-400 text-sm mb-2">May 8th, 2026 • 8:00 PM ET</div>
                    <p className="text-slate-300">Master the forms, applications, and approval process step-by-step</p>
                  </div>
                  
                  <div className="bg-slate-900 rounded-lg p-5 border-l-4 border-yellow-500">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-black text-white text-lg">Week 3: Property Submission Deadline</div>
                      <Badge className="bg-yellow-600">MILESTONE</Badge>
                    </div>
                    <div className="text-slate-400 text-sm mb-2">May 15th, 2026</div>
                    <p className="text-slate-300">Submit your first property for group review and feedback</p>
                  </div>
                  
                  <div className="bg-slate-900 rounded-lg p-5 border-l-4 border-green-500">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-black text-white text-lg">Week 4: Group Deal Review Session</div>
                      <Badge className="bg-green-600">LIVE</Badge>
                    </div>
                    <div className="text-slate-400 text-sm mb-2">May 22nd, 2026 • 8:00 PM ET</div>
                    <p className="text-slate-300">Get personalized feedback on your deals from expert instructors</p>
                  </div>
                </div>
                
                <div className="mt-6 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg p-4 text-center">
                  <div className="text-white font-bold mb-2">🔴 Next Live Q&A Call</div>
                  <div className="text-yellow-300 text-lg font-black">April 29th, 2026 • 7:00 PM ET</div>
                  <div className="text-slate-300 text-sm mt-1">Get your questions answered in real-time</div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* VISUAL PROOF SECTION - Dashboard Preview */}
          <div className="max-w-6xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-white text-center mb-8">
              A Look Inside Your<br /><span className="text-yellow-400">Section 8 Command Center</span>
            </h2>
            
            {/* Dashboard Screenshot */}
            <div className="bg-slate-900 rounded-xl border border-slate-700 p-2 md:p-4 shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500"></div>
               
               {/* Browser Header */}
               <div className="flex gap-2 mb-4 px-2">
                 <div className="w-3 h-3 rounded-full bg-red-500"></div>
                 <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                 <div className="w-3 h-3 rounded-full bg-green-500"></div>
               </div>

               {/* Actual Dashboard Image */}
               <div className="relative rounded-lg overflow-hidden">
                 <img 
                   src="/Section8 Landlord Cashflow Academy Dashboard.png" 
                   alt="Section 8 Landlord Cashflow Academy Dashboard"
                   className="w-full h-auto"
                   loading="lazy"
                 />
               </div>
            </div>
            <p className="text-center text-slate-400 mt-4 italic">
              *Actual screenshots from the member's area. You get immediate access to all tools.
            </p>
          </div>

          {/* CTA Button */}
          <div className="text-center mb-12">
            <button
              onClick={() => handleEnrollClick('btn-toolkit-preview', 'toolkit-preview', `JOIN APRIL COHORT - $${price}`)}
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all animate-pulse cursor-pointer inline-flex items-center gap-3"
            >
              <DollarSign className="w-8 h-8" />
              JOIN APRIL COHORT - ${price}
            </button>
            <p className="text-slate-300 mt-4 text-sm">
              🔒 Secure payment via Whop • Instant access after payment
            </p>
            <TrustBadges />
            <div className="mt-4">
              <p className="text-green-400 font-black text-xl mb-2">
                ✅ Only {spotsRemaining} Spots Remaining in April Cohort
              </p>
              <p className="text-yellow-300 text-lg max-w-2xl mx-auto">
                Secure your spot now before we fill up. Next cohort is 90+ days away at ${nextCohortPrice}!
              </p>
            </div>
          </div>
        </div>

        {/* What You Get Section */}
        <div className="max-w-6xl mx-auto mb-12">
          <h2 className="text-4xl font-black text-white text-center mb-12">
            What's Inside the Section 8 Landlord Cashflow Academy
          </h2>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {[
              {
                module: "Module 1",
                title: "Section 8 Fundamentals",
                items: [
                  "How HUD vouchers work (insider knowledge)",
                  "State-by-state program differences",
                  "Property eligibility requirements"
                ]
              },
              {
                module: "Module 2",
                title: "Market Selection Mastery",
                items: [
                  "5-factor market analysis framework",
                  "Population growth indicators",
                  "Voucher wait-list analysis"
                ]
              },
              {
                module: "Module 3",
                title: "Deal Analysis & Acquisition",
                items: [
                  "Deal Calculator Tool (instant profitability)",
                  "Negotiation strategies for motivated sellers",
                  "Financing options for Section 8 properties"
                ]
              },
              {
                module: "Module 4",
                title: "Tenant Screening & Placement",
                items: [
                  "Tenant Scorecard System",
                  "HUD inspection preparation checklist",
                  "Legal compliance and lease templates"
                ]
              },
              {
                module: "Module 5",
                title: "Property Management & Scale",
                items: [
                  "Maintenance scheduling systems",
                  "Housing authority relationship management",
                  "Portfolio expansion (1 to 10 properties)"
                ]
              },
              {
                module: "Module 6",
                title: "Compliance & Risk Management",
                items: [
                  "Fair Housing Law essentials",
                  "Inspection readiness protocols",
                  "Exit strategies and optimization"
                ]
              },
            ].map((module, index) => (
              <Card key={index} className="bg-slate-800 border-slate-600">
                <CardContent className="p-6">
                  <Badge className="mb-3 bg-blue-600">{module.module}</Badge>
                  <h3 className="text-2xl font-bold text-white mb-4">{module.title}</h3>
                  <ul className="space-y-2">
                    {module.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-slate-300">
                        <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Plug-and-Play Toolkit Section */}
        <div className="max-w-6xl mx-auto mb-12 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-2xl p-10">
          <h2 className="text-4xl font-black text-white text-center mb-4">
            🛠️ Your Section 8 Plug-and-Play Toolkit
          </h2>
          <p className="text-center text-slate-200 text-xl mb-10">
            Stop building from scratch. Get battle-tested tools you can use TODAY:
          </p>

          {/* System 1: Deal Finder & Analyzer */}
          <div className="mb-10">
            <div className="bg-blue-900/40 border-2 border-blue-500/50 rounded-xl p-8 mb-6">
              <div className="flex items-center gap-3 mb-6">
                <Calculator className="w-10 h-10 text-blue-400" />
                <h3 className="text-3xl font-black text-white">System 1: Deal Finder & Analyzer</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-slate-800 rounded-lg p-6 border-2 border-yellow-500/50">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-xl font-bold text-white">Deal Calculator Tool</h4>
                    <Badge className="bg-yellow-500 text-slate-900">$497</Badge>
                  </div>
                  <p className="text-slate-300 mb-4">Analyze any property in 30 seconds. Instant cash flow projections, ROI calculations, expense breakdowns.</p>
                  <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                    <img src="/sales/Deal Calculator.png" alt="Deal Calculator Tool" className="w-full h-full object-cover" loading="lazy" />
                  </div>
                </div>
                <div className="bg-slate-800 rounded-lg p-6 border-2 border-yellow-500/50">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-xl font-bold text-white">Market Selection Spreadsheet</h4>
                    <Badge className="bg-yellow-500 text-slate-900">$597</Badge>
                  </div>
                  <p className="text-slate-300 mb-4">50 pre-ranked Section 8 markets. Sort by cash flow, appreciation, voucher demand. Find your goldmine.</p>
                  <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                    <img src="/sales/Market Selection Spreadsheet.png" alt="Market Selection Spreadsheet" className="w-full h-full object-cover" loading="lazy" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* System 2: Compliance Shield */}
          <div className="mb-10">
            <div className="bg-green-900/40 border-2 border-green-500/50 rounded-xl p-8 mb-6">
              <div className="flex items-center gap-3 mb-6">
                <Shield className="w-10 h-10 text-green-400" />
                <h3 className="text-3xl font-black text-white">System 2: Compliance Shield</h3>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-slate-800 rounded-lg p-6 border-2 border-yellow-500/50">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-bold text-white">Property Compliance Checklist</h4>
                    <Badge className="bg-yellow-500 text-slate-900 text-xs">$297</Badge>
                  </div>
                  <p className="text-slate-300 text-sm mb-4">47-point inspection checklist. Pass HUD inspections first time, every time.</p>
                  <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                    <img src="/sales/Property Compliance Checklist.png" alt="Property Compliance Checklist" className="w-full h-full object-cover" loading="lazy" />
                  </div>
                </div>
                <div className="bg-slate-800 rounded-lg p-6 border-2 border-yellow-500/50">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-bold text-white">Tenant Screening Framework</h4>
                    <Badge className="bg-yellow-500 text-slate-900 text-xs">$397</Badge>
                  </div>
                  <p className="text-slate-300 text-sm mb-4">Scorecard system. Zero evictions. Only quality tenants.</p>
                  <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                    <img src="/sales/Tenant Screening Framework.png" alt="Tenant Screening Framework" className="w-full h-full object-cover" loading="lazy" />
                  </div>
                </div>
                <div className="bg-slate-800 rounded-lg p-6 border-2 border-yellow-500/50">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-bold text-white">Lease Agreement Templates</h4>
                    <Badge className="bg-yellow-500 text-slate-900 text-xs">$497</Badge>
                  </div>
                  <p className="text-slate-300 text-sm mb-4">50-state templates. HUD-approved. Attorney-reviewed.</p>
                  <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                    <img src="/sales/Lease Agreement Templates.png" alt="Lease Agreement Templates" className="w-full h-full object-cover" loading="lazy" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* System 3: Scaling Blueprint */}
          <div className="mb-6">
            <div className="bg-purple-900/40 border-2 border-purple-500/50 rounded-xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <TrendingUp className="w-10 h-10 text-purple-400" />
                <h3 className="text-3xl font-black text-white">System 3: Scaling Blueprint</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-slate-800 rounded-lg p-6 border-2 border-yellow-500/50">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-xl font-bold text-white">Entity Structure Diagram</h4>
                    <Badge className="bg-yellow-500 text-slate-900">$297</Badge>
                  </div>
                  <p className="text-slate-300 mb-4">LLC setup blueprint for asset protection. Shield your properties from lawsuits.</p>
                  <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                    <img src="/sales/Entity Structure Diagram.png" alt="Entity Structure Diagram" className="w-full h-full object-cover" loading="lazy" />
                  </div>
                </div>
                <div className="bg-slate-800 rounded-lg p-6 border-2 border-yellow-500/50">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-xl font-bold text-white">Insider Investor Interviews</h4>
                    <Badge className="bg-yellow-500 text-slate-900">$997</Badge>
                  </div>
                  <p className="text-slate-300 mb-4">7-figure portfolio owners share strategies. Learn from those who've done it.</p>
                  <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                    <img src="/sales/Insider Interview.png" alt="Insider Investor Interviews" className="w-full h-full object-cover" loading="lazy" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Plus Additional Tools */}
          <div className="bg-slate-900/50 rounded-xl p-6 mb-6">
            <h4 className="text-xl font-bold text-white mb-4 text-center">Plus These Additional Tools:</h4>
            <div className="grid md:grid-cols-4 gap-4">
              <div className="bg-slate-800 p-4 rounded-lg text-center">
                <div className="text-slate-400 text-xs mb-1">$297 VALUE</div>
                <div className="text-white font-semibold text-sm">Inspection Readiness Checklist</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-lg text-center">
                <div className="text-slate-400 text-xs mb-1">$297 VALUE</div>
                <div className="text-white font-semibold text-sm">PHA Vetting Checklist</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-lg text-center">
                <div className="text-slate-400 text-xs mb-1">$397 VALUE</div>
                <div className="text-white font-semibold text-sm">Risk Mitigation Framework</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-lg text-center">
                <div className="text-slate-400 text-xs mb-1">$197 VALUE</div>
                <div className="text-white font-semibold text-sm">Seller Call Scripts</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-lg text-center">
                <div className="text-slate-400 text-xs mb-1">$297 VALUE</div>
                <div className="text-white font-semibold text-sm">Negotiation Templates</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-lg text-center">
                <div className="text-slate-400 text-xs mb-1">$197 VALUE</div>
                <div className="text-white font-semibold text-sm">Offer Framing Language</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-lg text-center">
                <div className="text-slate-400 text-xs mb-1">$197 VALUE</div>
                <div className="text-white font-semibold text-sm">Follow-Up Email Templates</div>
              </div>
              <div className="bg-slate-800 p-4 rounded-lg text-center">
                <div className="text-slate-400 text-xs mb-1">$1,597 VALUE</div>
                <div className="text-white font-semibold text-sm">Lifetime Community Access</div>
              </div>
            </div>
          </div>

          <div className="text-center mt-8">
            <div className="bg-yellow-500 text-slate-900 inline-block px-8 py-4 rounded-lg font-black text-3xl">
              Total Bonus Value: $10,455
            </div>
          </div>
        </div>

        {/* Instructor Bio Section */}
        <div className="max-w-4xl mx-auto mb-16">
          <Card className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 border-2 border-yellow-500/30">
            <CardContent className="p-8">
              <h2 className="text-3xl font-black text-white text-center mb-8">
                Meet Your Instructor
              </h2>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-shrink-0">
                  <div className="w-48 h-48 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 p-1">
                    <Image
                      src="/Phils-Teguki.webp"
                      alt="Phil - Section 8 Investing Expert"
                      width={192}
                      height={192}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-2xl font-black text-yellow-400 mb-2">Phil - Section 8 Investing Expert</h3>
                  <p className="text-slate-300 mb-4">
                    <span className="font-bold text-white">50+ Section 8 Units</span> owned • 
                    <span className="font-bold text-white"> $17M+ Portfolio</span> value • 
                    <span className="font-bold text-white"> 800+ Students</span> trained
                  </p>
                  <p className="text-slate-400 mb-4">
                    "I started with nothing—no connections, no trust fund, no real estate experience. 
                    Just a determination to build passive income. After years of testing, failing, 
                    and refining my system, I've helped over 800 students build their own Section 8 portfolios. 
                    Now I'm sharing the exact blueprint that transformed my financial life."
                  </p>
                  <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                    <div className="bg-slate-700/50 rounded-lg px-4 py-2">
                      <div className="text-yellow-400 font-bold">50+</div>
                      <div className="text-xs text-slate-400">Section 8 Units Owned</div>
                    </div>
                    <div className="bg-slate-700/50 rounded-lg px-4 py-2">
                      <div className="text-yellow-400 font-bold">$17M+</div>
                      <div className="text-xs text-slate-400">Portfolio Value</div>
                    </div>
                    <div className="bg-slate-700/50 rounded-lg px-4 py-2">
                      <div className="text-yellow-400 font-bold">800+</div>
                      <div className="text-xs text-slate-400">Students Trained</div>
                    </div>
                    <div className="bg-slate-700/50 rounded-lg px-4 py-2">
                      <div className="text-yellow-400 font-bold">92%</div>
                      <div className="text-xs text-slate-400">Occupancy Rate</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Testimonials - Scrolling Carousel */}
        <div className="mb-12 overflow-hidden">
          <h2 className="text-4xl font-black text-white text-center mb-12 max-w-6xl mx-auto px-4">
            Real Results From Real Students
          </h2>

          <div className="relative">
            <style jsx>{`
              @keyframes scroll {
                0% {
                  transform: translateX(0);
                }
                100% {
                  transform: translateX(-50%);
                }
              }
              .scroll-container:hover .scroll-content {
                animation-play-state: paused;
              }
              .scroll-content {
                animation: scroll 60s linear infinite;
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

          {/* Video Testimonials */}
          <div className="mt-12 mb-12 overflow-hidden">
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
        </div>

        {/* CTA Button */}
        <div className="max-w-4xl mx-auto mb-12 text-center">
          <Button
            onClick={() => handleEnrollClick('btn-testimonials', 'testimonials', 'JOIN APRIL COHORT - $997')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
          >
            JOIN APRIL COHORT - $997
          </Button>
          <p className="text-slate-400 text-sm mt-3">
            🔒 Secure payment via Whop • Instant access after payment
          </p>
        <TrustBadges /></div>

        {/* WHAT'S INCLUDED IN YOUR COHORT */}
        <div className="max-w-6xl mx-auto mb-16">
          <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-2xl p-10 border-2 border-blue-500/40">
            <h2 className="text-4xl font-black text-white text-center mb-4">
              What's Included in <span className="text-yellow-500">Your Cohort</span>
            </h2>
            <p className="text-center text-slate-300 mb-12 text-lg">
              This isn't a pre-recorded course dump. You're joining a live, intimate cohort with direct access to me.
            </p>

            <div className="grid md:grid-cols-2 gap-8 mb-12">
              {/* Cohort Kickoff */}
              <div className="bg-slate-900 rounded-xl p-6 border border-yellow-500/30">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-6 h-6 text-slate-900" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-2">🔥 Live Cohort Kickoff</h4>
                    <p className="text-slate-300 mb-3">
                      <strong className="text-yellow-500">Saturday, April 25th @ 12pm EST</strong>
                    </p>
                    <p className="text-slate-400 text-sm">
                      2-hour orientation where we set goals, answer questions, and map your first 90 days. Recording provided if you can't make it live.
                    </p>
                  </div>
                </div>
              </div>

              {/* Monthly Q&A */}
              <div className="bg-slate-900 rounded-xl p-6 border border-yellow-500/30">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Video className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-2">💬 Monthly Live Q&A Sessions</h4>
                    <p className="text-slate-300 mb-3">
                      <strong className="text-green-500">Every First Thursday @ 7pm EST</strong>
                    </p>
                    <ul className="text-slate-400 text-sm space-y-1">
                      <li>• Apr 30th - Market Selection Deep Dive</li>
                      <li>• May 30th - Deal Analysis Walkthroughs</li>
                      <li>• Jun 27th - Tenant Screening Best Practices</li>
                      <li>• Jul 25th - Property Management Automation</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Personal Deal Reviews */}
              <div className="bg-slate-900 rounded-xl p-6 border border-yellow-500/30">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-2">📊 Personal Deal Reviews</h4>
                    <p className="text-slate-300 mb-3">
                      <strong className="text-purple-500">48-Hour Turnaround Guaranteed</strong>
                    </p>
                    <p className="text-slate-400 text-sm">
                      Submit any property you're considering, and I'll review the numbers, location, and potential issues. No more guessing if a deal is good—get expert eyes on it before you pull the trigger.
                    </p>
                  </div>
                </div>
              </div>

              {/* Private Community */}
              <div className="bg-slate-900 rounded-xl p-6 border border-yellow-500/30">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white mb-2">👥 Private Student Community</h4>
                    <p className="text-slate-300 mb-3">
                      <strong className="text-blue-500">50 Students Max - No Noise</strong>
                    </p>
                    <p className="text-slate-400 text-sm">
                      Network with serious investors at your level. Share deals, ask questions, and collaborate on larger projects. This isn't a Facebook group with 10,000 lurkers—it's a tight-knit mastermind.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Cohort Schedule Grid */}
            <div className="bg-slate-900 rounded-xl p-8 border border-slate-700">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">📅 Your Cohort Schedule (Apr - Aug 2026)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="pb-3 text-yellow-500 font-bold">Date</th>
                      <th className="pb-3 text-yellow-500 font-bold">Event</th>
                      <th className="pb-3 text-yellow-500 font-bold">Duration</th>
                      <th className="pb-3 text-yellow-500 font-bold">Format</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-300">
                    <tr className="border-b border-slate-700/50">
                      <td className="py-3 font-semibold">Apr 25, 2026</td>
                      <td className="py-3">Cohort Kickoff</td>
                      <td className="py-3">2 hours</td>
                      <td className="py-3"><span className="px-2 py-1 bg-red-600 text-white text-xs rounded">LIVE</span></td>
                    </tr>
                    <tr className="border-b border-slate-700/50">
                      <td className="py-3 font-semibold">Apr 30, 2026</td>
                      <td className="py-3">Q&A - Market Selection</td>
                      <td className="py-3">90 min</td>
                      <td className="py-3"><span className="px-2 py-1 bg-red-600 text-white text-xs rounded">LIVE</span></td>
                    </tr>
                    <tr className="border-b border-slate-700/50">
                      <td className="py-3 font-semibold">May 30, 2026</td>
                      <td className="py-3">Q&A - Deal Analysis</td>
                      <td className="py-3">90 min</td>
                      <td className="py-3"><span className="px-2 py-1 bg-red-600 text-white text-xs rounded">LIVE</span></td>
                    </tr>
                    <tr className="border-b border-slate-700/50">
                      <td className="py-3 font-semibold">Jun 27, 2026</td>
                      <td className="py-3">Q&A - Tenant Screening</td>
                      <td className="py-3">90 min</td>
                      <td className="py-3"><span className="px-2 py-1 bg-red-600 text-white text-xs rounded">LIVE</span></td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold">Jul 25, 2026</td>
                      <td className="py-3">Q&A - Property Management</td>
                      <td className="py-3">90 min</td>
                      <td className="py-3"><span className="px-2 py-1 bg-red-600 text-white text-xs rounded">LIVE</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-6 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                <p className="text-yellow-500 font-bold mb-2">⚠️ Why Only 50 Students Per Cohort?</p>
                <p className="text-slate-300 text-sm">
                  I personally review every deal submission. I personally answer questions in the Q&A sessions. If we had 500 students, that would be impossible. Quality over quantity—period. Once we hit 50 students, enrollment closes until the next cohort.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div className="max-w-4xl mx-auto mb-12 text-center">
          <Button
            onClick={() => handleEnrollClick('btn-cohort-details', 'cohort-details', 'JOIN APRIL COHORT - $997')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
          >
            JOIN APRIL COHORT - $997
          </Button>
          <p className="text-slate-400 text-sm mt-3">
            🔒 Secure payment via Whop • Instant access after payment
          </p>
        <TrustBadges /></div>

        {/* Student Success Board */}
        <div className="max-w-6xl mx-auto mb-12 bg-gradient-to-br from-green-900/20 to-blue-900/20 rounded-2xl p-10 border-2 border-green-500/30">
          <h2 className="text-4xl font-black text-white text-center mb-4">
            📊 Live Student Results Dashboard
          </h2>
          <p className="text-center text-slate-300 mb-10 text-lg">
            Real students. Real properties. Real numbers. Updated weekly:
          </p>

          <div className="bg-slate-900/50 rounded-xl p-8">
            <div className="grid gap-6">
              {/* Student Result 1 - Just Closed First Deal */}
              <div className="bg-slate-800 border border-green-500/30 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="bg-green-600 text-white text-xs">JUST CLOSED FIRST DEAL</Badge>
                      <span className="text-slate-400 text-sm">14 days ago</span>
                    </div>
                    <div className="font-bold text-white text-lg">John D. - Atlanta, GA</div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400 text-xs">JOINED</div>
                    <div className="text-white font-bold">4 months ago</div>
                  </div>
                </div>
                <div className="text-slate-400 text-xs mb-4">
                  Timeline: 45 days learning → 60 days deal hunting → 30 days closing
                </div>
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Properties</div>
                    <div className="text-yellow-500 font-black text-2xl">1</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Purchase Price</div>
                    <div className="text-white font-bold text-lg">$145,000</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Down Payment</div>
                    <div className="text-white font-bold text-lg">$22,000</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Monthly Cash Flow</div>
                    <div className="text-green-500 font-black text-2xl">$750</div>
                  </div>
                </div>
                <div className="mt-4 bg-yellow-500/10 border border-yellow-500/30 rounded p-3">
                  <p className="text-xs text-slate-300">
                    <strong>John's Journey:</strong> Analyzed 47 properties, made 12 offers, 
                    attended 8 live Q&A calls, submitted 6 deals for review before closing his first property.
                  </p>
                </div>
              </div>

              {/* Student Result 2 - Now Has 3+ Properties */}
              <div className="bg-slate-800 border border-blue-500/30 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="bg-blue-600 text-white text-xs">NOW HAS 3+ PROPERTIES</Badge>
                      <span className="text-slate-400 text-sm">Active portfolio</span>
                    </div>
                    <div className="font-bold text-white text-lg">Sarah M. - Texas</div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400 text-xs">JOINED</div>
                    <div className="text-white font-bold">10 months ago</div>
                  </div>
                </div>
                <div className="text-slate-400 text-xs mb-4">
                  Timeline: First deal at 90 days → Second at 6 months → Third at 9 months
                </div>
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Properties</div>
                    <div className="text-yellow-500 font-black text-2xl">3</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Total Invested</div>
                    <div className="text-white font-bold text-lg">$385,000</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Total Down</div>
                    <div className="text-white font-bold text-lg">$68,000</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Monthly Cash Flow</div>
                    <div className="text-green-500 font-black text-2xl">$2,100</div>
                  </div>
                </div>
                <div className="mt-4 bg-yellow-500/10 border border-yellow-500/30 rounded p-3">
                  <p className="text-xs text-slate-300">
                    <strong>Sarah's Journey:</strong> Former nurse, no real estate experience. Analyzed 80+ properties, 
                    attended every live call, used creative financing on property #2 and #3.
                  </p>
                </div>
              </div>

              {/* Student Result 3 - Replaced Income */}
              <div className="bg-slate-800 border border-purple-500/30 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className="bg-purple-600 text-white text-xs">REPLACED FULL-TIME INCOME</Badge>
                      <span className="text-slate-400 text-sm">Financial freedom achieved</span>
                    </div>
                    <div className="font-bold text-white text-lg">Mike R. - Ohio</div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-400 text-xs">JOINED</div>
                    <div className="text-white font-bold">14 months ago</div>
                  </div>
                </div>
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Properties</div>
                    <div className="text-yellow-500 font-black text-2xl">5</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Portfolio Value</div>
                    <div className="text-white font-bold text-lg">$725,000</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Total Equity</div>
                    <div className="text-white font-bold text-lg">$142,000</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">Monthly Cash Flow</div>
                    <div className="text-green-500 font-black text-2xl">$3,400</div>
                  </div>
                </div>
              </div>

              {/* More Recent Results */}
              <div className="grid md:grid-cols-3 gap-4 mt-6">
                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                  <div className="text-slate-400 text-xs mb-2">Jennifer K. • Cleveland, OH</div>
                  <div className="text-white font-bold mb-1">2 properties • $1,250/mo</div>
                  <div className="text-slate-500 text-xs">Joined 5 months ago</div>
                </div>
                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                  <div className="text-slate-400 text-xs mb-2">David L. • Indianapolis, IN</div>
                  <div className="text-white font-bold mb-1">4 properties • $2,800/mo</div>
                  <div className="text-slate-500 text-xs">Joined 11 months ago</div>
                </div>
                <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                  <div className="text-slate-400 text-xs mb-2">Lisa P. • Memphis, TN</div>
                  <div className="text-white font-bold mb-1">1 property • $650/mo</div>
                  <div className="text-slate-500 text-xs">Joined 4 months ago</div>
                </div>
              </div>
            </div>

            <div className="mt-8 text-center">
              <p className="text-slate-400 text-sm italic">
                * Names abbreviated for privacy. All numbers verified through student portfolio submissions. 
                Updated weekly as new students close deals.
              </p>
            </div>
          </div>

          <div className="mt-8 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6 text-center">
            <p className="text-yellow-500 font-bold text-xl mb-2">🚀 Your Name Could Be Here</p>
            <p className="text-white text-lg">
              Join the April cohort and we'll be tracking YOUR first deal in 60-120 days.
            </p>
          </div>
        </div>

        {/* WHAT HAPPENS NEXT SECTION */}
        <div className="max-w-4xl mx-auto mb-16 bg-slate-900 rounded-xl p-8 border border-slate-700">
           <h3 className="text-2xl font-bold text-white mb-6 text-center">What Happens After You Click "Enroll"?</h3>
           <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center relative">
                 <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4 z-10 relative">1</div>
                 <div className="hidden md:block absolute top-6 left-1/2 w-full h-1 bg-slate-700 -z-0"></div>
                 <h4 className="text-white font-bold mb-2">Secure Checkout</h4>
                 <p className="text-sm text-slate-400">Complete the 256-bit secure order form.</p>
              </div>
              <div className="text-center relative">
                 <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4 z-10 relative">2</div>
                 <div className="hidden md:block absolute top-6 left-1/2 w-full h-1 bg-slate-700 -z-0"></div>
                 <h4 className="text-white font-bold mb-2">Instant Login</h4>
                 <p className="text-sm text-slate-400">Check your email for your username & password.</p>
              </div>
              <div className="text-center relative">
                 <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto mb-4 z-10 relative">3</div>
                 <h4 className="text-white font-bold mb-2">Start Learning</h4>
                 <p className="text-sm text-slate-400">Log in and watch the first module instantly.</p>
              </div>
           </div>
           <div className="text-center mt-6">
              <div className="inline-flex items-center gap-2 text-slate-400 text-sm">
                 <Lock className="w-4 h-4" /> 
                 <span>Your access is protected by our 90-Day Guarantee</span>
              </div>
           </div>
        </div>

        {/* What You're Probably Thinking - Objections Section */}
        <div className="max-w-5xl mx-auto mb-12 bg-slate-900 rounded-2xl p-10 border-2 border-slate-700">
          <h2 className="text-4xl font-black text-white text-center mb-4">
            💭 What You're Probably Thinking...
          </h2>
          <p className="text-center text-slate-400 mb-10 text-lg">
            Let's address the elephant in the room:
          </p>

          <div className="space-y-6">
            {/* Objection 1 */}
            <div className="bg-slate-800 rounded-xl p-6 border-l-4 border-red-500">
              <h4 className="text-xl font-bold text-white mb-3">
                <AlertCircle className="inline w-6 h-6 text-red-500 mr-2" />
                "I don't have $50k to start buying properties..."
              </h4>
              <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-4">
                <p className="text-green-400 font-semibold mb-2">✅ HERE'S THE TRUTH:</p>
                <p className="text-slate-300">
                  Most students start with <span className="font-bold text-white">$15K-$25K</span>. We teach 3 creative financing strategies: 
                  seller financing, partnership structures, and low-money-down programs specifically for Section 8 properties. 
                  One student started with $12K and now has 4 properties.
                </p>
              </div>
            </div>

            {/* Objection 2 */}
            <div className="bg-slate-800 rounded-xl p-6 border-l-4 border-red-500">
              <h4 className="text-xl font-bold text-white mb-3">
                <AlertCircle className="inline w-6 h-6 text-red-500 mr-2" />
                "Section 8 tenants are terrible and will destroy my property..."
              </h4>
              <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-4">
                <p className="text-green-400 font-semibold mb-2">✅ HERE'S THE TRUTH:</p>
                <p className="text-slate-300">
                  We screen for <span className="font-bold text-white">working professionals, elderly, and disabled</span> tenants—
                  many treat properties BETTER than market-rate renters because they know losing their voucher (which they waited years for) 
                  means homelessness. Our Tenant Scorecard has a <span className="font-bold text-white">0% eviction rate</span> among students who use it.
                </p>
              </div>
            </div>

            {/* Objection 3 */}
            <div className="bg-slate-800 rounded-xl p-6 border-l-4 border-red-500">
              <h4 className="text-xl font-bold text-white mb-3">
                <AlertCircle className="inline w-6 h-6 text-red-500 mr-2" />
                "What if the government ends the Section 8 program?"
              </h4>
              <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-4">
                <p className="text-green-400 font-semibold mb-2">✅ HERE'S THE TRUTH:</p>
                <p className="text-slate-300">
                  Section 8 has existed since <span className="font-bold text-white">1974</span>—over 50 years. 
                  During the 2008 crash, funding INCREASED by 40%. During COVID, funding increased again. 
                  There are currently <span className="font-bold text-white">2.3 million households</span> on Section 8, 
                  with 4 million more on waiting lists. The program isn't going anywhere.
                </p>
              </div>
            </div>

            {/* Objection 4 */}
            <div className="bg-slate-800 rounded-xl p-6 border-l-4 border-red-500">
              <h4 className="text-xl font-bold text-white mb-3">
                <AlertCircle className="inline w-6 h-6 text-red-500 mr-2" />
                "I'm not a handyman—I can't fix properties myself..."
              </h4>
              <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-4">
                <p className="text-green-400 font-semibold mb-2">✅ HERE'S THE TRUTH:</p>
                <p className="text-slate-300">
                  Section 8 requires properties meet <span className="font-bold text-white">basic HUD standards</span> = 
                  FEWER emergency repairs than beat-up market-rate rentals. Plus, we teach you how to hire and manage contractors. 
                  You don't swing hammers—you manage people. Most students hire out 100% of maintenance.
                </p>
              </div>
            </div>

            {/* Objection 5 */}
            <div className="bg-slate-800 rounded-xl p-6 border-l-4 border-red-500">
              <h4 className="text-xl font-bold text-white mb-3">
                <AlertCircle className="inline w-6 h-6 text-red-500 mr-2" />
                "This sounds too good to be true..."
              </h4>
              <div className="bg-green-900/30 border border-green-500/30 rounded-lg p-4">
                <p className="text-green-400 font-semibold mb-2">✅ HERE'S THE TRUTH:</p>
                <p className="text-slate-300">
                  It's <span className="font-bold text-white">not sexy</span>. It's bureaucratic. There's paperwork. 
                  There are inspections. But the checks clear every month like clockwork. That's why most "gurus" don't teach it—
                  they want to sell you on glamorous Airbnbs and house flipping. We sell boring, reliable cash flow.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 bg-blue-900/30 border border-blue-500/30 rounded-xl p-6 text-center">
            <p className="text-blue-400 font-bold text-xl mb-2">Still have concerns?</p>
            <p className="text-white text-lg">
              That's exactly why we offer the "First Deal or Full Refund" guarantee. 
              You risk nothing. We risk everything.
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="max-w-4xl mx-auto mb-12 text-center">
          <Button
            onClick={() => handleEnrollClick('btn-guarantee', 'guarantee', 'JOIN APRIL COHORT - $997')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
          >
            JOIN APRIL COHORT - $997
          </Button>
          <p className="text-slate-400 text-sm mt-3">
            🔒 Secure payment via Whop • Instant access after payment
          </p>
        <TrustBadges /></div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto mb-12">
          <h2 className="text-4xl font-black text-white text-center mb-12">
            Frequently Asked Questions
          </h2>

          <div className="space-y-4">
            {[
              {
                q: "Why is the April cohort price lower than future cohorts?",
                a: "We limit each cohort to 50 students for quality instruction and personal attention. The April cohort is offered at $997 as an early enrollment incentive. Starting with the June cohort, the price increases to $1,779. This isn't a gimmick—it's our way of rewarding decisive action and ensuring we have committed students."
              },
              {
                q: "Do I need real estate experience?",
                a: "No. We've had complete beginners acquire their first Section 8 property within 90 days. The training is step-by-step."
              },
              {
                q: "How much money do I need to start?",
                a: "Most students start with $15,000-$30,000 for their first property. Some use creative financing or partnerships to start with less."
              },
              {
                q: "How long until I see results?",
                a: "Average time to first property: 60-90 days. Average time to $5K/month cash flow: 12-18 months with 3-5 properties."
              },
              {
                q: "What if Section 8 doesn't exist in my area?",
                a: "Section 8 exists in all 50 states. We teach you how to invest remotely if your local market isn't ideal."
              },
              {
                q: "Is there a money-back guarantee?",
                a: "Yes. Our 'Qualified Property Analysis or Full Refund' guarantee: Within 90 days, if you complete 80%+ of modules with 70%+ quiz scores, analyze 25+ properties in our system, submit 5+ for instructor review, attend 3+ live Q&A calls, and have NOT received at least ONE property marked 'approved to pursue' by our team—you get 100% refund. This is work-based: no work = no refund."
              },
              {
                q: "Can I do this part-time?",
                a: "Absolutely. This is passive income. Many students keep their jobs while building their portfolios."
              },
            ].map((faq, index) => (
              <Card key={index} className="bg-slate-800 border-slate-600">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                    <ChevronDown className="w-5 h-5 text-yellow-400" />
                    {faq.q}
                  </h3>
                  <p className="text-slate-300 pl-7">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="max-w-4xl mx-auto mb-12">
          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-none shadow-2xl">
            <CardContent className="p-12 text-center">
              <h2 className="text-4xl font-black text-white mb-6">
                Your Decision Moment
              </h2>
              <p className="text-xl text-white mb-8">
                Join 800+ certified Section 8 investors building recession-proof cash flow
              </p>

              <div className="bg-white/20 rounded-lg p-6 mb-8">
                <div className="text-white text-lg mb-4">
                  <strong>April Cohort Investment:</strong> ${price}
                </div>
                <div className="text-yellow-300 text-2xl font-black mb-4">
                  <strong>Your Savings vs. May Cohort:</strong> ${nextCohortPrice - price}
                </div>
                <div className="bg-black/30 rounded-lg p-4 mb-4">
                  <div className="text-yellow-400 text-3xl font-black mb-2">
                    {spotsRemaining} Spots Remaining
                  </div>
                  <div className="text-white text-sm">
                    in April Cohort (50 Student Limit)
                  </div>
                </div>
                <div className="text-white text-lg">
                  <strong>Potential ROI:</strong> First property pays for entire course in 2-3 months
                </div>
              </div>

              {/* VALUE STACK */}
              <div className="bg-slate-900/80 rounded-lg p-6 mb-8 text-left max-w-lg mx-auto border border-slate-600">
                <div className="text-slate-400 text-sm uppercase tracking-widest mb-4 font-bold text-center">Recap of what you get:</div>
                <ul className="space-y-2 text-sm">
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Full 12-Module Certification System</span>
                      <span className="font-bold text-white">$2,997</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Deal Calculator Software</span>
                      <span className="font-bold text-white">$497</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Market Selection Spreadsheet</span>
                      <span className="font-bold text-white">$597</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Property Compliance Checklist</span>
                      <span className="font-bold text-white">$297</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Inspection Readiness Checklist</span>
                      <span className="font-bold text-white">$297</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Tenant Screening System</span>
                      <span className="font-bold text-white">$397</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Expert Lease & Legal Templates</span>
                      <span className="font-bold text-white">$497</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>PHA Vetting Checklist</span>
                      <span className="font-bold text-white">$297</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Risk Mitigation Framework</span>
                      <span className="font-bold text-white">$397</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Entity Structure Diagram</span>
                      <span className="font-bold text-white">$297</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Seller Call Scripts</span>
                      <span className="font-bold text-white">$197</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Off-Market Negotiation Templates</span>
                      <span className="font-bold text-white">$297</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Offer Framing Language</span>
                      <span className="font-bold text-white">$197</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Follow-Up Email Templates</span>
                      <span className="font-bold text-white">$197</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Insider Investor Interviews</span>
                      <span className="font-bold text-white">$997</span>
                   </li>
                   <li className="flex justify-between items-center text-slate-300">
                      <span>Lifetime Community Access</span>
                      <span className="font-bold text-white">$1,597</span>
                   </li>
                   <li className="border-t border-slate-700 pt-3 flex justify-between items-center">
                      <span className="font-bold text-white text-base">Total Value</span>
                      <span className="font-bold text-yellow-400 text-xl line-through">$10,455</span>
                   </li>
                   <li className="flex justify-between items-center">
                      <span className="font-bold text-green-400 text-xl">You Pay Today</span>
                      <span className="font-bold text-green-400 text-2xl">${price}</span>
                   </li>
                </ul>
              </div>

              <button
                onClick={() => handleEnrollClick('btn-pricing', 'pricing', `JOIN APRIL COHORT - $${price}`)}
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-3xl px-20 py-12 rounded-lg shadow-2xl transform hover:scale-105 transition-all cursor-pointer"
              >
                JOIN APRIL COHORT - ${price}
              </button>

              <TrustBadges />

              <div className="mt-6 text-white">
                <p className="mb-2">✅ Instant Access After Payment</p>
                <p className="mb-2">✅ 90-Day Risk-Free Money-Back Guarantee</p>
                <p className="mb-2">✅ All 12 Modules + $10,455 in Bonuses</p>
                <p>✅ Live Group Calls & Implementation Support</p>
              </div>

              <div className="mt-8 bg-black/40 text-white py-5 px-6 rounded-lg border-2 border-yellow-400">
                <p className="text-2xl font-black mb-3">🚨 LET ME SAVE YOU FROM THIS $2,250 MISTAKE</p>
                <p className="text-lg leading-relaxed mb-3">
                  Every month, I get the same email:<br/>
                  <span className="italic">"Hi, I saw your presentation last month but waited. Can I still get the ${price} price?"</span>
                </p>
                <p className="text-lg leading-relaxed mb-3">
                  My answer is always <span className="font-black text-red-400">NO</span>. Here's what that costs you:
                </p>
                <ul className="text-lg mb-3 space-y-1">
                  <li>• Lost rent: $750 × 3 months = <span className="font-bold text-red-400">$2,250</span></li>
                  <li>• Higher investment: <span className="font-bold text-red-400">+${nextCohortPrice - price}</span></li>
                  <li>• Delayed timeline: <span className="font-bold text-red-400">+90 days</span></li>
                </ul>
                <p className="text-yellow-400 font-black text-xl mt-4">
                  $3,032 is what indecision costs. Your April spot expires when filled.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Guarantee Section */}
        <div className="max-w-4xl mx-auto mb-12">
          <Card className="bg-gradient-to-br from-green-900/30 to-blue-900/30 border-green-500/50 border-2">
            <CardContent className="p-10">
              <div className="text-center mb-8">
                <Image 
                  src="/100%25guarantee.png" 
                  alt="Qualified Property Analysis or Full Refund Guarantee" 
                  width={160} 
                  height={160} 
                  className="mx-auto mb-4"
                />
                <h3 className="text-3xl font-black text-white mb-2">
                  🎯 The "Qualified Property Analysis or Full Refund" Guarantee
                </h3>
                <p className="text-green-400 text-lg font-semibold">
                  Within 90 days, complete the work AND achieve ONE of these milestones:
                </p>
              </div>

              <div className="bg-slate-900/50 rounded-xl p-6 mb-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-white font-bold text-lg">Have 1 Section 8 property under contract</p>
                      <p className="text-slate-400 text-sm">You found a deal and it's moving toward closing</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-slate-500">
                    <span className="font-bold">OR</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-white font-bold text-lg">Analyzed 15+ properties, found 3+ cash flow deals</p>
                      <p className="text-slate-400 text-sm">You've identified viable opportunities using our system</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-slate-500">
                    <span className="font-bold">OR</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-white font-bold text-lg">Actively negotiating on a property from our system</p>
                      <p className="text-slate-400 text-sm">You're in talks with sellers on deals you found through our methods</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-6 mb-6">
                <h4 className="text-xl font-bold text-white mb-4">If NONE Achieved + You Did The Work = 100% Refund</h4>
                <p className="text-slate-300 mb-4">To qualify for a refund, you must have completed ALL of the following (no exceptions):</p>
                <ul className="space-y-2 text-slate-300">
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500 font-bold">✓</span>
                    <span>Completed 80%+ of course modules with quiz scores above 70%</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500 font-bold">✓</span>
                    <span>Analyzed 25+ properties using our calculator (logged in system)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500 font-bold">✓</span>
                    <span>Submitted 5+ properties for instructor review</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500 font-bold">✓</span>
                    <span>Attended 3+ live Q&A calls (recorded attendance)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500 font-bold">✓</span>
                    <span>Have NOT received at least ONE property marked "approved to pursue" by our team</span>
                  </li>
                </ul>
                <p className="text-slate-400 text-sm mt-4 italic">This ensures only serious students who complete the work can request a refund. No work = no refund.</p>
              </div>

              <div className="bg-blue-900/20 border border-blue-500/30 rounded-xl p-6">
                <h4 className="text-lg font-bold text-white mb-3">💡 Why We Can Offer This:</h4>
                <p className="text-slate-300 italic">
                  "In 12 years, we've never had a student who completed the work fail to find at least ONE viable deal. 
                  The only refunds are from people who don't do the work. If you follow the system, you WILL find deals. 
                  That's not hype—it's a statistical fact from 800+ students."
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CTA Button */}
        <div className="max-w-4xl mx-auto mb-12 text-center">
          <Button
            onClick={() => handleEnrollClick('btn-final-cta', 'final-cta', 'JOIN APRIL COHORT - $997')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all"
          >
            JOIN APRIL COHORT - $997
          </Button>
          <p className="text-slate-400 text-sm mt-3">
            🔒 Secure payment via Whop • Instant access after payment
          </p>
        <TrustBadges /></div>

        {/* Pre-Purchase Contact Section */}
        <div className="max-w-4xl mx-auto mb-12">
          <Card className="bg-gradient-to-r from-blue-900/40 to-purple-900/40 border border-blue-500/30">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold text-white mb-4">
                <MessageCircle className="inline w-6 h-6 mr-2 text-blue-400" />
                Have Questions Before Enrolling?
              </h3>
              <p className="text-slate-300 mb-6">
                We're here to help you make the right decision. Get your questions answered before you commit.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <a 
                  href="https://t.me/niceface0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#0088cc] hover:bg-[#0077b5] text-white px-6 py-3 rounded-lg font-bold transition-colors"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18 1.897-.962 6.502-1.359 8.627-.168.9-.5 1.201-.82 1.23-.697.064-1.226-.461-1.901-.903-1.056-.692-1.653-1.123-2.678-1.799-1.185-.78-.417-1.21.258-1.911.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.139-5.062 3.345-.479.329-.913.489-1.302.481-.428-.009-1.252-.242-1.865-.442-.751-.244-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.831-2.529 6.998-3.015 3.333-1.386 4.025-1.627 4.477-1.635.099-.002.321.023.465.141.121.099.154.232.17.334.015.099.034.32.019.496z"/>
                  </svg>
                  Chat on Telegram
                </a>
                <a 
                  href="mailto:support@mail.section8landlordcourse.online"
                  className="inline-flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-bold transition-colors"
                >
                  <Mail className="w-5 h-5" />
                  Email Support
                </a>
              </div>
              <p className="text-slate-500 text-xs mt-4">
                Average response time: Under 2 hours during business hours
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Disclaimer Section */}
        <div className="max-w-4xl mx-auto mb-12">
          <Card className="bg-slate-900 border-slate-700">
            <CardContent className="p-8">
              <h3 className="text-xl font-bold text-white mb-4 text-center">Important Disclaimers</h3>
              <div className="space-y-4 text-sm text-slate-400">
                <p>
                  <strong className="text-slate-300">Educational Purpose Only:</strong> This course is designed for educational and informational purposes only. The content provided is NOT financial advice, legal advice, tax advice, or investment advice. You should consult with a qualified professional advisor before making any financial, legal, or investment decisions.
                </p>
                <p>
                  <strong className="text-slate-300">No Guarantees of Results:</strong> Individual results will vary. The testimonials and examples presented are not typical results and should not be interpreted as guarantees of earnings or success. Your success depends on your effort, dedication, market conditions, and individual circumstances.
                </p>
                <p>
                  <strong className="text-slate-300">Real Estate Investment Risks:</strong> Real estate investing involves substantial risk, including loss of principal. Section 8 housing programs are subject to government regulations and policy changes. Property values can decline, tenants may cause damage, and rental income is not guaranteed.
                </p>
                <p>
                  <strong className="text-slate-300">Due Diligence Required:</strong> You are responsible for conducting your own due diligence, research, and analysis before making any investment decisions. The strategies taught in this course may not be suitable for your specific situation.
                </p>
                <p>
                  <strong className="text-slate-300">Compliance Responsibility:</strong> You are solely responsible for ensuring compliance with all federal, state, and local laws, including Fair Housing laws, landlord-tenant regulations, and tax obligations. Laws vary by jurisdiction.
                </p>
                <p>
                  <strong className="text-slate-300">Earnings Disclaimer:</strong> The figures stated on this page are our personal results and the results of select students. We are not implying that you will be able to duplicate these results. The average person who purchases any "how-to" information gets little to no results. We are using these references for example purposes only. Your results will vary and depend on many factors including but not limited to your background, experience, work ethic, market conditions, and available capital. All business entails risk as well as consistent effort and action. If you're not willing to accept that, this program is not for you. This site is not a part of the Facebook™ website or Facebook™ Inc. Additionally, this site is NOT endorsed by Facebook™ in any way. FACEBOOK™ is a trademark of FACEBOOK™, Inc.
                </p>
                <p className="text-xs text-slate-500 pt-4 border-t border-slate-700">
                  By purchasing this course, you acknowledge that you understand these disclaimers and agree to our <a href="/terms" className="text-yellow-500 hover:underline">Terms & Conditions</a> and <a href="/privacy" className="text-yellow-500 hover:underline">Privacy Policy</a>.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Sticky Guarantee Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-green-700 text-white p-3 text-center z-50">
        <span className="font-bold">90-Day "First Deal or Refund" Guarantee</span> - 
        Complete the work, get your first deal, or 100% refund.
      </div>

      {/* Footer */}
      <div className="border-t border-slate-700 py-8 pb-16">
        <div className="container mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© 2026 The Section 8 Landlord Cashflow Academy™. All rights reserved.</p>
          <p className="mt-2">Results vary. Past performance doesn't guarantee future results.</p>
          <div className="mt-4 flex justify-center gap-6 text-xs">
            <a href="/blog" className="hover:text-yellow-400 transition-colors">Blog</a>
            <span>•</span>
            <a href="/privacy" className="hover:text-yellow-400 transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="/terms" className="hover:text-yellow-400 transition-colors">Terms & Conditions</a>
            <span>•</span>
            <a href="/refund-policy" className="hover:text-yellow-400 transition-colors">Refund Policy</a>
            <span>•</span>
            <a href="/cookie-policy" className="hover:text-yellow-400 transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>

      {/* Telegram Chat Widget */}
      <TelegramChatWidget />

      {/* Sticky Mobile CTA */}
      <StickyMobileCTA 
        price={price} 
        onEnrollClick={() => handleEnrollClick('btn-sticky-mobile', 'sticky-mobile', 'SECURE MY SPOT - $997')} 
      />

      {/* Lead Capture Popup */}
      <LeadCapturePopup
        scrollThreshold={5}
        delayMs={500}
      />

      {/* Exit Intent Popup */}
      <SalesExitIntentPopup 
        price={price}
        mobileDelaySeconds={60}
        onEnrollClick={() => handleEnrollClick('btn-exit-intent', 'exit-intent', 'SECURE MY SPOT - $997')}
      />
      
      {/* Smart Cookie Banner */}
      <SmartCookieBanner />
    </div>
  )
}
