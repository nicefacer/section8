import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// GET /api/deal-engine/[propertyId] - Get property details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ propertyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { propertyId } = await params

    // Fetch the property
    const { data: property, error } = await (supabaseAdmin.from('DealEngineProperty') as any)
      .select('*')
      .eq('id', propertyId)
      .single()

    if (error || !property) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 })
    }

    // Fetch price history
    const { data: priceHistory } = await (supabaseAdmin.from('DealEnginePriceHistory') as any)
      .select('*')
      .eq('propertyId', propertyId)
      .order('eventDate', { ascending: false })

    // Check if user has saved this deal
    const userId = (session.user as any).id
    const { data: savedDeal } = await (supabaseAdmin.from('DealEngineSavedDeal') as any)
      .select('*')
      .eq('userId', userId)
      .eq('propertyId', propertyId)
      .single()

    return NextResponse.json({
      property: {
        ...property,
        priceHistory: priceHistory || [],
      },
      savedDeal: savedDeal || null,
    })
  } catch (error) {
    console.error('Error fetching property:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
