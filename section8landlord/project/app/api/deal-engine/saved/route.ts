import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// GET /api/deal-engine/saved - Get user's saved deals
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')

    let query = (supabaseAdmin.from('DealEngineSavedDeal') as any)
      .select('*, property:DealEngineProperty(*)')
      .eq('userId', userId)
      .order('createdAt', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    const { data: savedDeals, error } = await query

    if (error) {
      console.error('Error fetching saved deals:', error)
      return NextResponse.json({ error: 'Failed to fetch saved deals' }, { status: 500 })
    }

    return NextResponse.json({ savedDeals: savedDeals || [] })
  } catch (error) {
    console.error('Error fetching saved deals:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/deal-engine/saved - Save a deal
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { propertyId, calculatorInputs, calculatedMetrics, notes, status } = body

    if (!propertyId) {
      return NextResponse.json({ error: 'Property ID is required' }, { status: 400 })
    }

    // Check if already saved
    const { data: existing } = await (supabaseAdmin.from('DealEngineSavedDeal') as any)
      .select('id')
      .eq('userId', userId)
      .eq('propertyId', propertyId)
      .single()

    if (existing) {
      // Update existing
      const { data: updated, error } = await (supabaseAdmin.from('DealEngineSavedDeal') as any)
        .update({
          calculatorInputs: calculatorInputs || undefined,
          calculatedMetrics: calculatedMetrics || undefined,
          notes: notes || undefined,
          status: status || undefined,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select('*, property:DealEngineProperty(*)')
        .single()

      if (error) throw error
      return NextResponse.json({ savedDeal: updated })
    }

    // Create new
    const { data: savedDeal, error } = await (supabaseAdmin.from('DealEngineSavedDeal') as any)
      .insert({
        id: generateId(),
        userId,
        propertyId,
        calculatorInputs: calculatorInputs || null,
        calculatedMetrics: calculatedMetrics || null,
        notes: notes || null,
        status: status || 'watching',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .select('*, property:DealEngineProperty(*)')
      .single()

    if (error) throw error
    return NextResponse.json({ savedDeal })
  } catch (error) {
    console.error('Error saving deal:', error)
    return NextResponse.json({ error: 'Failed to save deal' }, { status: 500 })
  }
}

// DELETE /api/deal-engine/saved - Remove a saved deal
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { searchParams } = new URL(request.url)
    const dealId = searchParams.get('id')

    if (!dealId) {
      return NextResponse.json({ error: 'Deal ID is required' }, { status: 400 })
    }

    const { error } = await (supabaseAdmin.from('DealEngineSavedDeal') as any)
      .delete()
      .eq('id', dealId)
      .eq('userId', userId) // Ensure user owns this deal

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting saved deal:', error)
    return NextResponse.json({ error: 'Failed to delete saved deal' }, { status: 500 })
  }
}
