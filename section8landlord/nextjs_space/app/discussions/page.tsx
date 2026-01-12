import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { DiscussionsClientEnhanced } from './discussions-client-enhanced'
import { prisma } from '@/lib/db'

export default async function DiscussionsPage({
  searchParams,
}: {
  searchParams: { lesson?: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/login')
  }

  const lessonId = searchParams.lesson
  const userId = (session.user as any).id
  const userRole = (session.user as any).role
  const isAdmin =
    userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

  const discussions = await prisma.discussion.findMany({
    where: {
      ...(lessonId ? { lessonId } : {}),
      ...(isAdmin ? {} : { isHidden: false }),
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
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
        },
      },
      _count: {
        select: {
          comments: true,
          likes: true,
        },
      },
      votes: {
        where: { userId },
        select: { value: true },
      },
      likes: {
        where: { userId },
        select: { id: true },
      },
    },
    orderBy: [
      { isPinned: 'desc' },
      { createdAt: 'desc' },
    ],
  })

  return <DiscussionsClientEnhanced discussions={discussions} lessonId={lessonId} userRole={userRole} />
}
