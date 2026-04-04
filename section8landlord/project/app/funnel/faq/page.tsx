'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle,
  Lock,
  ShieldCheck,
  HelpCircle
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

// FAQ Item Component
const FAQItem = ({ question, answer, isOpen, onClick, category }: any) => (
  <div
    className={`bg-slate-800 border-l-4 rounded-lg overflow-hidden transition-all cursor-pointer hover:border-l-yellow-500 ${
      isOpen ? 'border-l-yellow-500 bg-slate-800/80' : 'border-l-slate-600'
    }`}
    onClick={onClick}
  >
    <div className="p-6 flex items-start gap-4">
      <div className="flex-1">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-white mb-1">{question}</h3>
            {isOpen && (
              <p className="text-slate-300 mt-4 leading-relaxed">{answer}</p>
            )}
          </div>
          <div className="flex-shrink-0 text-yellow-500">
            {isOpen ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
          </div>
        </div>
      </div>
    </div>
  </div>
)

export default function FAQPage() {
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(0)
  const [selectedCategory, setSelectedCategory] = useState('all')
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

  const faqs = [
    {
      category: 'investment',
      question: 'Why is the April cohort price lower than future cohorts?',
      answer: 'We limit each cohort to 50 students for quality instruction and personal attention. The April cohort is offered at $997 as an early enrollment incentive. Starting with the June cohort, the price increases to $1,779. This isn\'t a gimmick—it\'s our way of rewarding decisive action and ensuring we have committed students. The later you wait, the more expensive it becomes.'
    },
    {
      category: 'investment',
      question: 'How much money do I need to start investing in Section 8 properties?',
      answer: 'Most students start with $15,000-$30,000 for their first property. This covers the down payment and closing costs. However, we teach 3 creative financing strategies: seller financing, partnership structures, and low-money-down programs specifically for Section 8 properties. One student started with just $12K and now owns 4 properties. The key isn\'t having massive capital—it\'s using leverage and smart deal structuring.'
    },
    {
      category: 'timeline',
      question: 'How long until I see results and close my first deal?',
      answer: 'The average student closes their first deal between 60-90 days. This timeline breaks down as: 45 days learning (complete modules, understand the system), 30-45 days deal hunting (analyze properties), 30 days closing (from contract to rent payment). Your first monthly check arrives around month 4. Remember, this isn\'t passive income on day 1—but it becomes passive after month 1 when rent starts flowing.'
    },
    {
      category: 'timeline',
      question: 'Can I do this part-time while keeping my job?',
      answer: 'Absolutely. This is designed for passive income. Many students keep their full-time jobs while building their portfolio. The initial time commitment is about 5-10 hours/week to complete modules and analyze deals. Once a property is leased, it requires minimal time (maybe 30 minutes/month for management). You\'re building a second income stream, not replacing your job unless you want to.'
    },
    {
      category: 'concerns',
      question: 'I don\'t have real estate experience—is this for beginners?',
      answer: 'Yes, absolutely. We\'ve had complete beginners with zero real estate experience acquire their first Section 8 property within 90 days. The training is step-by-step. We walk you through every aspect: market analysis, property evaluation, financing, inspections, lease management, tenant screening. You\'ll learn more practical real estate skills in this course than most people learn in years of trial-and-error investing.'
    },
    {
      category: 'concerns',
      question: 'Section 8 tenants are terrible and will destroy my property—is this true?',
      answer: 'This is the #1 misconception, and it\'s dead wrong. Our data shows Section 8 tenants are often BETTER than market-rate renters. Why? Because they waited years for their voucher (average wait is 3-5 years) and know losing it means homelessness. They treat properties carefully because they have everything to lose. Our Tenant Screening Scorecard identifies quality working professionals, elderly, and disabled tenants with a 0% eviction rate among students who use it. Plus, government inspections ensure properties stay in good condition—compare that to market-rate rentals.'
    },
    {
      category: 'concerns',
      question: 'What if Section 8 disappears or the government ends the program?',
      answer: 'Section 8 has existed since 1974—over 50 years. It has survived recessions, depressions, and political changes. During the 2008 crash, Section 8 funding INCREASED by 40% (not decreased). During COVID, funding increased again. Currently, 2.3 million households receive Section 8, with 4 million more on waiting lists. The demand far exceeds supply. Section 8 isn\'t going anywhere—it\'s one of the most stable government programs.'
    },
    {
      category: 'concerns',
      question: 'I\'m not a handyman—how can I manage properties if something breaks?',
      answer: 'You don\'t need to be. Section 8 properties must meet basic HUD compliance standards, which actually means FEWER emergency repairs than distressed market-rate properties. Plus, we teach you how to hire and manage contractors (not swing hammers yourself). Most of our students hire property managers to handle 100% of maintenance. Your job is to manage people and numbers, not fix toilets. Many students never visit their properties in person.'
    },
    {
      category: 'guarantee',
      question: 'Is there a money-back guarantee if this doesn\'t work for me?',
      answer: 'Yes. Our "Qualified Property Analysis or Full Refund" guarantee: Within 90 days, if you complete 80%+ of modules, analyze 25+ properties, submit 5+ for instructor review, and attend 3+ live calls, AND you haven\'t received at least ONE property marked "approved to pursue"—you get 100% refund. This is work-based: if you do the work, you WILL find deals. We\'ve never had someone complete the work and fail to find at least one viable opportunity.'
    },
    {
      category: 'logistics',
      question: 'Can I invest in Section 8 properties if I don\'t live in the area?',
      answer: 'Yes, absolutely. Many of our students invest remotely across different states. The beauty of Section 8 is that the entire system is standardized: inspections, lease forms, rent amounts are all government-regulated. You can invest in Ohio while living in California. A property manager handles leasing, inspections, and maintenance. You manage from your laptop. This actually reduces your workload compared to local investing where you might be tempted to DIY repairs.'
    },
    {
      category: 'results',
      question: 'Are the student results I see typical? Can I really make $650/month per property?',
      answer: 'Our average student\'s first property generates $650/month cash flow. The range is $400-$1,200/month depending on location, property condition, and financing. This is based on 800+ student portfolios. That said, results vary based on: the market you choose, the property you find, how much you leverage, and your involvement level. We show disclaimers because some students earn more, some less. But the $650/month average is real data from actual student properties, not aspirational marketing.'
    },
    {
      category: 'results',
      question: 'This sounds too good to be true—what\'s the catch?',
      answer: 'The "catch" is that it\'s not sexy. It\'s bureaucratic. There are inspections, paperwork, and regulations. The government direct deposit system is boring compared to house flipping or Airbnb hype. That\'s exactly why most gurus don\'t teach it—they want to sell you on glamorous real estate. We sell boring, reliable, predictable cash flow that compounds year after year. If you want excitement, this isn\'t for you. If you want sustainable wealth, this is.'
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
        priceType: 'faq',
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

  const categories = [
    { id: 'all', label: 'All Questions', count: faqs.length },
    { id: 'investment', label: 'Investment & Pricing', count: faqs.filter(f => f.category === 'investment').length },
    { id: 'timeline', label: 'Timeline & Effort', count: faqs.filter(f => f.category === 'timeline').length },
    { id: 'concerns', label: 'Concerns & Objections', count: faqs.filter(f => f.category === 'concerns').length },
    { id: 'guarantee', label: 'Guarantee & Support', count: faqs.filter(f => f.category === 'guarantee').length },
    { id: 'logistics', label: 'Logistics & Locations', count: faqs.filter(f => f.category === 'logistics').length },
    { id: 'results', label: 'Results & Expectations', count: faqs.filter(f => f.category === 'results').length }
  ]

  const filteredFAQs = selectedCategory === 'all' 
    ? faqs 
    : faqs.filter(faq => faq.category === selectedCategory)

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <Badge className="mb-4 bg-yellow-500 text-slate-900 text-sm px-4 py-2">
            <HelpCircle className="inline w-4 h-4 mr-2" />
            Answers to Common Questions
          </Badge>
          
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
            Got Questions?<br/>
            <span className="text-yellow-400">We've Got Answers</span>
          </h1>
          
          <p className="text-xl text-slate-200 mb-8">
            Everything you need to know about Section 8 investing, the course, and your success:
          </p>

          <div className="text-center mb-8">
            <Button
              onClick={() => handleEnrollClick('btn-faq-hero', 'faq-hero', 'GET STARTED TODAY - $997')}
              size="lg"
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-lg px-12 py-8 rounded-lg shadow-xl hover:scale-105 transition-all"
            >
              GET STARTED TODAY - $997
            </Button>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap gap-3 justify-center mb-12">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id)
                  setExpandedFAQ(null)
                }}
                className={`px-4 py-2 rounded-lg font-bold transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-yellow-500 text-slate-900 shadow-lg'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {cat.label}
                <span className="ml-2 text-xs opacity-75">({cat.count})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* FAQs */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-4 mb-16">
          {filteredFAQs.map((faq, index) => (
            <FAQItem
              key={index}
              question={faq.question}
              answer={faq.answer}
              category={faq.category}
              isOpen={
                selectedCategory === 'all' 
                  ? expandedFAQ === faqs.indexOf(faq)
                  : expandedFAQ === index
              }
              onClick={() => {
                if (selectedCategory === 'all') {
                  setExpandedFAQ(expandedFAQ === faqs.indexOf(faq) ? null : faqs.indexOf(faq))
                } else {
                  setExpandedFAQ(expandedFAQ === index ? null : index)
                }
              }}
            />
          ))}
        </div>

        <div className="text-center mt-12">
          <Button
            onClick={() => handleEnrollClick('btn-faq-list', 'faq-list', 'READY TO START? - $997')}
            size="lg"
            className="bg-blue-500 hover:bg-blue-600 text-white font-black text-lg px-12 py-8 rounded-lg shadow-xl hover:scale-105 transition-all"
          >
            READY TO START? - $997
          </Button>
        </div>
      </div>

      {/* Still Have Questions? */}
      <div className="container mx-auto px-4 py-16 bg-slate-900/50">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-gradient-to-r from-blue-900/40 to-purple-900/40 border border-blue-500/30">
            <CardContent className="p-10 text-center">
              <AlertCircle className="w-12 h-12 text-blue-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-4">
                Still Have Questions?
              </h3>
              <p className="text-slate-300 mb-6">
                Don't let unanswered questions stop you. Reach out directly—we're here to help.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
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
                  📧 Email Support
                </a>
              </div>
              <p className="text-slate-500 text-xs mt-4">
                Response time: Under 2 hours during business hours
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Final CTA */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-black text-white mb-6">
            Ready to Start Your Journey?
          </h2>
          
          <Button
            onClick={() => handleEnrollClick('btn-faq-final', 'faq-final', 'JOIN APRIL COHORT - $997')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all mb-6"
          >
            JOIN APRIL COHORT - $997
          </Button>
          
          <TrustBadges />

          <div className="mt-8 bg-green-900/30 border border-green-500/30 rounded-lg p-6 space-y-2">
            <p className="text-slate-300 flex items-center justify-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              50 spots • Limited enrollment
            </p>
            <p className="text-yellow-400 font-bold">
              One cohort, life-changing results. Don't miss this.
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
