'use client'

import { useState, useEffect } from 'react'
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
  Lock
} from 'lucide-react'

export default function SalesPage() {
  const [timeLeft, setTimeLeft] = useState(24 * 60 * 60) // 24 hours in seconds
  const [showVideo, setShowVideo] = useState(false)
  const [priceExpired, setPriceExpired] = useState(false)

  useEffect(() => {
    // Check if user has an existing deadline
    const storedDeadline = localStorage.getItem('section8_price_deadline')
    let deadline: number

    if (storedDeadline) {
      deadline = parseInt(storedDeadline)
    } else {
      // Set new deadline: 24 hours from now
      deadline = Date.now() + (24 * 60 * 60 * 1000)
      localStorage.setItem('section8_price_deadline', deadline.toString())
    }

    // Update countdown timer
    const timer = setInterval(() => {
      const remaining = Math.floor((deadline - Date.now()) / 1000)
      if (remaining <= 0) {
        setTimeLeft(0)
        setPriceExpired(true)
      } else {
        setTimeLeft(remaining)
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const price = priceExpired ? 1779 : 997
  const savings = priceExpired ? 0 : 782

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours}h ${mins}m ${secs.toString().padStart(2, '0')}s`
  }

  const handleEnrollClick = async () => {
    try {
      const priceType = priceExpired ? 'standard' : 'special'
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ priceType }),
      })
      
      const data = await response.json()
      if (data.success && data.url) {
        window.location.href = data.url
      }
    } catch (error) {
      console.error('Checkout error:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      {/* Urgent Header Bar */}
      {!priceExpired && (
        <div className="bg-red-600 text-white py-4 sticky top-0 z-50 shadow-lg">
          <div className="container mx-auto px-4 text-center">
            <div className="font-black text-lg mb-1">⚡ LIMITED TIME SPECIAL PRICING ⚡</div>
            <div className="text-2xl font-black tracking-wide">
              Save $782 - Price Increases in: {formatTime(timeLeft)}
            </div>
            <div className="text-sm mt-1 opacity-90">
              Don't kick yourself later for missing this deal!
            </div>
          </div>
        </div>
      )}

      {priceExpired && (
        <div className="bg-orange-600 text-white py-4 sticky top-0 z-50 shadow-lg">
          <div className="container mx-auto px-4 text-center">
            <div className="font-bold text-xl mb-1">⚠️ SPECIAL PRICING HAS EXPIRED ⚠️</div>
            <div className="text-lg">
              You could have saved $782, but the deadline has passed. Price is now $1,779.
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="max-w-6xl mx-auto mb-12">
          <div className="text-center mb-8">
            <Badge className="mb-4 bg-yellow-500 text-slate-900 text-sm px-4 py-2">
              🏆 Professional Certification Program
            </Badge>
            <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
              How to Build $10K-$25K Monthly Cash Flow<br />
              <span className="text-yellow-400">With Government-Guaranteed Rent Checks</span>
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
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <div className="text-center">
                      <p className="text-lg mb-4">Replace this with your HeyGen video embed code</p>
                      <code className="bg-slate-700 px-4 py-2 rounded text-sm">
                        {`<iframe src="your-heygen-video-url" ...></iframe>`}
                      </code>
                    </div>
                  </div>
                )}
              </div>
              <div className="text-center">
                <p className="text-slate-300 text-sm">
                  <Clock className="inline w-4 h-4 mr-1" />
                  20 Minutes • Watch the complete breakdown of the Section 8 system
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Price Announcement */}
          <div className={`${!priceExpired ? 'bg-gradient-to-r from-green-600 to-green-700' : 'bg-gradient-to-r from-orange-600 to-red-600'} rounded-lg p-8 text-center mb-8 shadow-2xl`}>
            <div className="text-white">
              {!priceExpired ? (
                <>
                  <h2 className="text-3xl font-black mb-4">
                    🎉 LIMITED TIME SPECIAL PRICING 🎉
                  </h2>
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <div className="text-2xl line-through opacity-75">$1,779</div>
                    <div className="text-7xl font-black animate-pulse">${price}</div>
                  </div>
                  <div className="text-3xl font-bold mb-6 text-yellow-300">
                    Save $782 Right Now!
                  </div>
                  <div className="bg-black/30 rounded-lg p-6 max-w-2xl mx-auto mb-6">
                    <div className="text-4xl font-black mb-3 text-yellow-400">
                      ⏰ {formatTime(timeLeft)}
                    </div>
                    <div className="text-lg">Time Remaining Until Price Increases to $1,779</div>
                  </div>
                  <div className="bg-white/20 rounded-lg p-5 max-w-2xl mx-auto">
                    <AlertCircle className="inline w-6 h-6 mr-2 mb-1" />
                    <strong className="text-xl">DON'T KICK YOURSELF LATER:</strong>
                    <p className="mt-3 text-lg leading-relaxed">
                      When the timer hits zero, you'll pay $782 MORE for the exact same program. 
                      That's money you could spend on your first property down payment. 
                      You'll look back at this moment and think "Why didn't I just click the button?"
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-3xl font-black mb-4">
                    ⚠️ SPECIAL PRICING HAS EXPIRED ⚠️
                  </h2>
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <div className="text-2xl line-through opacity-75">$997 (Expired)</div>
                    <div className="text-7xl font-black">${price}</div>
                  </div>
                  <div className="text-2xl mb-6">
                    The 24-Hour Deadline Has Passed
                  </div>
                  <div className="bg-white/20 rounded-lg p-5 max-w-2xl mx-auto">
                    <p className="text-xl mb-3">You had 24 hours to save $782.</p>
                    <p className="text-lg">
                      Now you're paying the full price of $1,779. No further discounts available.
                      This is what happens when you wait.
                    </p>
                  </div>
                </>
              )}
            </div>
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
                   src="/dashboard.png" 
                   alt="Section 8 Landlord Cashflow Academy Dashboard"
                   className="w-full h-auto"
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
              onClick={handleEnrollClick}
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-2xl px-16 py-10 rounded-lg shadow-2xl transform hover:scale-105 transition-all animate-pulse cursor-pointer inline-flex items-center gap-3"
            >
              <DollarSign className="w-8 h-8" />
              ENROLL NOW FOR ${price}
            </button>
            <p className="text-slate-300 mt-4 text-sm">
              🔒 Secure payment via dodo.pe • Instant access after payment
            </p>
            {!priceExpired && (
              <div className="mt-4">
                <p className="text-red-400 font-black text-xl mb-2">
                  ⏱️ Price increases in {formatTime(timeLeft)}
                </p>
                <p className="text-yellow-300 text-lg max-w-2xl mx-auto">
                  You'll regret waiting. Every minute you hesitate is costing you money. 
                  Click now before you pay $782 more!
                </p>
              </div>
            )}
            {priceExpired && (
              <p className="text-orange-400 font-bold text-lg mt-4">
                You missed the $997 price. This is what procrastination costs.
              </p>
            )}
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

        {/* Bonuses Section */}
        <div className="max-w-6xl mx-auto mb-12 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-2xl p-8">
          <h2 className="text-4xl font-black text-white text-center mb-4">
            🎁 Exclusive Bonuses (Worth $10,455)
          </h2>
          <p className="text-center text-slate-200 text-xl mb-8">
            Get these premium tools and resources when you enroll today:
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: "Deal Calculator Software", value: "$497", desc: "Instant cash flow analysis tool" },
              { title: "Market Selection Spreadsheet", value: "$597", desc: "Identify high-ROI markets" },
              { title: "Property Compliance Checklist", value: "$297", desc: "Pass inspections the first time" },
              { title: "Inspection Readiness Checklist", value: "$297", desc: "HUD inspection preparation" },
              { title: "Tenant Screening Framework", value: "$397", desc: "Avoid problem tenants" },
              { title: "Lease Agreement Templates", value: "$497", desc: "State-specific, Section 8 approved" },
              { title: "PHA Vetting Checklist", value: "$297", desc: "Qualify housing authorities" },
              { title: "Risk Mitigation Framework", value: "$397", desc: "Protect your investments" },
              { title: "Entity Structure Diagram", value: "$297", desc: "Legal asset protection" },
              { title: "Seller Call Scripts", value: "$197", desc: "Close deals faster" },
              { title: "Off-Market Negotiation Templates", value: "$297", desc: "Get below-market deals" },
              { title: "Offer Framing Language", value: "$197", desc: "Win negotiations" },
              { title: "Follow-Up Email Templates", value: "$197", desc: "Stay top-of-mind with sellers" },
              { title: "Insider Investor Interviews", value: "$997", desc: "Learn from 7-figure portfolio owners" },
              { title: "Lifetime Community Access", value: "$1,597", desc: "Network with 2,000+ investors" },
            ].map((bonus, index) => (
              <div key={index} className="bg-slate-800 rounded-lg p-6 border-2 border-yellow-500/50">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-xl font-bold text-white">{bonus.title}</h3>
                  <Badge className="bg-yellow-500 text-slate-900">{bonus.value}</Badge>
                </div>
                <p className="text-slate-300">{bonus.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-8">
            <div className="bg-yellow-500 text-slate-900 inline-block px-8 py-4 rounded-lg font-black text-3xl">
              Total Bonus Value: $10,455
            </div>
          </div>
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
                    name: "Marcus Thompson",
                    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
                    result: "$14,200/mo Cash Flow",
                    properties: "6 Properties in 18 Months",
                    quote: "I quit my corporate job after building this portfolio. Section 8 changed my life completely.",
                    rating: 5
                  },
                  {
                    name: "Jennifer Kim",
                    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
                    result: "0% Vacancy for 3+ Years",
                    properties: "5 Properties, Never Empty",
                    quote: "Government checks on auto-pay. I sleep soundly knowing rent is guaranteed every month.",
                    rating: 5
                  },
                  {
                    name: "David Rodriguez",
                    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop",
                    result: "$287K Equity Built",
                    properties: "4 Properties in 2 Years",
                    quote: "Best investment I've ever made. Wish I found this system 5 years ago. Game changer.",
                    rating: 5
                  },
                  {
                    name: "Sarah Mitchell",
                    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop",
                    result: "$9,500/mo Passive Income",
                    properties: "3 Properties, Working Part-Time",
                    quote: "I was skeptical at first, but the Deal Calculator alone paid for the course. Now I'm financially free.",
                    rating: 5
                  },
                  {
                    name: "James Washington",
                    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop",
                    result: "$182K First Year Revenue",
                    properties: "2 Multi-Unit Properties",
                    quote: "Started with zero real estate experience. Now I teach my friends. The step-by-step system works.",
                    rating: 5
                  },
                  {
                    name: "Lisa Chen",
                    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=200&fit=crop",
                    result: "Replaced Full-Time Income",
                    properties: "4 Properties in 14 Months",
                    quote: "I used to work 60-hour weeks. Now I manage my portfolio in 5 hours a month. Life-changing.",
                    rating: 5
                  },
                  {
                    name: "Michael Brown",
                    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
                    result: "$425K Portfolio Value",
                    properties: "5 Properties Acquired",
                    quote: "The Market Selection Tool helped me find undervalued markets. My properties appreciated 23% in year one.",
                    rating: 5
                  },
                  {
                    name: "Amanda Lopez",
                    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop",
                    result: "$11,800/mo Cash Flow",
                    properties: "7 Section 8 Units",
                    quote: "Single mom of two. This gave me financial security I never thought possible. Forever grateful.",
                    rating: 5
                  },
                  {
                    name: "Robert Taylor",
                    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop",
                    result: "Zero Evictions in 2 Years",
                    properties: "6 Properties, 100% Occupied",
                    quote: "The tenant screening process is gold. I've never had a single issue. Rent comes like clockwork.",
                    rating: 5
                  },
                  {
                    name: "Emily Parker",
                    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop",
                    result: "$316K Equity in 18 Months",
                    properties: "3 Properties, Refinanced 2x",
                    quote: "Started with $15K. Now my portfolio is worth over $900K. The BRRRR strategy is insane.",
                    rating: 5
                  },
                  // Duplicate set for seamless loop
                  {
                    name: "Marcus Thompson",
                    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
                    result: "$14,200/mo Cash Flow",
                    properties: "6 Properties in 18 Months",
                    quote: "I quit my corporate job after building this portfolio. Section 8 changed my life completely.",
                    rating: 5
                  },
                  {
                    name: "Jennifer Kim",
                    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
                    result: "0% Vacancy for 3+ Years",
                    properties: "5 Properties, Never Empty",
                    quote: "Government checks on auto-pay. I sleep soundly knowing rent is guaranteed every month.",
                    rating: 5
                  },
                  {
                    name: "David Rodriguez",
                    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop",
                    result: "$287K Equity Built",
                    properties: "4 Properties in 2 Years",
                    quote: "Best investment I've ever made. Wish I found this system 5 years ago. Game changer.",
                    rating: 5
                  },
                  {
                    name: "Sarah Mitchell",
                    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop",
                    result: "$9,500/mo Passive Income",
                    properties: "3 Properties, Working Part-Time",
                    quote: "I was skeptical at first, but the Deal Calculator alone paid for the course. Now I'm financially free.",
                    rating: 5
                  },
                  {
                    name: "James Washington",
                    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop",
                    result: "$182K First Year Revenue",
                    properties: "2 Multi-Unit Properties",
                    quote: "Started with zero real estate experience. Now I teach my friends. The step-by-step system works.",
                    rating: 5
                  },
                  {
                    name: "Lisa Chen",
                    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&h=200&fit=crop",
                    result: "Replaced Full-Time Income",
                    properties: "4 Properties in 14 Months",
                    quote: "I used to work 60-hour weeks. Now I manage my portfolio in 5 hours a month. Life-changing.",
                    rating: 5
                  },
                  {
                    name: "Michael Brown",
                    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
                    result: "$425K Portfolio Value",
                    properties: "5 Properties Acquired",
                    quote: "The Market Selection Tool helped me find undervalued markets. My properties appreciated 23% in year one.",
                    rating: 5
                  },
                  {
                    name: "Amanda Lopez",
                    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop",
                    result: "$11,800/mo Cash Flow",
                    properties: "7 Section 8 Units",
                    quote: "Single mom of two. This gave me financial security I never thought possible. Forever grateful.",
                    rating: 5
                  },
                  {
                    name: "Robert Taylor",
                    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop",
                    result: "Zero Evictions in 2 Years",
                    properties: "6 Properties, 100% Occupied",
                    quote: "The tenant screening process is gold. I've never had a single issue. Rent comes like clockwork.",
                    rating: 5
                  },
                  {
                    name: "Emily Parker",
                    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop",
                    result: "$316K Equity in 18 Months",
                    properties: "3 Properties, Refinanced 2x",
                    quote: "Started with $15K. Now my portfolio is worth over $900K. The BRRRR strategy is insane.",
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

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto mb-12">
          <h2 className="text-4xl font-black text-white text-center mb-12">
            Frequently Asked Questions
          </h2>

          <div className="space-y-4">
            {[
              {
                q: "Why is the $997 price only available for 24 hours?",
                a: "Our media partners specifically requested we give you at least 24 hours to make an informed decision. They don't want you to blame yourself for missing this opportunity. After 24 hours, the price increases to $1,779—the standard rate. This isn't a trick, it's actually us being fair and giving you time to decide."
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
                a: "Yes. 90-day 100% money-back guarantee. If you don't feel the training delivers 10X value, get a full refund."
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
          <Card className={`${!priceExpired ? 'bg-gradient-to-br from-green-600 to-green-700' : 'bg-gradient-to-br from-orange-600 to-red-600'} border-none shadow-2xl`}>
            <CardContent className="p-12 text-center">
              <h2 className="text-4xl font-black text-white mb-6">
                Your Decision Moment
              </h2>
              <p className="text-xl text-white mb-8">
                Join 2,847+ certified Section 8 investors building recession-proof cash flow
              </p>

              <div className="bg-white/20 rounded-lg p-6 mb-8">
                <div className="text-white text-lg mb-4">
                  <strong>Investment Today:</strong> ${price}
                </div>
                {!priceExpired && (
                  <>
                    <div className="text-yellow-300 text-2xl font-black mb-4">
                      <strong>Your Savings:</strong> ${savings}
                    </div>
                    <div className="bg-black/30 rounded-lg p-4 mb-4">
                      <div className="text-yellow-400 text-3xl font-black mb-2">
                        ⏰ {formatTime(timeLeft)}
                      </div>
                      <div className="text-white text-sm">
                        Until you pay $782 MORE for the same thing
                      </div>
                    </div>
                  </>
                )}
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
                onClick={handleEnrollClick}
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-3xl px-20 py-12 rounded-lg shadow-2xl transform hover:scale-105 transition-all cursor-pointer"
              >
                SECURE MY SPOT NOW - ${price}
              </button>

              <div className="mt-6 text-white">
                <p className="mb-2">✅ Instant Access After Payment</p>
                <p className="mb-2">✅ 90-Day Risk-Free Money-Back Guarantee</p>
                <p>✅ All 12 Modules + $10,455 in Bonuses</p>
              </div>

              {!priceExpired && (
                <div className="mt-8 bg-black/40 text-white py-5 px-6 rounded-lg border-2 border-yellow-400">
                  <p className="text-2xl font-black mb-3">⚠️ DON'T MAKE THIS MISTAKE ⚠️</p>
                  <p className="text-lg leading-relaxed">
                    People who "think about it" and come back later ALWAYS regret it. 
                    They email us begging for the $997 price back. We can't give it to them. 
                    The timer is REAL. When it hits zero, you'll blame yourself for wasting $782.
                  </p>
                  <p className="text-yellow-400 font-black text-xl mt-4">
                    Click the button NOW before you hate yourself later.
                  </p>
                </div>
              )}

              {priceExpired && (
                <div className="mt-8 bg-black/40 text-white py-5 px-6 rounded-lg">
                  <p className="text-xl font-bold mb-2">This is what waiting costs.</p>
                  <p className="text-lg">
                    You had 24 hours. You chose to wait. Now you're paying $782 more. 
                    Learn from this—in real estate, hesitation is expensive.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Guarantee Section */}
        <div className="max-w-4xl mx-auto mb-12">
          <Card className="bg-slate-800 border-slate-600">
            <CardContent className="p-8 text-center">
              <Image 
                src="/guarantee.png" 
                alt="90-Day Money-Back Guarantee" 
                width={160} 
                height={160} 
                className="mx-auto mb-4"
              />
              <h3 className="text-2xl font-bold text-white mb-4">
                90-Day Risk-Free Money-Back Guarantee
              </h3>
              <p className="text-slate-300 text-lg">
                Join today, complete at least 80% of the course, use the tools, and apply the system, implement our strategies. 
                If you don't feel 100% confident, see results or satisfied within 90 days, 
                email us for a full refund. No questions asked.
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
                <p className="text-xs text-slate-500 pt-4 border-t border-slate-700">
                  By purchasing this course, you acknowledge that you understand these disclaimers and agree to our <a href="/terms" className="text-yellow-500 hover:underline">Terms & Conditions</a> and <a href="/privacy" className="text-yellow-500 hover:underline">Privacy Policy</a>.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-700 py-8">
        <div className="container mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© 2026 The Section 8 Landlord Cashflow Academy™. All rights reserved.</p>
          <p className="mt-2">Results vary. Past performance doesn't guarantee future results.</p>
          <div className="mt-4 flex justify-center gap-6 text-xs">
            <a href="/privacy" className="hover:text-yellow-400 transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="/terms" className="hover:text-yellow-400 transition-colors">Terms & Conditions</a>
            <span>•</span>
            <a href="/refund-policy" className="hover:text-yellow-400 transition-colors">Refund Policy</a>
          </div>
        </div>
      </div>
    </div>
  )
}
