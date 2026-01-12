import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { DiscussionDetailClient } from './discussion-detail-client'

export default async function DiscussionDetailPage({
  params,
}: {
  params: { discussionId: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/login')
  }

  const userRole = (session.user as any).role
  const userId = (session.user as any).id
  const isAdmin =
    userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

  const discussion = await prisma.discussion.findUnique({
    where: { id: params.discussionId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      lesson: {
        select: {
          id: true,
          title: true,
        },
      },
      comments: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
          votes: true,
          replies: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  role: true,
                },
              },
              votes: true,
            },
          },
        },
        where: {
          parentId: null, // Only top-level comments
        },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!discussion) {
    notFound()
  }

  // Check if hidden and user is not admin
  if ((discussion as any).isHidden && !isAdmin) {
    notFound()
  }

  return (
    <DiscussionDetailClient
      discussion={discussion}
      userRole={userRole}
      userId={userId}
      isAdmin={isAdmin}
    />
  )
}
