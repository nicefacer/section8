import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { AdminClient } from './admin-client-new'

export default async function AdminPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/admin-login')
  }

  const userRole = (session.user as any).role

  if (userRole !== 'INSTRUCTOR' && userRole !== 'TEACHING_ASSISTANT' && userRole !== 'ADMIN') {
    redirect('/dashboard')
  }

  return <AdminClient userRole={userRole} />
}
