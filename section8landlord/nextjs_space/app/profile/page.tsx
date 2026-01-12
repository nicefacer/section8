import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { ProfileClient } from './profile-client'
import { prisma } from '@/lib/db'

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/login')
  }

  const userId = (session.user as any).id

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      certificates: true,
      _count: {
        select: {
          progress: true,
          quizAttempts: true,
        },
      },
    },
  })

  if (!user) {
    redirect('/dashboard')
  }

  return <ProfileClient user={user} />
}
