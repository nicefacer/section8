'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, TrendingUp, Shield, DollarSign, Award, User, BadgeCheck, Users, Star } from 'lucide-react'
import Image from 'next/image'

export default function LandingPage() {
  const router = useRouter()

  return (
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
            With Government-Guaranteed Rent Checks
          </h1>

          {/* Sub-Headline */}
          <p className="text-xl md:text-2xl text-slate-200 mb-8 font-medium">
            Discover the recession-proof real estate strategy that eliminates vacancy risk 
            and delivers predictable income—even when the market crashes
          </p>

          {/* Social Proof */}
          <div className="flex items-center justify-center gap-6 mb-10 text-white">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 border-2 border-white flex items-center justify-center text-xs font-bold">
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <span className="text-sm font-semibold">2,847+ Students Certified</span>
            </div>
            <div className="hidden md:block w-px h-8 bg-slate-500" />
            <div className="flex items-center gap-2">
              <Award className="w-6 h-6 text-yellow-400" />
              <span className="text-sm font-semibold">Professional Certification</span>
            </div>
          </div>

          {/* CTA Button */}
          <Button
            onClick={() => router.push('/funnel/sales')}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-xl px-12 py-8 rounded-lg shadow-2xl transform hover:scale-105 transition-all mb-4"
          >
            YES! SHOW ME HOW THIS WORKS →
          </Button>
          
          <p className="text-slate-400 text-sm font-semibold">
            🔒 90-Day Risk-Free DEAL-FINDING Guarantee
          </p>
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

      {/* Instructor/Authority Section - AUTHORITY GAP */}
      <div className="bg-slate-800 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto bg-slate-900 rounded-2xl p-8 md:p-12 border border-slate-700 flex flex-col md:flex-row gap-12 items-center shadow-2xl">
            <div className="w-full md:w-1/3">
              <div className="aspect-[3/4] bg-slate-800 rounded-xl overflow-hidden relative border-2 border-yellow-500/20">
                <Image 
                  src="/Phils Tugek.png" 
                  alt="Instructor - Phil Tugek" 
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </div>
            <div className="w-full md:w-2/3">
              <h4 className="text-yellow-500 font-bold tracking-wider mb-2 uppercase text-sm">Meet Your Instructor</h4>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Real Estate Expert & Founder</h2>
              <div className="space-y-4 text-lg text-slate-300">
                <p>
                  "I didn't start with a silver spoon. I started with a desire to break free from the 9-5 grind. I discovered that while everyone was fighting over Airbnb, the government was begging people to take their money for guaranteed housing."
                </p>
                <p>
                  Over the last decade, I've built a portfolio of over <span className="text-white font-bold">500+ units</span> focused specifically on Section 8.
                </p>
                <p>
                  Wondering who I am? See you in my presentation.
                </p>
                <p>
                  I've made every mistake in the book so you don't have to. This system isn't theory—it's the exact playbook I use every single day.
                </p>
                <p>
                  That is why this is a real <span className="font-bold text-white">high ticket offer</span>.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-4">
                <div className="bg-slate-800 px-4 py-2 rounded border border-slate-700 text-slate-400">
                  <span className="text-yellow-500 font-bold block text-xl">500+</span> Units Owned
                </div>
                <div className="bg-slate-800 px-4 py-2 rounded border border-slate-700 text-slate-400">
                  <span className="text-yellow-500 font-bold block text-xl">$50M+</span> Portfolio Value
                </div>
                <div className="bg-slate-800 px-4 py-2 rounded border border-slate-700 text-slate-400">
                  <span className="text-yellow-500 font-bold block text-xl">2K+</span> Students Helped
                </div>
              </div>
            </div>
          </div>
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
                  answer: "Section 8 has 0% vacancy risk. Government-guaranteed rent checks arrive every month like clockwork—even if the tenant can't pay their portion."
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
        </div>
      </div>
    </div>
  )
}
