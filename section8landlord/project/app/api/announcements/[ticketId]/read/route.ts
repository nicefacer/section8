import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// Mark an announcement as read for the current student
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ ticketId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { ticketId } = await params

    // Update the ticket status to RESOLVED (marks as read)
    const { error } = await (supabaseAdmin
      .from('SupportTicket') as any)
      .update({ status: 'RESOLVED', updatedAt: new Date().toISOString() })
      .eq('id', ticketId)
      .eq('userId', userId)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to mark announcement as read:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
