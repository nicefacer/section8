import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { calculateProfitability, getDefaultCalculatorInputs } from '@/lib/deal-engine-calculations'

export const dynamic = 'force-dynamic'

// GET /api/admin/deal-engine - Get all properties + analytics
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const role = (session.user as any).role
    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 200)
    const offset = (page - 1) * limit

    // Fetch properties
    const { data: properties, error, count } = await (supabaseAdmin.from('DealEngineProperty') as any)
      .select('*', { count: 'exact' })
      .order('createdAt', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error

    // Get analytics
    const { count: totalProperties } = await (supabaseAdmin.from('DealEngineProperty') as any)
      .select('*', { count: 'exact', head: true })

    const { count: activeProperties } = await (supabaseAdmin.from('DealEngineProperty') as any)
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')

    const { count: totalSavedDeals } = await (supabaseAdmin.from('DealEngineSavedDeal') as any)
      .select('*', { count: 'exact', head: true })

    const { count: totalSearches } = await (supabaseAdmin.from('DealEngineSearchLog') as any)
      .select('*', { count: 'exact', head: true })

    // Recent searches
    const { data: recentSearches } = await (supabaseAdmin.from('DealEngineSearchLog') as any)
      .select('*, user:User(name, email)')
      .order('createdAt', { ascending: false })
      .limit(10)

    // Most saved properties
    const { data: savedDeals } = await (supabaseAdmin.from('DealEngineSavedDeal') as any)
      .select('propertyId')

    const savedCounts: Record<string, number> = {}
    for (const deal of (savedDeals || [])) {
      savedCounts[deal.propertyId] = (savedCounts[deal.propertyId] || 0) + 1
    }

    return NextResponse.json({
      properties: properties || [],
      total: count || 0,
      page,
      pages: Math.ceil((count || 0) / limit),
      analytics: {
        totalProperties: totalProperties || 0,
        activeProperties: activeProperties || 0,
        totalSavedDeals: totalSavedDeals || 0,
        totalSearches: totalSearches || 0,
        savedCounts,
      },
      recentSearches: recentSearches || [],
    })
  } catch (error) {
    console.error('Admin deal engine error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/admin/deal-engine - Add a new property listing
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const role = (session.user as any).role
    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      address, listPrice, estimatedValue, beds, baths, sqft, lotSize,
      yearBuilt, propertyType, condition, section8Status, fairMarketRent,
      hudPaymentStandard, daysOnMarket, listingDate, status,
      listingAgent, sellerType, imageUrl, images, sourceUrl, dataSources,
    } = body

    if (!address || !listPrice) {
      return NextResponse.json({ error: 'Address and list price are required' }, { status: 400 })
    }

    // Auto-calculate metrics using defaults
    const defaultInputs = getDefaultCalculatorInputs(listPrice, beds, hudPaymentStandard)
    const calculatedMetrics = calculateProfitability(listPrice, defaultInputs)

    const pricePerSqft = sqft && sqft > 0 ? Math.round(listPrice / sqft) : null

    const { data: property, error } = await (supabaseAdmin.from('DealEngineProperty') as any)
      .insert({
        id: generateId(),
        address,
        listPrice,
        estimatedValue: estimatedValue || null,
        pricePerSqft,
        beds: beds || null,
        baths: baths || null,
        sqft: sqft || null,
        lotSize: lotSize || null,
        yearBuilt: yearBuilt || null,
        propertyType: propertyType || 'single_family',
        condition: condition || 'unknown',
        section8Status: section8Status || 'unknown',
        fairMarketRent: fairMarketRent || null,
        hudPaymentStandard: hudPaymentStandard || null,
        daysOnMarket: daysOnMarket || 0,
        listingDate: listingDate || new Date().toISOString().split('T')[0],
        status: status || 'active',
        listingAgent: listingAgent || null,
        sellerType: sellerType || null,
        imageUrl: imageUrl || null,
        images: images || [],
        sourceUrl: sourceUrl || null,
        dataSources: dataSources || ['manual'],
        calculatedMetrics,
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error

    // Add initial price history entry
    await (supabaseAdmin.from('DealEnginePriceHistory') as any)
      .insert({
        id: generateId(),
        propertyId: property.id,
        eventType: 'listed',
        price: listPrice,
        eventDate: listingDate || new Date().toISOString().split('T')[0],
        source: 'admin',
        createdAt: new Date().toISOString(),
      })

    return NextResponse.json({ property })
  } catch (error) {
    console.error('Error creating property:', error)
    return NextResponse.json({ error: 'Failed to create property' }, { status: 500 })
  }
}

// PUT /api/admin/deal-engine - Update an existing property
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const role = (session.user as any).role
    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { id, ...updateData } = body

    if (!id) {
      return NextResponse.json({ error: 'Property ID is required' }, { status: 400 })
    }

    // Recalculate metrics if price changed
    if (updateData.listPrice) {
      const defaultInputs = getDefaultCalculatorInputs(
        updateData.listPrice,
        updateData.beds,
        updateData.hudPaymentStandard
      )
      updateData.calculatedMetrics = calculateProfitability(updateData.listPrice, defaultInputs)

      if (updateData.sqft && updateData.sqft > 0) {
        updateData.pricePerSqft = Math.round(updateData.listPrice / updateData.sqft)
      }
    }

    updateData.lastUpdated = new Date().toISOString()

    const { data: property, error } = await (supabaseAdmin.from('DealEngineProperty') as any)
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ property })
  } catch (error) {
    console.error('Error updating property:', error)
    return NextResponse.json({ error: 'Failed to update property' }, { status: 500 })
  }
}

// DELETE /api/admin/deal-engine - Delete a property
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const role = (session.user as any).role
    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Property ID is required' }, { status: 400 })
    }

    const { error } = await (supabaseAdmin.from('DealEngineProperty') as any)
      .delete()
      .eq('id', id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting property:', error)
    return NextResponse.json({ error: 'Failed to delete property' }, { status: 500 })
  }
}
