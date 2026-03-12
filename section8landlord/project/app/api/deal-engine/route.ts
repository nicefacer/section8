import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

// GET /api/deal-engine - Search properties
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
    const offset = (page - 1) * limit

    // Build query
    let query = (supabaseAdmin.from('DealEngineProperty') as any)
      .select('*', { count: 'exact' })
      .eq('status', 'active')

    // Apply filters
    const state = searchParams.get('state')
    if (state) {
      query = query.eq('address->>state', state)
    }

    const city = searchParams.get('city')
    if (city) {
      query = query.ilike('address->>city', `%${city}%`)
    }

    const zip = searchParams.get('zip')
    if (zip) {
      query = query.eq('address->>zip', zip)
    }

    const priceMin = searchParams.get('priceMin')
    if (priceMin) {
      query = query.gte('listPrice', parseInt(priceMin))
    }

    const priceMax = searchParams.get('priceMax')
    if (priceMax) {
      query = query.lte('listPrice', parseInt(priceMax))
    }

    const bedsMin = searchParams.get('bedsMin')
    if (bedsMin) {
      query = query.gte('beds', parseInt(bedsMin))
    }

    const bedsMax = searchParams.get('bedsMax')
    if (bedsMax) {
      query = query.lte('beds', parseInt(bedsMax))
    }

    const bathsMin = searchParams.get('bathsMin')
    if (bathsMin) {
      query = query.gte('baths', parseFloat(bathsMin))
    }

    const propertyType = searchParams.get('propertyType')
    if (propertyType) {
      query = query.in('propertyType', propertyType.split(','))
    }

    const section8Status = searchParams.get('section8Status')
    if (section8Status) {
      query = query.in('section8Status', section8Status.split(','))
    }

    const daysOnMarketMax = searchParams.get('daysOnMarketMax')
    if (daysOnMarketMax) {
      query = query.lte('daysOnMarket', parseInt(daysOnMarketMax))
    }

    // Sort
    const sortBy = searchParams.get('sortBy') || 'date_listed'
    switch (sortBy) {
      case 'price_asc':
        query = query.order('listPrice', { ascending: true })
        break
      case 'price_desc':
        query = query.order('listPrice', { ascending: false })
        break
      case 'days_on_market':
        query = query.order('daysOnMarket', { ascending: true })
        break
      default:
        query = query.order('createdAt', { ascending: false })
    }

    // Pagination
    query = query.range(offset, offset + limit - 1)

    const { data: properties, error, count } = await query

    if (error) {
      console.error('Deal engine search error:', error)
      return NextResponse.json({ error: 'Failed to search properties' }, { status: 500 })
    }

    // Log search for analytics (non-blocking)
    const userId = (session.user as any).id
    ;(supabaseAdmin.from('DealEngineSearchLog') as any).insert({
      id: generateId(),
      userId,
      searchCriteria: Object.fromEntries(searchParams.entries()),
      resultsCount: count || 0,
      createdAt: new Date().toISOString(),
    }).then(() => {}).catch(() => {})

    const total = count || 0
    return NextResponse.json({
      total,
      page,
      pages: Math.ceil(total / limit),
      properties: properties || [],
    })
  } catch (error) {
    console.error('Deal engine error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
