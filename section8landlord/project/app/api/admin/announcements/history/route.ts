import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// Get announcement history - grouped by unique title+content+createdAt (distinct announcements)
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || ((session.user as any).role !== 'INSTRUCTOR' && (session.user as any).role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all announcement tickets (subject starts with 📢), grouped by distinct announcements
    // Since each announcement creates N tickets (one per student), we group by subject+createdAt
    const { data: tickets, error } = await (supabaseAdmin
      .from('SupportTicket') as any)
      .select('id, subject, description, createdAt, status')
      .like('subject', '📢%')
      .order('createdAt', { ascending: false })

    if (error) throw error

    // Group tickets by announcement (same subject + description)
    const announcementMap = new Map<string, {
      id: string
      subject: string
      description: string
      createdAt: string
      recipientCount: number
      readCount: number
    }>()

    for (const ticket of (tickets || []) as any[]) {
      const key = `${ticket.subject}::${ticket.description}`
      const existing = announcementMap.get(key)
      if (existing) {
        existing.recipientCount++
        if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') {
          existing.readCount++
        }
      } else {
        announcementMap.set(key, {
          id: ticket.id,
          subject: ticket.subject,
          description: ticket.description,
          createdAt: ticket.createdAt,
          recipientCount: 1,
          readCount: (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') ? 1 : 0,
        })
      }
    }

    const announcements = Array.from(announcementMap.values())

    return NextResponse.json({ announcements })
  } catch (error) {
    console.error('Failed to fetch announcement history:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
