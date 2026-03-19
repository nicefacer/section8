import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import { seedBlogArticles } from '@/lib/blog-data'
import { draftBlogArticles } from '@/lib/blog-draft-articles'

export const dynamic = 'force-dynamic'

// POST /api/admin/blog/seed — Admin: seed the database with published + draft articles
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const role = (session.user as any).role
    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const results = { inserted: 0, skipped: 0, errors: [] as string[] }
    const allSeedArticles = [...seedBlogArticles, ...draftBlogArticles]

    for (const article of allSeedArticles) {
      // Check if article already exists
      const { data: existing } = await (supabaseAdmin.from('blog_articles') as any)
        .select('slug')
        .eq('slug', article.slug)
        .single()

      if (existing) {
        results.skipped++
        continue
      }

      const row = {
        slug: article.slug,
        title: article.title,
        description: article.description,
        content: article.content,
        category: article.category,
        pillar: article.pillar,
        keywords: article.keywords,
        tags: article.tags,
        image_url: article.imageUrl || null,
        featured: article.featured,
        status: article.status,
        read_time: article.readTime,
        author: article.author,
        meta_title: article.metaTitle,
        meta_description: article.metaDescription,
        views: 0,
        search_position: null,
        performing_keywords: [],
        published_at: article.status === 'published' ? new Date(article.date).toISOString() : null,
      }

      const { error } = await (supabaseAdmin.from('blog_articles') as any).insert(row)
      if (error) {
        results.errors.push(`${article.slug}: ${error.message}`)
      } else {
        results.inserted++
      }
    }

    return NextResponse.json({
      success: true,
      message: `Seeded ${results.inserted} articles, skipped ${results.skipped} existing`,
      totalSeedArticles: allSeedArticles.length,
      ...results,
    })
  } catch (error) {
    console.error('Blog seed error:', error)
    return NextResponse.json({ error: 'Failed to seed articles' }, { status: 500 })
  }
}
