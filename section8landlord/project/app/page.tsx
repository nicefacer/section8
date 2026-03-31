import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BookOpen, Award, Users, MessageCircle, Play, CheckCircle, Home, DollarSign, Shield, TrendingUp, FileText, Calculator, Target } from 'lucide-react'
import Image from 'next/image'
import { SmartCookieBanner } from '@/components/smart-cookie-banner'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center space-y-6">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 bg-white rounded-2xl shadow-lg flex items-center justify-center p-4">
                <Image
                  src="/favicon.svg"
                  alt="Section 8 Landlord Cashflow Academy"
                  width={64}
                  height={64}
                  className="w-16 h-16"
                />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              The Section 8 Landlord Cashflow Academy™ presents:<br />
              <span className="text-yellow-400">The Section 8 Landlord Cashflow System™</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto">
              Master government-backed rental income through systematic Section 8
              real estate investing
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/auth/student-login">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg">
                  Student Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Complete Course Platform</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<BookOpen className="h-8 w-8" />}
              title="12 Comprehensive Modules"
              description="From fundamentals to scaling strategies, covering every aspect of Section 8 investing."
            />
            <FeatureCard
              icon={<Play className="h-8 w-8" />}
              title="49+ Video Lessons"
              description="Professional video content with progress tracking and auto-resume functionality."
            />
            <FeatureCard
              icon={<CheckCircle className="h-8 w-8" />}
              title="Interactive Quizzes"
              description="Test your knowledge with quizzes after each module to reinforce learning."
            />
            <FeatureCard
              icon={<MessageCircle className="h-8 w-8" />}
              title="Discussion Forums"
              description="Connect with other students and get answers from instructors and TAs."
            />
            <FeatureCard
              icon={<Award className="h-8 w-8" />}
              title="Certificate of Completion"
              description="Earn a professional certificate upon completing the course."
            />
            <FeatureCard
              icon={<Users className="h-8 w-8" />}
              title="24/7 AI Tutor"
              description="Get instant answers to your questions with our AI-powered tutor bot."
            />
          </div>
        </div>
      </section>

      {/* Complete Course Modules Section */}
      <section className="py-20 bg-white dark:bg-slate-800">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Complete Course Curriculum</h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto">
              12 comprehensive modules designed to take you from beginner to certified Section 8 professional
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <ModuleCardFull 
              number={1} 
              title="The Section 8 Reality Check" 
              description="Understand what Section 8 really is, debunk myths, and discover why it's the most recession-proof investment strategy."
              lessons={4}
              icon={<Target className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={2} 
              title="Building Your Foundation" 
              description="Set up your business entity, open accounts, build your team, and create systems for success."
              lessons={5}
              icon={<Home className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={3} 
              title="Market Selection Strategy" 
              description="Learn to identify the best markets using data-driven analysis, FMR research, and local PHA evaluation."
              lessons={4}
              icon={<TrendingUp className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={4} 
              title="Risk, Regulation & Failure Modes" 
              description="Navigate legal requirements, understand common pitfalls, and implement risk mitigation strategies."
              lessons={3}
              icon={<Shield className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={5} 
              title="Property Acquisition" 
              description="Master the art of finding, analyzing, and acquiring Section 8 compliant properties below market value."
              lessons={5}
              icon={<FileText className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={6} 
              title="The Inspection Process" 
              description="Pass HQS inspections the first time. Learn exactly what inspectors look for and how to prepare."
              lessons={3}
              icon={<CheckCircle className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={7} 
              title="Tenant Screening and Selection" 
              description="Screen tenants effectively while staying compliant. Find great tenants who will take care of your property."
              lessons={4}
              icon={<Users className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={8} 
              title="Property Management Systems" 
              description="Build scalable management systems whether self-managing or using property managers."
              lessons={4}
              icon={<BookOpen className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={9} 
              title="Financial Optimization" 
              description="Maximize cash flow, optimize taxes, and understand the financial mechanics of Section 8."
              lessons={4}
              icon={<DollarSign className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={10} 
              title="Scaling to $200K/Month" 
              description="Advanced strategies for building a portfolio that generates $10K-$200K in monthly cash flow."
              lessons={4}
              icon={<TrendingUp className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={11} 
              title="Your 90-Day Action Plan" 
              description="A step-by-step roadmap to close your first Section 8 deal within 90 days of completing this course."
              lessons={3}
              icon={<Calculator className="w-5 h-5" />}
            />
            <ModuleCardFull 
              number={12} 
              title="Marketing & Tenant Attraction" 
              description="How to instantly fill your properties with quality Section 8 tenants using proven marketing strategies."
              lessons={6}
              icon={<Users className="w-5 h-5" />}
            />
          </div>

          {/* Course Stats */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">12</div>
              <div className="text-slate-600 dark:text-slate-400 text-sm">Modules</div>
            </div>
            <div className="text-center p-6 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">49+</div>
              <div className="text-slate-600 dark:text-slate-400 text-sm">Video Lessons</div>
            </div>
            <div className="text-center p-6 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
              <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">12</div>
              <div className="text-slate-600 dark:text-slate-400 text-sm">Quizzes</div>
            </div>
            <div className="text-center p-6 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
              <div className="text-3xl font-bold text-amber-600 dark:text-amber-400">10+</div>
              <div className="text-slate-600 dark:text-slate-400 text-sm">Toolkits</div>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Overview */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Course Curriculum</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <ModuleCard number={1} title="The Section 8 Reality Check" />
            <ModuleCard number={2} title="Building Your Foundation" />
            <ModuleCard number={3} title="Market Selection Strategy" />
            <ModuleCard number={4} title="Risk, Regulation & Failure Modes" />
            <ModuleCard number={5} title="Property Acquisition" />
            <ModuleCard number={6} title="The Inspection Process" />
            <ModuleCard number={7} title="Tenant Screening and Selection" />
            <ModuleCard number={8} title="Property Management Systems" />
            <ModuleCard number={9} title="Financial Optimization" />
            <ModuleCard number={10} title="Scaling to $200K/Month" />
            <ModuleCard number={11} title="Your 90-Day Action Plan" />
            <ModuleCard number={12} title="Marketing & Tenant Attraction" />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-6">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Access Your Course?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Already enrolled? Sign in to continue your learning journey
          </p>
          <Link href="/auth/student-login">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-slate-100 px-8 py-6 text-lg">
              Student Login
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="flex justify-center mb-4">
            <Image
              src="/favicon.svg"
              alt="Section 8 Landlord Cashflow Academy"
              width={40}
              height={40}
              className="w-10 h-10"
            />
          </div>
          <p>© 2025 The Section 8 Landlord Cashflow Academy™. All rights reserved.</p>
          <div className="mt-4 flex justify-center gap-6 text-sm">
            <Link href="/terms" className="hover:text-white">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/refund-policy" className="hover:text-white">Refund Policy</Link>
            <Link href="/cookie-policy" className="hover:text-white">Cookie Policy</Link>
          </div>
        </div>
      </footer>
      
      {/* Smart Cookie Banner */}
      <SmartCookieBanner />
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="text-blue-600 dark:text-blue-400 mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-slate-600 dark:text-slate-400">{description}</p>
    </div>
  )
}

function ModuleCard({ number, title }: { number: number; title: string }) {
  return (
    <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors">
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg">
          {number}
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
    </div>
  )
}

function ModuleCardFull({ 
  number, 
  title, 
  description,
  lessons,
  icon
}: { 
  number: number
  title: string
  description: string
  lessons: number
  icon: React.ReactNode
}) {
  return (
    <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-lg">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-14 h-14 bg-blue-600 text-white rounded-xl flex items-center justify-center font-bold text-xl shadow-lg">
          {number}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-blue-600 dark:text-blue-400">{icon}</span>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
          </div>
          <p className="text-slate-600 dark:text-slate-400 text-sm mb-3">{description}</p>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-500">
            <Play className="w-3 h-3" />
            <span>{lessons} lessons</span>
          </div>
        </div>
      </div>
    </div>
  )
}
