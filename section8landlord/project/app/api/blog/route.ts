import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// GET /api/blog — Public: fetch published blog articles
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const slug = searchParams.get('slug')
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100)
    const page = parseInt(searchParams.get('page') || '1')
    const offset = (page - 1) * limit

    let query = (supabaseAdmin.from('blog_articles') as any)
      .select('*', { count: 'exact' })
      .eq('status', 'published')
      .order('published_at', { ascending: false })

    if (slug) {
      query = query.eq('slug', slug).limit(1)
    } else {
      if (category && category !== 'All') {
        query = query.eq('category', category)
      }
      if (featured === 'true') {
        query = query.eq('featured', true)
      }
      query = query.range(offset, offset + limit - 1)
    }

    const { data, error, count } = await query

    if (error) throw error

    if (slug) {
      if (!data || data.length === 0) {
        return NextResponse.json({ error: 'Article not found' }, { status: 404 })
      }
      // Increment view count
      await (supabaseAdmin.from('blog_articles') as any)
        .update({ views: (data[0].views || 0) + 1 })
        .eq('id', data[0].id)

      return NextResponse.json(data[0])
    }

    return NextResponse.json({ articles: data, total: count, page, limit })
  } catch (error) {
    console.error('Blog API error:', error)
    return NextResponse.json({ error: 'Failed to fetch articles' }, { status: 500 })
  }
}
