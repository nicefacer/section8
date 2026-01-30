import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id
    const userRole = (session?.user as any)?.role
    const isAdmin =
      userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

    const { searchParams } = new URL(request.url)
    const lessonId = searchParams.get('lessonId')
    const sort = searchParams.get('sort') || 'new' // new, trending, popular

    // Build query with Supabase
    let query = (supabaseAdmin.from('Discussion') as any)
      .select(`
        *,
        user:User!Discussion_userId_fkey(id, name, email, role),
        lesson:Lesson(id, title),
        comments:Comment(
          *,
          user:User!Comment_userId_fkey(id, name, role),
          votes:Vote(*)
        )
      `)

    // Apply filters
    if (lessonId) {
      query = query.eq('lessonId', lessonId)
    }
    if (!isAdmin) {
      query = query.eq('isHidden', false)
    }

    // Apply sorting
    if (sort === 'trending') {
      query = query
        .order('isPinned', { ascending: false })
        .order('upvotes', { ascending: false })
        .order('createdAt', { ascending: false })
    } else if (sort === 'popular') {
      query = query
        .order('isPinned', { ascending: false })
        .order('upvotes', { ascending: false })
        .order('viewCount', { ascending: false })
    } else {
      query = query
        .order('isPinned', { ascending: false })
        .order('createdAt', { ascending: false })
    }

    const { data: discussions, error } = await query

    if (error) throw error

    // Get counts and user-specific data for each discussion
    const discussionsWithCounts = await Promise.all(
      (discussions || []).map(async (discussion: any) => {
        // Get counts
        const [commentsCount, likesCount, votesCount] = await Promise.all([
          (supabaseAdmin.from('Comment') as any).select('id', { count: 'exact', head: true }).eq('discussionId', discussion.id),
          (supabaseAdmin.from('DiscussionLike') as any).select('id', { count: 'exact', head: true }).eq('discussionId', discussion.id),
          (supabaseAdmin.from('DiscussionVote') as any).select('id', { count: 'exact', head: true }).eq('discussionId', discussion.id),
        ])

        // Get user's vote and like if logged in
        let userVotes: any[] = []
        let userLikes: any[] = []
        if (userId) {
          const [voteResult, likeResult] = await Promise.all([
            (supabaseAdmin.from('DiscussionVote') as any).select('value').eq('discussionId', discussion.id).eq('userId', userId),
            (supabaseAdmin.from('DiscussionLike') as any).select('id').eq('discussionId', discussion.id).eq('userId', userId),
          ])
          userVotes = voteResult.data || []
          userLikes = likeResult.data || []
        }

        return {
          ...discussion,
          _count: {
            comments: commentsCount.count || 0,
            likes: likesCount.count || 0,
            votes: votesCount.count || 0,
          },
          votes: userVotes,
          likes: userLikes,
        }
      })
    )

    return NextResponse.json({ discussions: discussionsWithCounts })
  } catch (error) {
    console.error('Error fetching discussions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch discussions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { title, content, lessonId } = body

    const { data: discussion, error } = await (supabaseAdmin.from('Discussion') as any)
      .insert({
        id: generateId(),
        title,
        content,
        lessonId: lessonId || null,
        userId,
      })
      .select(`
        *,
        user:User!Discussion_userId_fkey(id, name, role)
      `)
      .single()

    if (error) throw error

    return NextResponse.json({ discussion })
  } catch (error) {
    console.error('Error creating discussion:', error)
    return NextResponse.json(
      { error: 'Failed to create discussion' },
      { status: 500 }
    )
  }
}
