import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { geocodeAddress } from '@/lib/external-apis'

export const dynamic = 'force-dynamic'

// GET /api/deal-engine/geocode?street=...&city=...&state=...&zip=...
// Returns lat/lng from OpenStreetMap Nominatim (free, no key)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const street = searchParams.get('street') || ''
    const city = searchParams.get('city') || ''
    const state = searchParams.get('state') || ''
    const zip = searchParams.get('zip') || ''

    if (!city && !zip) {
      return NextResponse.json({ error: 'City or ZIP required' }, { status: 400 })
    }

    const result = await geocodeAddress(street, city, state, zip)

    if (!result) {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Geocode error:', error)
    return NextResponse.json({ error: 'Geocoding failed' }, { status: 500 })
  }
}
