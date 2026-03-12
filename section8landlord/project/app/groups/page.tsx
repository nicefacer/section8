import { Suspense } from 'react'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import GroupsClient from './groups-client'

export default async function GroupsPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <GroupsClient />
    </Suspense>
  )
}
