import type { MetadataRoute } from 'next'
import { seedBlogArticles } from '@/lib/blog-data'

const BASE_URL = 'https://section8landlordcourse.online'

// Static funnel blog slugs that live under /funnel/blogs/[slug]
const FUNNEL_BLOG_SLUGS = [
  'section-8-landlord-toolkit',
  'section-8-deal-analysis-calculator',
  'section-8-tenant-screening-system',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  // Core public pages
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/funnel/landing`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${BASE_URL}/funnel/sales`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${BASE_URL}/blog`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/funnel/blogs`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${BASE_URL}/deal-engine`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
  ]

  // Canonical blog articles (under /blog)
  const blogEntries: MetadataRoute.Sitemap = seedBlogArticles
    .filter((a) => a.status === 'published')
    .map((a) => ({
      url: `${BASE_URL}/blog/${a.slug}`,
      lastModified: a.date ? new Date(a.date) : now,
      changeFrequency: 'monthly',
      priority: a.featured ? 0.9 : 0.8,
    }))

  // Legacy funnel blog URLs (canonical points to /blog, but still indexable for now)
  const funnelBlogEntries: MetadataRoute.Sitemap = FUNNEL_BLOG_SLUGS.map((slug) => ({
    url: `${BASE_URL}/funnel/blogs/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.5,
  }))

  return [...staticEntries, ...blogEntries, ...funnelBlogEntries]
}
