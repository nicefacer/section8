import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { ProfileClient } from './profile-client'
import { supabaseAdmin } from '@/lib/supabase-db'

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  const userId = (session.user as any).id

  const { data: user } = await (supabaseAdmin.from('User') as any)
    .select('*, certificates:Certificate(*)')
    .eq('id', userId)
    .single()

  if (!user) {
    redirect('/dashboard')
  }

  // Get counts for progress and quiz attempts
  const { count: progressCount } = await (supabaseAdmin.from('Progress') as any)
    .select('id', { count: 'exact', head: true })
    .eq('userId', userId)

  const { count: quizAttemptsCount } = await (supabaseAdmin.from('QuizAttempt') as any)
    .select('id', { count: 'exact', head: true })
    .eq('userId', userId)

  const userWithCounts = {
    ...user,
    _count: {
      progress: progressCount || 0,
      quizAttempts: quizAttemptsCount || 0,
    },
  }

  return <ProfileClient user={userWithCounts} />
}
