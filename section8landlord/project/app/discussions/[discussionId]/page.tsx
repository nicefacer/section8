import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase-db'
import { DiscussionDetailClient } from './discussion-detail-client'

export default async function DiscussionDetailPage({
  params,
}: {
  params: Promise<{ discussionId: string }>
}) {
  const { discussionId } = await params
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  const userRole = (session.user as any).role
  const userId = (session.user as any).id
  const isAdmin =
    userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

  const { data: discussion } = await (supabaseAdmin.from('Discussion') as any)
    .select(`
      *,
      user:User!Discussion_userId_fkey(id, name, email, role),
      lesson:Lesson(id, title)
    `)
    .eq('id', discussionId)
    .single()

  if (!discussion) {
    notFound()
  }

  // Check if hidden and user is not admin
  if ((discussion as any).isHidden && !isAdmin) {
    notFound()
  }

  // Fetch top-level comments with user, votes, and replies
  const { data: comments } = await (supabaseAdmin.from('Comment') as any)
    .select(`
      *,
      user:User!Comment_userId_fkey(id, name, role),
      votes:CommentVote(*)
    `)
    .eq('discussionId', discussionId)
    .is('parentId', null)
    .order('createdAt', { ascending: true })

  // Fetch replies for each comment
  const commentsWithReplies = await Promise.all(
    (comments || []).map(async (comment: any) => {
      const { data: replies } = await (supabaseAdmin.from('Comment') as any)
        .select(`
          *,
          user:User!Comment_userId_fkey(id, name, role),
          votes:CommentVote(*)
        `)
        .eq('parentId', comment.id)
        .order('createdAt', { ascending: true })

      return {
        ...comment,
        replies: replies || [],
      }
    })
  )

  const discussionWithComments = {
    ...discussion,
    comments: commentsWithReplies,
  }

  return (
    <DiscussionDetailClient
      discussion={discussionWithComments}
      userRole={userRole}
      userId={userId}
      isAdmin={isAdmin}
    />
  )
}
