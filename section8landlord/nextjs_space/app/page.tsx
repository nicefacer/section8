import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BookOpen, Award, Users, MessageCircle, Play, CheckCircle } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              The Section 8 Landlord Cashflow Academy™ presents:<br />
              <span className="text-yellow-400">The Section 8 Landlord Cashflow System™</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto">
              Master government-backed rental income through systematic Section 8
              real estate investing
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/auth/signup">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg">
                  Get Started
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button size="lg" variant="outline" className="border-blue-600 bg-white text-blue-600 hover:bg-blue-50 px-8 py-6 text-lg">
                  Sign In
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
              title="11 Comprehensive Modules"
              description="From fundamentals to scaling strategies, covering every aspect of Section 8 investing."
            />
            <FeatureCard
              icon={<Play className="h-8 w-8" />}
              title="40+ Video Lessons"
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
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-6">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Build Government-Backed Cash Flow?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join hundreds of students learning the systematic approach to Section 8
            investing
          </p>
          <Link href="/auth/signup">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-slate-100 px-8 py-6 text-lg">
              Enroll Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p>© 2025 The Section 8 Landlord Cashflow Academy™. All rights reserved.</p>
        </div>
      </footer>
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
