import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// PUT /api/admin/blog/[slug] — Admin: update a blog article
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const role = (session.user as any).role
    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { slug } = await params
    const body = await request.json()

    // If changing status to published, set published_at
    if (body.status === 'published' && !body.published_at) {
      body.published_at = new Date().toISOString()
    }

    const { data, error } = await (supabaseAdmin.from('blog_articles') as any)
      .update(body)
      .eq('slug', slug)
      .select()
      .single()

    if (error) throw error
    if (!data) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Admin blog PUT error:', error)
    return NextResponse.json({ error: 'Failed to update article' }, { status: 500 })
  }
}

// DELETE /api/admin/blog/[slug] — Admin: delete a blog article
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const role = (session.user as any).role
    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { slug } = await params

    const { error } = await (supabaseAdmin.from('blog_articles') as any)
      .delete()
      .eq('slug', slug)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Admin blog DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete article' }, { status: 500 })
  }
}

// PATCH /api/admin/blog/[slug] — Admin: update status or metrics
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const role = (session.user as any).role
    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { slug } = await params
    const body = await request.json()

    // Only allow status, metrics, and featured updates via PATCH
    const allowed: Record<string, unknown> = {}
    if (body.status !== undefined) {
      allowed.status = body.status
      if (body.status === 'published') {
        allowed.published_at = new Date().toISOString()
      }
    }
    if (body.featured !== undefined) allowed.featured = body.featured
    if (body.search_position !== undefined) allowed.search_position = body.search_position
    if (body.performing_keywords !== undefined) allowed.performing_keywords = body.performing_keywords

    const { data, error } = await (supabaseAdmin.from('blog_articles') as any)
      .update(allowed)
      .eq('slug', slug)
      .select()
      .single()

    if (error) throw error
    if (!data) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Admin blog PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update article' }, { status: 500 })
  }
}
