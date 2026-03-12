import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import DealEngineClient from './deal-engine-client'

export const metadata = {
  title: 'Deal Engine - Find Section 8 Properties',
  description: 'Search and analyze Section 8 eligible properties for sale across the US',
}

export default async function DealEnginePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  return <DealEngineClient />
}
