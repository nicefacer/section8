import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { calculateProfitability, getDefaultCalculatorInputs } from '@/lib/deal-engine-calculations'
import type { DealEngineProperty } from '@/lib/deal-engine-types'
import { fetchHudFairMarketRent } from '@/lib/external-apis'

export const dynamic = 'force-dynamic'

// Verified Redfin city region_ids (confirmed via direct API testing)
// region_type=6 (city-level search), CSV endpoint returns 30 listings
const REDFIN_CITY_IDS: Record<string, number> = {
  'atlanta,ga': 30756,
  'dallas,tx': 30794,
  'los angeles,ca': 11203,
}

// Representative city-center ZIP codes for HUD FMR lookup
const CITY_ZIPS: Record<string, string> = {
  'atlanta,ga': '30303',   'dallas,tx': '75201',    'los angeles,ca': '90001',
  'chicago,il': '60601',   'houston,tx': '77002',   'philadelphia,pa': '19103',
  'baltimore,md': '21201', 'memphis,tn': '38103',   'detroit,mi': '48226',
  'cleveland,oh': '44114', 'cincinnati,oh': '45202','indianapolis,in': '46204',
  'columbus,oh': '43215',  'charlotte,nc': '28202', 'jacksonville,fl': '32202',
  'tampa,fl': '33602',     'nashville,tn': '37219', 'kansas city,mo': '64105',
  'miami,fl': '33101',     'st. louis,mo': '63101', 'st louis,mo': '63101',
  'denver,co': '80202',    'phoenix,az': '85001',   'san antonio,tx': '78201',
  'san jose,ca': '95101',  'seattle,wa': '98101',   'portland,or': '97201',
  'boston,ma': '02101',    'washington,dc': '20001','new york,ny': '10001',
  'minneapolis,mn': '55402','fort worth,tx': '76102','louisville,ky': '40202',
  'richmond,va': '23219',  'raleigh,nc': '27601',   'birmingham,al': '35203',
  'new orleans,la': '70112','orlando,fl': '32801',  'sacramento,ca': '95814',
  'las vegas,nv': '89101', 'albuquerque,nm': '87101','tucson,az': '85701',
}

const RF_HDRS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Referer': 'https://www.redfin.com/',
}

function buildSearchUrls(city: string, state: string, priceMax?: string, bedsMin?: string) {
  const c = city.trim()
  const s = state.trim().toUpperCase()
  const cHyphen = c.replace(/\s+/g, '-')
  const cDash = c.replace(/\s+/g, '-').toLowerCase()
  const sLower = s.toLowerCase()

  const zillowPricePart = priceMax ? '_price-0-' + priceMax : ''
  const zillowBedsPart = bedsMin && bedsMin !== 'any' ? bedsMin + '-_beds' : ''
  const zillowFilters = [zillowBedsPart, zillowPricePart].filter(Boolean).join('/')
  const zillow = 'https://www.zillow.com/' + cDash + '-' + sLower + '/' + (zillowFilters ? zillowFilters + '/' : '')
  const redfin = 'https://www.redfin.com/' + s + '/' + cHyphen + '/homes-for-sale'
  const realtor = 'https://www.realtor.com/realestateandhomes-search/' + c.replace(/\s+/g, '_') + '_' + s
  return { zillow, redfin, realtor }
}



async function fetchRedfinListings(
  regionId: number,
  filters: { priceMin?: string; priceMax?: string; bedsMin?: string },
  defaultState: string
): Promise<DealEngineProperty[]> {
  const p = new URLSearchParams({ al:'1', region_id: String(regionId), region_type:'6',
    status:'9', uipt:'1,2,3,4', num_homes:'50', v:'8', sf:'1,2,3,5,6,7' })
  if (filters.priceMin) p.set('min_price', filters.priceMin)
  if (filters.priceMax) p.set('max_price', filters.priceMax)
  if (filters.bedsMin && filters.bedsMin !== 'any') p.set('min_beds', filters.bedsMin)

  const res = await fetch('https://www.redfin.com/stingray/api/gis?' + p.toString(),
    { headers: RF_HDRS, signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error('Redfin ' + res.status)
  const raw = await res.text()
  const idx = raw.indexOf('&&')
  const json = JSON.parse(idx >= 0 ? raw.slice(idx + 2) : raw)
  return parseRedfinGisJson(json, regionId, defaultState)
}

function parseRedfinGisJson(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  json: any,
  regionId: number,
  defaultState: string
): DealEngineProperty[] {
  const homes = json?.payload?.homes
  if (!Array.isArray(homes)) return []

  const results: DealEngineProperty[] = []
  for (let i = 0; i < homes.length; i++) {
    const h = homes[i]
    const price: number = h?.price?.value || 0
    if (price < 10000) continue

    const sqft: number | undefined = h?.sqFt?.value || undefined
    const beds: number | undefined = h?.beds || undefined
    const baths: number | undefined = h?.baths || undefined
    const street: string = h?.streetLine?.value || ''
    const city: string = h?.city || ''
    const state: string = h?.state || defaultState
    const zip: string = h?.zip || ''
    const lat: number | undefined = h?.latLong?.value?.latitude || undefined
    const lon: number | undefined = h?.latLong?.value?.longitude || undefined
    const rawUrl: string = h?.url || ''
    const sourceUrl: string | undefined = rawUrl
      ? (rawUrl.startsWith('http') ? rawUrl : 'https://www.redfin.com' + rawUrl)
      : undefined
    const dom: number | undefined = h?.dom?.value || undefined
    const yearBuilt: number | undefined = h?.yearBuilt?.value || undefined
    const mlsIdStr: string = h?.mlsId?.value || ''

    const hudEstimate = beds ? Math.round(price * 0.0085) : undefined
    const defaultInputs = getDefaultCalculatorInputs(price, beds, hudEstimate)
    const metrics = calculateProfitability(price, defaultInputs)

    results.push({
      id: 'rf_' + regionId + '_' + (mlsIdStr || String(i)),
      address: { street, city, state, zip, latitude: lat, longitude: lon },
      listPrice: price,
      pricePerSqft: sqft && price ? Math.round(price / sqft) : undefined,
      beds, baths, sqft, yearBuilt,
      propertyType: 'single_family',
      condition: 'unknown',
      section8Status: 'eligible',
      daysOnMarket: dom,
      status: 'active',
      sourceUrl,
      dataSources: ['Redfin'],
      calculatedMetrics: metrics,
      lastUpdated: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    })
  }
  return results
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const city = searchParams.get('city')?.trim() || ''
    const state = searchParams.get('state')?.trim() || ''
    const priceMin = searchParams.get('priceMin') || ''
    const priceMax = searchParams.get('priceMax') || ''
    const bedsMin = searchParams.get('bedsMin') || ''

    if (!city && !state) return NextResponse.json({ error: 'Provide city or state.' }, { status: 400 })

    const cityKey = city.toLowerCase().replace(/\s+/g,' ') + ',' + state.toLowerCase()
    const regionId = REDFIN_CITY_IDS[cityKey]
    const zip = CITY_ZIPS[cityKey]
    const searchUrls = buildSearchUrls(city, state, priceMax, bedsMin)

    const [properties, fmr] = await Promise.all([
      regionId
        ? fetchRedfinListings(regionId, { priceMin, priceMax, bedsMin }, state).catch(e => {
            console.error('Redfin error:', e); return [] as DealEngineProperty[]
          })
        : Promise.resolve([] as DealEngineProperty[]),
      zip ? fetchHudFairMarketRent(zip).catch(() => null) : Promise.resolve(null),
    ])

    return NextResponse.json({
      total: properties.length, properties, fmr, searchUrls,
      source: regionId ? 'Redfin' : 'external',
      hasLiveListings: properties.length > 0,
      citySupported: !!regionId,
      message: !regionId
        ? 'Live property search is available for Atlanta GA, Dallas TX, and Los Angeles CA. For ' + city + ', ' + state + ' use the search links below.'
        : null,
    })
  } catch (error) {
    console.error('search-listings error:', error)
    return NextResponse.json({ error: 'Search failed', properties: [], total: 0 }, { status: 500 })
  }
}
