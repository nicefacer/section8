import Link from 'next/link'
import { BookOpen, ArrowRight, Search, TrendingUp } from 'lucide-react'
import { seedBlogArticles, BLOG_CATEGORIES, type BlogArticle } from '@/lib/blog-data'
import type { Metadata } from 'next'
import Image from 'next/image'
import { PageViewTracker } from '@/components/page-view-tracker'

function resolveImageUrl(url?: string) {
  if (!url) return undefined
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  const bucketUrl = process.env.AWS_S3_BUCKET_URL || `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com`
  return `${bucketUrl}/${url}`
}

export const metadata: Metadata = {
  title: 'Section 8 Landlord Blogs — Expert Guides, Tips & Strategies',
  description:
    'Expert Section 8 landlord guides, tips, and strategies. Learn how to become a Section 8 landlord, maximize rental income, pass inspections, and scale your portfolio.',
  openGraph: {
    title: 'Section 8 Landlord Blogs — Expert Guides & Strategies',
    description:
      'Expert Section 8 landlord guides. Learn how to become a Section 8 landlord, maximize rental income, and scale your portfolio.',
    type: 'website',
  },
}

// Until the DB is seeded, fall back to the seed data
async function getArticles(): Promise<BlogArticle[]> {
  // Try to fetch from API in production; fall back to seed data
  try {
    const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/blog?limit=50`, {
      next: { revalidate: 60 },
    })
    if (res.ok) {
      const json = await res.json()
      if (json.articles && json.articles.length > 0) {
        // Map DB fields to BlogArticle interface
        return json.articles.map((a: any) => ({
          slug: a.slug,
          title: a.title,
          description: a.description,
          content: a.content,
          category: a.category,
          pillar: a.pillar,
          keywords: a.keywords || [],
          tags: a.tags || [],
          imageUrl: a.image_url,
          featured: a.featured,
          status: a.status,
          readTime: a.read_time,
          author: a.author,
          date: a.published_at || a.created_at,
          metaTitle: a.meta_title,
          metaDescription: a.meta_description,
        }))
      }
    }
  } catch {
    // fall through to seed data
  }
  return seedBlogArticles.filter((a) => a.status === 'published')
}

export default async function BlogPage() {
  const articles = await getArticles()
  const featuredArticle = articles.find((a) => a.featured) || articles[0]
  const restArticles = articles.filter((a) => a.slug !== featuredArticle?.slug)
  const categories = BLOG_CATEGORIES

  return (
    <>
      <PageViewTracker pageType="blog" pageName="Blog - Expert Guides & Tips" />
      <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-yellow-400/10 text-yellow-400 text-sm font-medium px-4 py-1.5 rounded-full mb-2">
            <BookOpen className="w-4 h-4" /> Section 8 Landlord Blog
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Section 8 Landlord <span className="text-yellow-400">Blogs</span>
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            Expert guides, data-driven strategies, and actionable tips for building
            government-backed rental income.
          </p>
        </div>
      </section>

      {/* Featured Article */}
      {featuredArticle && (
        <section className="max-w-6xl mx-auto px-6 -mt-10 relative z-10 mb-12">
          <Link href={`/blog/${featuredArticle.slug}`}>
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 md:p-10 text-white shadow-xl hover:shadow-2xl transition-shadow">
              <div className="mb-5">
                {resolveImageUrl(featuredArticle.imageUrl) ? (
                  <Image
                    src={resolveImageUrl(featuredArticle.imageUrl)!}
                    alt={featuredArticle.title}
                    width={1200}
                    height={630}
                    className="w-full h-56 md:h-72 object-cover rounded-xl border border-white/20"
                  />
                ) : (
                  <div className="w-full h-56 md:h-72 rounded-xl border border-dashed border-white/40 bg-white/10 flex items-center justify-center text-blue-100 text-sm">
                    Hero image space
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 text-blue-200 text-sm font-medium mb-3">
                <TrendingUp className="w-4 h-4" />
                Featured Article &middot; {featuredArticle.readTime}
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-3">
                {featuredArticle.title}
              </h2>
              <p className="text-blue-100 max-w-3xl mb-4">
                {featuredArticle.description}
              </p>
              <span className="inline-flex items-center gap-1 font-semibold text-yellow-300 hover:text-yellow-200">
                Read Article <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </section>
      )}

      {/* Category Filter (client-side via anchor links for simplicity) */}
      <section className="max-w-6xl mx-auto px-6 mb-10">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <span
              key={cat}
              className="px-4 py-1.5 rounded-full text-sm font-medium cursor-default bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors"
            >
              {cat}
            </span>
          ))}
        </div>
      </section>

      {/* Article Grid */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {restArticles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-16">
        <div className="max-w-3xl mx-auto px-6 text-center space-y-6">
          <h2 className="text-3xl font-bold">
            Ready to Start Earning <span className="text-yellow-400">Government-Backed</span> Rental Income?
          </h2>
          <p className="text-slate-300 text-lg">
            Join over 800+ students building Section 8 portfolios with our proven system.
          </p>
          <Link href="/funnel/sales">
            <button className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-bold px-8 py-4 rounded-lg text-lg transition-colors">
              Want To Register
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} Section 8 Landlord Cashflow Academy. All
            rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <Link href="/home" className="hover:text-white transition-colors">Home</Link>
            <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
            <Link href="/funnel/sales" className="hover:text-white transition-colors">Enroll</Link>
          </div>
        </div>
      </footer>
      </div>
    </>
  )
}

function ArticleCard({ article }: { article: BlogArticle }) {
  return (
    <Link href={`/blog/${article.slug}`} className="group">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
        <div className="h-44 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-center">
          {resolveImageUrl(article.imageUrl) ? (
            <Image
              src={resolveImageUrl(article.imageUrl)!}
              alt={article.title}
              width={800}
              height={420}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-slate-500 dark:text-slate-400 text-xs">Hero image space</span>
          )}
        </div>
        {/* Color bar */}
        <div className="h-1.5 bg-gradient-to-r from-blue-500 to-yellow-400" />
        <div className="p-6 flex flex-col flex-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
            <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded font-medium">
              {article.category}
            </span>
            <span>&middot;</span>
            <span>{article.readTime}</span>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
            {article.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 flex-1 line-clamp-3">
            {article.description}
          </p>
          <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400">
            Read More <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </Link>
  )
}
