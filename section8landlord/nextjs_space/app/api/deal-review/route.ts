import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const data = await request.json()

    // In a production app, you'd save this to a DealReview table
    // For now, we'll use the support ticket system
    const { data: ticket, error: createError } = await (supabaseAdmin.from('SupportTicket') as any)
      .insert({
        id: generateId(),
        userId,
        category: 'OTHER',
        subject: `Deal Review Request: ${data.propertyAddress}, ${data.city}, ${data.state}`,
        description: JSON.stringify({
          type: 'DEAL_REVIEW',
          ...data
        }),
        priority: 2,
        status: 'OPEN',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .select()
      .single()

    if (createError) {
      throw createError
    }

    return NextResponse.json({ 
      success: true, 
      ticketId: ticket.id,
      message: 'Deal review request submitted' 
    })
  } catch (error) {
    console.error('Error submitting deal review:', error)
    return NextResponse.json(
      { error: 'Failed to submit deal review request' },
      { status: 500 }
    )
  }
}
