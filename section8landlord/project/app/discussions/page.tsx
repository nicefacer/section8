import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { DiscussionsClientEnhanced } from './discussions-client-enhanced'
import { supabaseAdmin } from '@/lib/supabase-db'

export default async function DiscussionsPage({
  searchParams,
}: {
  searchParams: Promise<{ lesson?: string }>
}) {
  const { lesson: lessonParam } = await searchParams
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  const lessonId = lessonParam
  const userId = (session.user as any).id
  const userRole = (session.user as any).role
  const isAdmin =
    userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

  // Build query for discussions
  let query = (supabaseAdmin.from('Discussion') as any)
    .select(`
      *,
      user:User!Discussion_userId_fkey(id, name, role),
      lesson:Lesson(id, title),
      comments:Comment(*, user:User!Comment_userId_fkey(id, name, role), votes:CommentVote(*))
    `)

  if (lessonId) {
    query = query.eq('lessonId', lessonId)
  }

  if (!isAdmin) {
    query = query.eq('isHidden', false)
  }

  const { data: discussions } = await query
    .order('isPinned', { ascending: false })
    .order('createdAt', { ascending: false })

  // Fetch counts, votes, and likes for each discussion
  const discussionsWithCounts = await Promise.all(
    (discussions || []).map(async (discussion: any) => {
      const { count: commentsCount } = await (supabaseAdmin.from('Comment') as any)
        .select('id', { count: 'exact', head: true })
        .eq('discussionId', discussion.id)

      const { count: likesCount } = await (supabaseAdmin.from('DiscussionLike') as any)
        .select('id', { count: 'exact', head: true })
        .eq('discussionId', discussion.id)

      const { data: votes } = await (supabaseAdmin.from('DiscussionVote') as any)
        .select('value')
        .eq('discussionId', discussion.id)
        .eq('userId', userId)

      const { data: likes } = await (supabaseAdmin.from('DiscussionLike') as any)
        .select('id')
        .eq('discussionId', discussion.id)
        .eq('userId', userId)

      return {
        ...discussion,
        _count: {
          comments: commentsCount || 0,
          likes: likesCount || 0,
        },
        votes: votes || [],
        likes: likes || [],
      }
    })
  )

  return <DiscussionsClientEnhanced discussions={discussionsWithCounts} lessonId={lessonId} userRole={userRole} />
}
