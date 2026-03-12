import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// GET /api/deal-engine/alerts - Get user's search alerts
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    const { data: alerts, error } = await (supabaseAdmin.from('DealEngineSearchAlert') as any)
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: false })

    if (error) {
      console.error('Error fetching alerts:', error)
      return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 })
    }

    return NextResponse.json({ alerts: alerts || [] })
  } catch (error) {
    console.error('Alert fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/deal-engine/alerts - Create a search alert
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { name, criteria, frequency } = body

    if (!criteria || !frequency) {
      return NextResponse.json({ error: 'Criteria and frequency required' }, { status: 400 })
    }

    if (!['daily', 'weekly', 'realtime'].includes(frequency)) {
      return NextResponse.json({ error: 'Frequency must be daily, weekly, or realtime' }, { status: 400 })
    }

    // Limit alerts per user
    const { count } = await (supabaseAdmin.from('DealEngineSearchAlert') as any)
      .select('id', { count: 'exact', head: true })
      .eq('userId', userId)

    if ((count || 0) >= 10) {
      return NextResponse.json({ error: 'Maximum 10 alerts per user' }, { status: 400 })
    }

    const { data: alert, error } = await (supabaseAdmin.from('DealEngineSearchAlert') as any)
      .insert({
        id: generateId(),
        userId,
        name: name || 'Search Alert',
        criteria,
        frequency,
        isActive: true,
        createdAt: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating alert:', error)
      return NextResponse.json({ error: 'Failed to create alert' }, { status: 500 })
    }

    return NextResponse.json({ alert })
  } catch (error) {
    console.error('Alert create error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/deal-engine/alerts - Update an alert (toggle active, update frequency)
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { id, isActive, frequency, name } = body

    if (!id) {
      return NextResponse.json({ error: 'Alert ID required' }, { status: 400 })
    }

    const updates: Record<string, any> = {}
    if (typeof isActive === 'boolean') updates.isActive = isActive
    if (frequency) updates.frequency = frequency
    if (name !== undefined) updates.name = name

    const { data: alert, error } = await (supabaseAdmin.from('DealEngineSearchAlert') as any)
      .update(updates)
      .eq('id', id)
      .eq('userId', userId)
      .select()
      .single()

    if (error) {
      console.error('Error updating alert:', error)
      return NextResponse.json({ error: 'Failed to update alert' }, { status: 500 })
    }

    return NextResponse.json({ alert })
  } catch (error) {
    console.error('Alert update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/deal-engine/alerts?id=xxx - Delete an alert
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Alert ID required' }, { status: 400 })
    }

    const { error } = await (supabaseAdmin.from('DealEngineSearchAlert') as any)
      .delete()
      .eq('id', id)
      .eq('userId', userId)

    if (error) {
      console.error('Error deleting alert:', error)
      return NextResponse.json({ error: 'Failed to delete alert' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Alert delete error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
