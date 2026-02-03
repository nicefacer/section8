import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabase } from '@/lib/supabase-db'

/**
 * Discussions Admin API
 * GET /api/admin/discussions - Get all discussions with filters
 */
export async function GET(request: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify admin role
    const { data: adminUser } = await supabase
      .from('User')
      .select('role')
      .eq('email', session.user.email)
      .single() as { data: { role: string } | null }

    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const sort = searchParams.get('sort') || 'new'
    const search = searchParams.get('search') || ''

    // Build query
    let query = supabase
      .from('Discussion' as any)
      .select('*, comments:Comment(*)')

    // Apply search filter
    if (search) {
      query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%,userName.ilike.%${search}%`)
    }

    // Apply sorting
    switch (sort) {
      case 'trending':
        query = query.order('upvotes', { ascending: false })
        break
      case 'popular':
        query = query.order('upvotes', { ascending: false })
        break
      default: // 'new'
        query = query.order('createdAt', { ascending: false })
    }

    const { data: discussions, error } = await query as { data: any[] | null, error: any }

    if (error) {
      console.error('Error fetching discussions:', error)
      return NextResponse.json({ error: 'Failed to fetch discussions' }, { status: 500 })
    }

    // Calculate stats
    const stats = {
      total: discussions?.length || 0,
      pinned: discussions?.filter((d: any) => d.isPinned).length || 0,
      hidden: discussions?.filter((d: any) => d.isHidden).length || 0,
      totalComments: discussions?.reduce((sum: number, d: any) => sum + (d.comments?.length || 0), 0) || 0,
      totalVotes: discussions?.reduce((sum: number, d: any) => sum + (d.upvotes || 0) - (d.downvotes || 0), 0) || 0,
    }

    return NextResponse.json({
      success: true,
      discussions: discussions || [],
      stats,
    })
  } catch (error) {
    console.error('Error in discussions admin API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * POST /api/admin/discussions - Manage discussions (pin, hide, delete, reply)
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: adminUser } = await supabase
      .from('User')
      .select('role')
      .eq('email', session.user.email)
      .single() as { data: { role: string } | null }

    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { action, discussionId, content, isPinned, isHidden } = body

    if (action === 'reply') {
      // Add comment to discussion
      const { error: replyError } = await (supabase as any)
        .from('Comment')
        .insert({
          discussionId,
          content,
          userEmail: session.user.email,
          userName: session.user.name || 'Admin',
          isAdmin: true,
        })

      if (replyError) {
        console.error('Error adding reply:', replyError)
        return NextResponse.json({ error: 'Failed to add reply' }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: 'Reply added' })
    }

    if (action === 'pin') {
      const { error: updateError } = await (supabase as any)
        .from('Discussion')
        .update({ isPinned, updatedAt: new Date().toISOString() })
        .eq('id', discussionId)

      if (updateError) {
        console.error('Error updating pin status:', updateError)
        return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: isPinned ? 'Pinned' : 'Unpinned' })
    }

    if (action === 'hide') {
      const { error: updateError } = await (supabase as any)
        .from('Discussion')
        .update({ isHidden, updatedAt: new Date().toISOString() })
        .eq('id', discussionId)

      if (updateError) {
        console.error('Error updating visibility:', updateError)
        return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: isHidden ? 'Hidden' : 'Visible' })
    }

    if (action === 'delete') {
      // Delete comments first
      await (supabase as any)
        .from('Comment')
        .delete()
        .eq('discussionId', discussionId)

      // Then delete discussion
      const { error: deleteError } = await (supabase as any)
        .from('Discussion')
        .delete()
        .eq('id', discussionId)

      if (deleteError) {
        console.error('Error deleting discussion:', deleteError)
        return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
      }

      return NextResponse.json({ success: true, message: 'Deleted' })
    }

    if (action === 'vote') {
      const { voteType } = body // 'up' or 'down'
      const field = voteType === 'up' ? 'upvotes' : 'downvotes'
      
      // Get current votes
      const { data: discussion } = await (supabase as any)
        .from('Discussion')
        .select(field)
        .eq('id', discussionId)
        .single()

      if (discussion) {
        const currentVotes = discussion[field] || 0
        await (supabase as any)
          .from('Discussion')
          .update({ [field]: currentVotes + 1 })
          .eq('id', discussionId)
      }

      return NextResponse.json({ success: true, message: 'Voted' })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Error in discussions admin API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
