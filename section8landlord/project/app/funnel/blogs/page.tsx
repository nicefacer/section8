import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, Calendar, ArrowRight } from 'lucide-react'

// Blog articles metadata
const blogArticles = [
  {
    slug: 'section-8-landlord-toolkit',
    title: 'Section 8 Landlord Toolkit: Everything You Need to Succeed in 2026',
    description: 'Download the ultimate Section 8 Landlord Toolkit for 2026. Includes free deal calculator, tenant screening checklist, and HAP contract templates.',
    date: '2026-01-15',
    readTime: '8 min read',
    category: 'Tools & Resources',
    image: '/toolkit/section-8-toolkit-hero.jpg'
  },
  {
    slug: 'section-8-deal-analysis-calculator',
    title: 'Section 8 Deal Analysis Calculator: Stop Overpaying for Rentals',
    description: 'Instant cash flow analysis for Section 8 properties. This free calculator accounts for FMR, Utility Allowances, and HAP caps to prevent bad investments.',
    date: '2026-01-22',
    readTime: '6 min read',
    category: 'Deal Analysis',
    image: '/toolkit/calculator-preview.jpg'
  },
  {
    slug: 'section-8-tenant-screening-system',
    title: 'Section 8 Tenant Screening System: How to Verify Good Tenants',
    description: 'Voucher holders often have low credit scores. Learn the Section 8 specific screening method to avoid evictions and property damage.',
    date: '2026-01-27',
    readTime: '10 min read',
    category: 'Tenant Management',
    image: '/toolkit/screening-system.jpg'
  }
]

export default function BlogListingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header Section */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm mb-2 inline-block">
                ← Back to Home
              </Link>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Section 8 Investing Blog
              </h1>
              <p className="text-xl text-slate-300 max-w-2xl">
                Expert strategies, tools, and insights to build your government-backed rental portfolio
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Blog Cards Grid */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogArticles.map((article) => (
            <Link
              key={article.slug}
              href={`/funnel/blogs/${article.slug}`}
              className="group"
            >
              <Card className="h-full hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer">
                <div className="aspect-video bg-gradient-to-br from-blue-600 to-blue-800 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BookOpen className="h-16 w-16 text-white opacity-50" />
                  </div>
                  <div className="absolute top-4 left-4">
                    <span className="bg-yellow-400 text-slate-900 text-xs font-semibold px-3 py-1 rounded-full">
                      {article.category}
                    </span>
                  </div>
                </div>
                
                <CardHeader>
                  <CardTitle className="text-xl group-hover:text-blue-600 transition-colors line-clamp-2">
                    {article.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-3">
                    {article.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(article.date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}</span>
                    </div>
                    <span>{article.readTime}</span>
                  </div>
                  
                  <div className="mt-4 flex items-center text-blue-600 font-semibold group-hover:gap-2 transition-all">
                    Read Article
                    <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-16 bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Start Your Section 8 Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join 800+ students building government-backed passive income portfolios
          </p>
          <Link href="/">
            <Button size="lg" className="bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-semibold px-8 py-6 text-lg">
              Enroll in the Course
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer Links */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-lg mb-4">Section 8 Landlord Cashflow Academy</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Building wealth through government-backed rental income.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/" className="text-slate-600 dark:text-slate-400 hover:text-blue-600">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/course" className="text-slate-600 dark:text-slate-400 hover:text-blue-600">
                    Course Modules
                  </Link>
                </li>
                <li>
                  <Link href="/funnel/blogs" className="text-slate-600 dark:text-slate-400 hover:text-blue-600">
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/privacy" className="text-slate-600 dark:text-slate-400 hover:text-blue-600">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-slate-600 dark:text-slate-400 hover:text-blue-600">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/refund-policy" className="text-slate-600 dark:text-slate-400 hover:text-blue-600">
                    Refund Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-slate-200 dark:border-slate-800 pt-8 text-center text-sm text-slate-600 dark:text-slate-400">
            <p>&copy; 2026 Section 8 Landlord Cashflow Academy. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
