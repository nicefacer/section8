import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// Send personal message to a user
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || (session.user as any).role !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { userId, message } = await request.json()

    if (!userId || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Create a support ticket or notification from admin
    // Using support ticket system to store admin messages
    const { error } = await (supabaseAdmin
      .from('SupportTicket') as any)
      .insert({
        id: generateId(),
        userId,
        subject: 'Message from Admin',
        description: message,
        status: 'OPEN',
        priority: 1
      })

    if (error) throw error

    return NextResponse.json({ success: true, message: 'Message sent successfully' })
  } catch (error) {
    console.error('Failed to send message:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
