import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// GET /api/admin/blog — Admin: fetch all blog articles (any status)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const role = (session.user as any).role
    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const category = searchParams.get('category')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 200)
    const offset = (page - 1) * limit

    let query = (supabaseAdmin.from('blog_articles') as any)
      .select('*', { count: 'exact' })
      .order('updated_at', { ascending: false })

    if (status) query = query.eq('status', status)
    if (category && category !== 'All') query = query.eq('category', category)
    query = query.range(offset, offset + limit - 1)

    const { data, error, count } = await query
    if (error) throw error

    return NextResponse.json({ articles: data, total: count, page, limit })
  } catch (error) {
    console.error('Admin blog GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch articles' }, { status: 500 })
  }
}

// POST /api/admin/blog — Admin: create a new blog article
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

    const body = await request.json()
    const {
      slug, title, description, content, category, pillar,
      keywords, tags, image_url, featured, status,
      read_time, author, meta_title, meta_description,
    } = body

    if (!slug || !title || !content) {
      return NextResponse.json({ error: 'slug, title, and content are required' }, { status: 400 })
    }

    const articleData: Record<string, unknown> = {
      id: generateId(),
      slug,
      title,
      description: description || '',
      content,
      category: category || 'Getting Started',
      pillar: pillar || '',
      keywords: keywords || [],
      tags: tags || [],
      image_url: image_url || null,
      featured: featured || false,
      status: status || 'draft',
      read_time: read_time || '',
      author: author || 'Section 8 Landlord Cashflow Academy Team',
      meta_title: meta_title || title,
      meta_description: meta_description || description || '',
      views: 0,
      search_position: null,
      performing_keywords: [],
      published_at: status === 'published' ? new Date().toISOString() : null,
    }

    const { data, error } = await (supabaseAdmin.from('blog_articles') as any)
      .insert(articleData)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error('Admin blog POST error:', error)
    return NextResponse.json({ error: 'Failed to create article' }, { status: 500 })
  }
}
