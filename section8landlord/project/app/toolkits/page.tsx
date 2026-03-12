import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { ToolkitsClient } from './toolkits-client'

export default async function ToolkitsPage() {
  const session = await getServerSession(authOptions)

  if (!session || !session.user) {
    redirect('/auth/student-login')
  }

  return <ToolkitsClient />
}
