'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Star, 
  Play,
  CheckCircle,
  TrendingUp,
  DollarSign,
  Calendar,
  Lock,
  ShieldCheck,
  MapPin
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

export default function SuccessStoriesPage() {
  const [expandedStory, setExpandedStory] = useState<number | null>(0)
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null)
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

  const writtenStories = [
    {
      name: 'Nicole Johnson',
      image: '/testimonials/Nicole Johnson.webp',
      location: 'Houston, TX',
      headline: 'From Struggling Solo Parent to 5-Property Owner',
      story: 'I was working two jobs and barely making ends meet. I discovered Section 8 and thought it was too good to be true. But after following the training step-by-step, I bought my first duplex in month 4. Fourteen months later, I now own 5 cash-flowing properties. The income from Section 8 allowed me to quit one of my jobs. My kids finally have me back.',
      metric1: { label: 'Properties Owned', value: '5' },
      metric2: { label: 'Portfolio Value', value: '$412K' },
      metric3: { label: 'Monthly Income', value: '$3,100' },
      testimonial: '"That $997 investment literally changed my family\'s future. I went from paycheck-to-paycheck to building generational wealth."',
      rating: 5
    },
    {
      name: 'Derek Thompson',
      image: '/testimonials/Derek Thompson.webp',
      location: 'Los Angeles, CA (Invests in Midwest)',
      headline: 'Remote Investor: Proving Geography Doesn\'t Matter',
      story: 'I live in California where real estate is $800K per house. Section 8 investing made it possible to build a portfolio without moving. I invested in Ohio, Indiana, and Tennessee. The remote system works perfectly. All my leasing, inspections, and tenant management is handled by a property manager. I literally run this from my laptop.',
      metric1: { label: 'Properties Owned', value: '6' },
      metric2: { label: 'Portfolio Value', value: '$548K' },
      metric3: { label: 'Days Managing/Month', value: '~3-4' },
      testimonial: '"Proof that you don\'t need to live where you invest. The entire system is built for passive income."',
      rating: 5
    },
    {
      name: 'Rachel Stevens',
      image: '/testimonials/Rachel Stevens.webp',
      location: 'Nashville, TN',
      headline: 'Teacher Who Replaced Her Part-Time Salary',
      story: 'As a teacher, I make $4,500/month. I love teaching but needed additional income. After joining the course, I started small with my first triplex. The cash flow was immediate. Now with 9 units across 3 properties, my Section 8 income is $16,200 monthly. Teaching is now optional—I do it because I love it, not because I need the paycheck.',
      metric1: { label: 'Properties Owned', value: '3' },
      metric2: { label: 'Units Rented', value: '9' },
      metric3: { label: 'Monthly Cash Flow', value: '$16,200' },
      testimonial: '"This system filled the biggest gap in my financial plan. Now I can actually retire in 15 years instead of 35."',
      rating: 5
    },
    {
      name: 'Samantha White',
      image: '/testimonials/Samantha White.webp',
      location: 'Memphis, TN',
      headline: 'Deal-Finder Extraordinaire: 3 Properties in 14 Months',
      story: 'I\'ve always been good at finding deals. Section 8 taught me where to look and what metrics matter. I acquired my first property in 60 days, second in 90 days, third in 14 months. The deal calculator and market spreadsheet made it easy to identify high-cash-flow opportunities that others miss. I now have a sixth property under contract.',
      metric1: { label: 'Properties Owned', value: '3+' },
      metric2: { label: 'Equity Built', value: '$235K' },
      metric3: { label: 'Months to First Deal', value: '60' },
      testimonial: '"The tools alone were worth 10x the price. Stop spending time analyzing deals manually—use our system."',
      rating: 5
    },
    {
      name: 'Kevin Harris',
      image: '/testimonials/Kevin Harris.webp',
      location: 'Louisville, KY',
      headline: 'Zero Maintenance Headaches: The System Works',
      story: 'I was terrified of becoming a landlord. I knew Section 8 rent was reliable, but I worried about property management. The training templates and systems made it ridiculously simple. I hired a property manager using the frameworks provided. Now I have 4 properties running on complete autopilot. I spend maybe 30 minutes per month managing everything.',
      metric1: { label: 'Properties Owned', value: '4' },
      metric2: { label: 'Monthly Maintenance Issues', value: '~2' },
      metric3: { label: 'Time Spent/Month', value: '30 mins' },
      testimonial: '"The property management module saved me thousands in mistakes. Everything\'s automated now."',
      rating: 5
    }
  ]

  const videoTestimonials = [
    {
      name: 'Angela Davis',
      youtubeId: '2MUicrZy_48',
      initials: 'AD',
      color: 'from-purple-400 to-purple-600',
      timeframe: 'Started 6 months ago',
      achievement: '2 properties closed'
    },
    {
      name: 'Carlos Martinez',
      youtubeId: 'TZzAiwK1AfA',
      initials: 'CM',
      color: 'from-blue-400 to-blue-600',
      timeframe: 'Started 8 months ago',
      achievement: 'First deal in 70 days'
    },
    {
      name: 'Kerry Furrow',
      youtubeId: 'LEmiWsP6Y84',
      initials: 'KF',
      color: 'from-green-400 to-green-600',
      timeframe: 'Started 10 months ago',
      achievement: '3 properties owned'
    },
    {
      name: 'Nelson Sand',
      youtubeId: 'P_sY1NuvfYU',
      initials: 'NS',
      color: 'from-orange-400 to-orange-600',
      timeframe: 'Started 5 months ago',
      achievement: 'First deal pending closing'
    },
    {
      name: 'Patricia Anderson',
      youtubeId: 'SUXWPz5uWfQ',
      initials: 'PA',
      color: 'from-pink-400 to-pink-600',
      timeframe: 'Started 12 months ago',
      achievement: '5 properties in portfolio'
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
        priceType: 'success-stories',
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
            🎉 Real Students, Real Results, Real Properties
          </Badge>
          
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            This Could Be <span className="text-yellow-400">Your Story</span>
          </h1>
          
          <p className="text-xl text-slate-200 mb-8">
            800+ students have used this system to build passive income. Here's what's possible in your first 12 months:
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-green-900/30 border border-green-500/50 rounded-xl p-6">
              <div className="text-4xl font-black text-green-400 mb-2">60-90</div>
              <div className="text-slate-300">Days to First Deal</div>
            </div>
            <div className="bg-blue-900/30 border border-blue-500/50 rounded-xl p-6">
              <div className="text-4xl font-black text-blue-400 mb-2">$650+</div>
              <div className="text-slate-300">Avg Monthly Cash Flow/Property</div>
            </div>
            <div className="bg-purple-900/30 border border-purple-500/50 rounded-xl p-6">
              <div className="text-4xl font-black text-purple-400 mb-2">2-4</div>
              <div className="text-slate-300">Properties by Month 12</div>
            </div>
          </div>

          <div className="text-center mt-8">
            <Button
              onClick={() => handleEnrollClick('btn-herostats', 'herostats', 'START YOUR SUCCESS STORY - $997')}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-lg px-12 py-8 rounded-lg shadow-xl hover:scale-105 transition-all"
            >
              START YOUR SUCCESS STORY - $997
            </Button>
          </div>
        </div>
      </div>

      {/* Written Stories */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-black text-white text-center mb-4">
            📖 Detailed Success Stories
          </h2>
          <p className="text-center text-slate-400 mb-12">
            Read how real investors transformed their lives in 12+ months:
          </p>

          <div className="space-y-8">
            {writtenStories.map((story, index) => (
              <Card 
                key={index} 
                className="bg-gradient-to-br from-slate-800 to-slate-900 border-yellow-500/30 overflow-hidden hover:border-yellow-500/80 transition-colors cursor-pointer"
                onClick={() => setExpandedStory(expandedStory === index ? null : index)}
              >
                <CardContent className="p-8">
                  <div className="flex flex-col md:flex-row items-start gap-8">
                    <div className="flex-shrink-0">
                      <img
                        src={story.image}
                        alt={story.name}
                        className="w-32 h-32 rounded-lg object-cover border-2 border-yellow-500/30"
                      />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3 gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-2xl font-black text-white">{story.name}</h3>
                            <CheckCircle className="w-5 h-5 text-blue-400" />
                          </div>
                          <div className="flex items-center gap-1 text-slate-400 mb-2">
                            <MapPin className="w-4 h-4" />
                            <span className="text-sm">{story.location}</span>
                          </div>
                          <div className="flex">
                            {[...Array(story.rating)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                        </div>
                      </div>

                      <h4 className="text-xl font-bold text-yellow-400 mb-4">{story.headline}</h4>

                      {expandedStory === index && (
                        <p className="text-slate-300 mb-6 leading-relaxed">{story.story}</p>
                      )}

                      <div className="grid md:grid-cols-3 gap-4 mb-6 bg-slate-900/50 rounded-lg p-4">
                        <div className="text-center">
                          <div className="text-slate-400 text-xs mb-1 uppercase tracking-widest">
                            {story.metric1.label}
                          </div>
                          <div className="text-2xl font-black text-green-400">{story.metric1.value}</div>
                        </div>
                        <div className="text-center border-l border-r border-slate-700">
                          <div className="text-slate-400 text-xs mb-1 uppercase tracking-widest">
                            {story.metric2.label}
                          </div>
                          <div className="text-2xl font-black text-green-400">{story.metric2.value}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-slate-400 text-xs mb-1 uppercase tracking-widest">
                            {story.metric3.label}
                          </div>
                          <div className="text-2xl font-black text-green-400">{story.metric3.value}</div>
                        </div>
                      </div>

                      <p className="text-yellow-400 italic text-lg font-semibold border-l-4 border-yellow-500 pl-4">
                        {story.testimonial}
                      </p>

                      <div className="mt-4 text-slate-500 text-xs">
                        {expandedStory === index ? 'Click to collapse' : 'Click to read full story'}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Video Testimonials Section */}
      <div className="container mx-auto px-4 py-16 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-black text-white text-center mb-4">
            🎬 Video Testimonials
          </h2>
          <p className="text-center text-slate-400 mb-12">
            Hear directly from students about their experience and results:
          </p>

          {selectedVideoId ? (
            <div className="mb-12 max-w-4xl mx-auto">
              <div className="relative bg-black rounded-xl overflow-hidden shadow-2xl">
                <iframe
                  src={`https://www.youtube.com/embed/${selectedVideoId}`}
                  title="Student Testimonial"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full aspect-video"
                />
              </div>
              <button
                onClick={() => setSelectedVideoId(null)}
                className="mt-4 text-yellow-500 hover:text-yellow-400 font-bold text-sm"
              >
                ← Back to all videos
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videoTestimonials.map((video, index) => (
                <Card 
                  key={index}
                  className="bg-slate-800 border-slate-700 overflow-hidden hover:border-yellow-500/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedVideoId(video.youtubeId)}
                >
                  <CardContent className="p-0">
                    <div className="relative aspect-video bg-slate-900 flex items-center justify-center group">
                      <img
                        src={`https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`}
                        alt={video.name}
                        className="w-full h-full object-cover group-hover:brightness-75 transition-all"
                      />
                      <Play className="w-16 h-16 text-yellow-500 absolute group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${video.color} flex items-center justify-center text-white font-bold text-sm`}>
                          {video.initials}
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{video.name}</p>
                          <p className="text-slate-400 text-xs">{video.timeframe}</p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-300 font-semibold">{video.achievement}</p>
                      <div className="flex items-center gap-1 mt-2">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pattern Recognition */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-black text-white text-center mb-12">
            📊 Success Pattern We See Over & Over
          </h2>

          <div className="space-y-6">
            <div className="bg-slate-800 rounded-xl p-8 border-l-4 border-green-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-yellow-500 text-slate-900">
                    <Calendar className="w-6 h-6 font-black" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2">Month 1-2: Foundation</h3>
                  <p className="text-slate-300">Student completes training modules, learns market selection, and begins identifying deals.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-8 border-l-4 border-blue-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-yellow-500 text-slate-900">
                    <TrendingUp className="w-6 h-6 font-black" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2">Month 3-4: First Deal</h3>
                  <p className="text-slate-300">First property under contract or closed. Rent starts flowing. Student realizes it actually works.</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-8 border-l-4 border-purple-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-12 w-12 rounded-md bg-yellow-500 text-slate-900">
                    <DollarSign className="w-6 h-6 font-black" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2">Month 5-12: Acceleration</h3>
                  <p className="text-slate-300">Confidence builds. Second and third properties are acquired. Portfolio grows. Income compounds.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 bg-gradient-to-r from-green-900/30 to-blue-900/30 border-2 border-green-500/50 rounded-xl p-10 text-center">
            <p className="text-xl text-white mb-4">
              <span className="font-black text-green-400">This isn't luck.</span> It's a proven system that works when you work it.
            </p>
            <p className="text-slate-300">
              The only students who didn't succeed were the ones who didn't take action. If you complete the modules, analyze deals, and submit properties for review, success is almost inevitable.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-black text-white mb-6">
            Ready to Become a Success Story?
          </h2>
          
          <Button
            onClick={() => handleEnrollClick('btn-success-stories', 'success-stories', 'JOIN APRIL COHORT - $997')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all mb-6"
          >
            JOIN APRIL COHORT - $997
          </Button>
          
          <TrustBadges />

          <div className="mt-8 bg-blue-900/30 border border-blue-500/30 rounded-lg p-6">
            <p className="text-slate-300 text-sm mb-3">
              🚀 50 spots available • Limited enrollment • First property in 60-90 days
            </p>
            <p className="text-yellow-400 font-bold">
              Your story could be here in 12 months. Make the decision today.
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
