import { Suspense } from 'react'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import TicketDetailClient from './ticket-detail-client'

export default async function TicketDetailPage({ params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/student-login')
  }

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TicketDetailClient ticketId={ticketId} />
    </Suspense>
  )
}
