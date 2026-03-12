import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { fetchHudFairMarketRent, fetchHudIncomeLimits, fetchCensusData } from '@/lib/external-apis'

export const dynamic = 'force-dynamic'

// GET /api/deal-engine/market-data?zip=30301
// Returns HUD FMR + Income Limits + Census demographics for a ZIP code
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const zip = searchParams.get('zip')

    if (!zip || !/^\d{5}$/.test(zip)) {
      return NextResponse.json({ error: 'Valid 5-digit ZIP code required' }, { status: 400 })
    }

    // Fetch all data in parallel
    const [fmrData, incomeLimits, censusData] = await Promise.all([
      fetchHudFairMarketRent(zip),
      fetchHudIncomeLimits(zip),
      fetchCensusData(zip),
    ])

    const hasData = fmrData || incomeLimits || censusData

    return NextResponse.json({
      zip,
      hasData: !!hasData,
      fmr: fmrData,
      incomeLimits,
      census: censusData,
      sources: {
        fmr: fmrData ? 'HUD User API (huduser.gov)' : null,
        incomeLimits: incomeLimits ? 'HUD User API (huduser.gov)' : null,
        census: censusData ? 'US Census Bureau ACS 5-Year' : null,
      },
      missingKeys: {
        hud: !(process.env.HUD_API_TOKEN || process.env.HUD_API_KEY),
        census: !process.env.CENSUS_API_KEY,
      },
    })
  } catch (error) {
    console.error('Market data error:', error)
    return NextResponse.json({ error: 'Failed to fetch market data' }, { status: 500 })
  }
}
