import { Suspense } from 'react'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import LeaderboardClient from './leaderboard-client'

export default async function LeaderboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LeaderboardClient />
    </Suspense>
  )
}
