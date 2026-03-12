import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import AdminDealEngineClient from './admin-deal-engine-client'

export const metadata = {
  title: 'Deal Engine Management - Admin',
  description: 'Manage property listings and monitor Deal Engine analytics',
}

export default async function AdminDealEnginePage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/admin-login')
  }

  const role = (session.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
    redirect('/dashboard')
  }

  return <AdminDealEngineClient />
}
