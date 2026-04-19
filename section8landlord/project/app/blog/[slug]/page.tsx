import Link from 'next/link'
import { ArrowLeft, Clock, User, Calendar, BookOpen, ArrowRight } from 'lucide-react'
import { seedBlogArticles, type BlogArticle } from '@/lib/blog-data'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'

function resolveImageUrl(url?: string) {
  if (!url) return undefined
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  const bucketUrl = process.env.AWS_S3_BUCKET_URL || `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com`
  return `${bucketUrl}/${url}`
}

// Generate static params from seed data
export async function generateStaticParams() {
  return seedBlogArticles.map((a) => ({ slug: a.slug }))
}

// Dynamic metadata per article
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const article = seedBlogArticles.find((a) => a.slug === slug)
  if (!article) return { title: 'Article Not Found' }

  return {
    title: article.metaTitle,
    description: article.metaDescription,
    keywords: article.keywords.join(', '),
    alternates: {
      canonical: `https://section8landlordcourse.online/blog/${article.slug}`,
    },
    openGraph: {
      title: article.metaTitle,
      description: article.metaDescription,
      type: 'article',
      url: `https://section8landlordcourse.online/blog/${article.slug}`,
      publishedTime: article.date,
      authors: [article.author],
    },
  }
}

async function getArticle(slug: string): Promise<BlogArticle | null> {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/blog?slug=${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
    })
    if (res.ok) {
      const d = await res.json()
      if (d && d.slug) {
        return {
          slug: d.slug,
          title: d.title,
          description: d.description,
          content: d.content,
          category: d.category,
          pillar: d.pillar,
          keywords: d.keywords || [],
          tags: d.tags || [],
          imageUrl: d.image_url,
          featured: d.featured,
          status: d.status,
          readTime: d.read_time,
          author: d.author,
          date: d.published_at || d.created_at,
          metaTitle: d.meta_title,
          metaDescription: d.meta_description,
        }
      }
    }
  } catch {
    // fall through
  }
  return seedBlogArticles.find((a) => a.slug === slug) || null
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const article = await getArticle(slug)
  if (!article) notFound()

  // Enforce bold labels for common subheading-like markers inside paragraph content.
  const professionallyFormattedContent = article.content
    .replace(/\b(Tool\s+\d+:)/gi, '<strong>$1</strong>')
    .replace(/\b(Step\s+\d+:)/gi, '<strong>$1</strong>')
    .replace(/\b(Module\s+\d+:)/gi, '<strong>$1</strong>')

  const related = seedBlogArticles
    .filter((a) => a.slug !== slug && (a.category === article.category || a.pillar === article.pillar))
    .slice(0, 3)

  // SEO interlinking: create a stronger internal link hub for each article.
  const moreFromCategory = seedBlogArticles
    .filter((a) => a.slug !== slug && a.category === article.category)
    .slice(0, 3)
  const crossPillarReads = seedBlogArticles
    .filter((a) => a.slug !== slug && a.category !== article.category)
    .slice(0, 3)
  const seoInternalLinks = [...moreFromCategory, ...crossPillarReads].slice(0, 6)

  // JSON-LD structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    author: { '@type': 'Organization', name: article.author },
    datePublished: article.date,
    publisher: {
      '@type': 'Organization',
      name: 'Section 8 Landlord Cashflow Academy',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://section8landlordcourse.online/blog/${article.slug}`,
    },
    keywords: article.keywords.join(', '),
  }

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://section8landlordcourse.online/' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://section8landlordcourse.online/blog' },
      { '@type': 'ListItem', position: 3, name: article.title },
    ],
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      {/* Top bar */}
      <header className="bg-slate-900 text-white py-3">
        <div className="max-w-4xl mx-auto px-6 flex items-center justify-between">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
          <Link href="/funnel/sales" className="text-sm bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-semibold px-4 py-1.5 rounded transition-colors">
            Want To Register
          </Link>
        </div>
      </header>

      {/* Article Header */}
      <section className="bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-950 py-12">
        <div className="max-w-4xl mx-auto px-6 space-y-4">
          <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
            <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-3 py-0.5 rounded font-medium">
              {article.category}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
            {article.title}
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            {article.description}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400 pt-2">
            <span className="inline-flex items-center gap-1"><User className="w-4 h-4" /> {article.author}</span>
            <span className="inline-flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(article.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span className="inline-flex items-center gap-1"><Clock className="w-4 h-4" /> {article.readTime}</span>
          </div>
        </div>
      </section>

      {/* Article Body */}
      <article className="max-w-4xl mx-auto px-6 py-10">
        {/* Hero image slot for all articles */}
        <div className="mb-10">
          {resolveImageUrl(article.imageUrl) ? (
            <Image
              src={resolveImageUrl(article.imageUrl)!}
              alt={article.title}
              width={1200}
              height={630}
              className="w-full h-72 md:h-96 object-cover rounded-2xl border border-slate-200 dark:border-slate-800"
            />
          ) : (
            <div className="w-full h-72 md:h-96 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
              <p className="text-slate-500 dark:text-slate-400 text-sm">Hero image space</p>
            </div>
          )}
        </div>
        <div
          className="prose prose-slate dark:prose-invert prose-base max-w-none
            prose-headings:font-bold prose-h2:font-bold prose-h3:font-bold prose-headings:text-slate-900 dark:prose-headings:text-white
            prose-p:text-base prose-li:text-base
            prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline
            prose-table:border-collapse prose-th:bg-slate-50 dark:prose-th:bg-slate-800
            prose-li:marker:text-blue-500
            [&_p]:text-[16px] [&_p]:leading-[2] [&_p]:mb-6
            [&_li]:text-[16px] [&_li]:leading-[2] [&_li]:mb-2
            [&_h2]:font-bold [&_h2]:mt-10 [&_h2]:mb-4
            [&_h3]:font-bold [&_h3]:mt-8 [&_h3]:mb-3
            [&_strong]:font-bold"
          dangerouslySetInnerHTML={{ __html: professionallyFormattedContent }}
        />

        {/* SEO internal links */}
        {seoInternalLinks.length > 0 && (
          <div className="mt-12 border border-slate-200 dark:border-slate-800 rounded-xl p-6 bg-slate-50 dark:bg-slate-900/40">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
              Continue Reading
            </h2>
            <p className="text-[16px] leading-[2] text-slate-600 dark:text-slate-300 mb-4">
              Explore related Section 8 guides to deepen your strategy and improve execution.
            </p>
            <ul className="space-y-2 list-disc pl-6">
              {seoInternalLinks.map((item) => (
                <li key={item.slug} className="text-[16px] leading-[2]">
                  <Link
                    href={`/blog/${item.slug}`}
                    className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>

      {/* Author / E-E-A-T Block */}
      <section className="max-w-4xl mx-auto px-6 pb-10">
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
              S8
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">{article.author}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Our team of Section 8 real-estate educators, data analysts, and
                experienced landlords creates evidence-based content reviewed for
                accuracy. We draw on HUD data, student outcomes from 800+ graduates,
                and current PHA best practices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="max-w-4xl mx-auto px-6 pb-16">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
            Related Articles
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {related.map((r) => (
              <Link key={r.slug} href={`/blog/${r.slug}`} className="group">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:shadow-md transition-shadow h-full flex flex-col">
                  <span className="text-xs text-blue-600 dark:text-blue-400 font-medium mb-2">{r.category}</span>
                  <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors text-sm line-clamp-2 flex-1">
                    {r.title}
                  </h3>
                  <span className="mt-3 text-xs text-slate-500">{r.readTime}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-14">
        <div className="max-w-3xl mx-auto px-6 text-center space-y-5">
          <h2 className="text-2xl font-bold">
            Ready to Build <span className="text-yellow-400">Government-Backed</span> Rental Income?
          </h2>
          <p className="text-slate-300">
            Join 800+ students in the Section 8 Landlord Cashflow Academy.
          </p>
          <Link href="/funnel/sales">
            <button className="bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-bold px-8 py-4 rounded-lg text-lg transition-colors">
              Want To Register
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-8">
        <div className="max-w-4xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} Section 8 Landlord Cashflow Academy. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <Link href="/home" className="hover:text-white transition-colors">Home</Link>
            <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
            <Link href="/funnel/sales" className="hover:text-white transition-colors">Enroll</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
