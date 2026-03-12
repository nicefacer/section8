// External API integrations - FREE tier APIs for Deal Engine
// HUD User API, Census Bureau, Nominatim (OpenStreetMap) geocoding

const HUD_API_KEY = process.env.HUD_API_TOKEN || process.env.HUD_API_KEY || ''
const CENSUS_API_KEY = process.env.CENSUS_API_KEY || ''

// ============================================
// HUD User API - Fair Market Rents
// Register FREE at: https://www.huduser.gov/hudapi/public/register
// ============================================

export interface HudFmrData {
  zip: string
  year: number
  county: string
  metro: string
  stateCode: string
  areaName: string
  fmr: {
    efficiency: number  // Studio
    one_bedroom: number
    two_bedroom: number
    three_bedroom: number
    four_bedroom: number
  }
  smallAreaFmr: boolean
}

export async function fetchHudFairMarketRent(zip: string): Promise<HudFmrData | null> {
  if (!HUD_API_KEY) {
    console.warn('HUD_API_KEY not set — skipping FMR lookup')
    return null
  }

  try {
    const res = await fetch(
      `https://www.huduser.gov/hudapi/public/fmr/data/${encodeURIComponent(zip)}?year=2025`,
      {
        headers: {
          'Authorization': `Bearer ${HUD_API_KEY}`,
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      }
    )

    if (!res.ok) {
      console.error(`HUD API error: ${res.status} for ZIP ${zip}`)
      return null
    }

    const json = await res.json()
    const d = json.data

    if (!d) return null

    // HUD returns different shapes for ZIP vs county queries
    const basicData = d.basicdata || d
    const fmrObj = basicData.Efficiency !== undefined ? basicData : d

    return {
      zip,
      year: basicData.year || 2025,
      county: basicData.county_name || basicData.countyname || '',
      metro: basicData.metro_name || basicData.metroarea || '',
      stateCode: basicData.state_alpha || '',
      areaName: basicData.areaname || '',
      fmr: {
        efficiency: Number(fmrObj.Efficiency || fmrObj.fmr_0 || 0),
        one_bedroom: Number(fmrObj.One_Bedroom || fmrObj.fmr_1 || 0),
        two_bedroom: Number(fmrObj.Two_Bedroom || fmrObj.fmr_2 || 0),
        three_bedroom: Number(fmrObj.Three_Bedroom || fmrObj.fmr_3 || 0),
        four_bedroom: Number(fmrObj.Four_Bedroom || fmrObj.fmr_4 || 0),
      },
      smallAreaFmr: basicData.smallarea_status === '1',
    }
  } catch (error) {
    console.error('HUD API fetch error:', error)
    return null
  }
}

// ============================================
// HUD User API - Income Limits
// ============================================

export interface HudIncomeLimits {
  zip: string
  areaName: string
  medianIncome: number
  veryLowIncome: number   // 50% AMI
  extremelyLowIncome: number  // 30% AMI
  lowIncome: number       // 80% AMI
}

export async function fetchHudIncomeLimits(zip: string): Promise<HudIncomeLimits | null> {
  if (!HUD_API_KEY) return null

  try {
    const res = await fetch(
      `https://www.huduser.gov/hudapi/public/il/data/${encodeURIComponent(zip)}?year=2025`,
      {
        headers: {
          'Authorization': `Bearer ${HUD_API_KEY}`,
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      }
    )

    if (!res.ok) return null

    const json = await res.json()
    const d = json.data

    if (!d) return null

    return {
      zip,
      areaName: d.areaname || '',
      medianIncome: Number(d.median_income || d.median2025 || 0),
      veryLowIncome: Number(d.very_low || d.l50_1 || 0),
      extremelyLowIncome: Number(d.extremely_low || d.l30_1 || 0),
      lowIncome: Number(d.low || d.l80_1 || 0),
    }
  } catch (error) {
    console.error('HUD Income Limits error:', error)
    return null
  }
}

// ============================================
// US Census Bureau API - Area Demographics
// Register FREE at: https://api.census.gov/data/key_signup.html
// ============================================

export interface CensusAreaData {
  zip: string
  totalPopulation: number
  medianHouseholdIncome: number
  medianHomeValue: number
  medianGrossRent: number
  povertyRate: number
  ownerOccupiedRate: number
  renterOccupiedRate: number
  vacancyRate: number
  medianAge: number
}

export async function fetchCensusData(zip: string): Promise<CensusAreaData | null> {
  if (!CENSUS_API_KEY) {
    console.warn('CENSUS_API_KEY not set — skipping Census lookup')
    return null
  }

  try {
    // ACS 5-year estimates - most comprehensive data
    // Variables: B01003_001E (pop), B19013_001E (med income), B25077_001E (home value),
    //            B25064_001E (med rent), B17001_002E (poverty count), B25003_001E (total occupied),
    //            B25003_002E (owner), B25004_001E (vacancy), B01002_001E (med age)
    const variables = [
      'B01003_001E', // Total population
      'B19013_001E', // Median household income
      'B25077_001E', // Median home value
      'B25064_001E', // Median gross rent
      'B17001_002E', // Persons below poverty
      'B25003_001E', // Total occupied housing
      'B25003_002E', // Owner-occupied
      'B25002_001E', // Total housing units
      'B25002_003E', // Vacant housing units
      'B01002_001E', // Median age
    ].join(',')

    const url = `https://api.census.gov/data/2022/acs/acs5?get=NAME,${variables}&for=zip%20code%20tabulation%20area:${encodeURIComponent(zip)}&key=${encodeURIComponent(CENSUS_API_KEY)}`

    const res = await fetch(url, { signal: AbortSignal.timeout(15000) })

    if (!res.ok) {
      console.error(`Census API error: ${res.status} for ZIP ${zip}`)
      return null
    }

    const json = await res.json()

    // Census returns [headers, values]
    if (!json || json.length < 2) return null
    const values = json[1]

    const pop = Number(values[1]) || 0
    const medIncome = Number(values[2]) || 0
    const homeValue = Number(values[3]) || 0
    const medRent = Number(values[4]) || 0
    const povertyCount = Number(values[5]) || 0
    const totalOccupied = Number(values[6]) || 0
    const ownerOccupied = Number(values[7]) || 0
    const totalHousing = Number(values[8]) || 0
    const vacantUnits = Number(values[9]) || 0
    const medAge = Number(values[10]) || 0

    const povertyRate = pop > 0 ? (povertyCount / pop) * 100 : 0
    const ownerRate = totalOccupied > 0 ? (ownerOccupied / totalOccupied) * 100 : 0
    const renterRate = totalOccupied > 0 ? ((totalOccupied - ownerOccupied) / totalOccupied) * 100 : 0
    const vacancyRate = totalHousing > 0 ? (vacantUnits / totalHousing) * 100 : 0

    return {
      zip,
      totalPopulation: pop,
      medianHouseholdIncome: medIncome,
      medianHomeValue: homeValue,
      medianGrossRent: medRent,
      povertyRate: Math.round(povertyRate * 10) / 10,
      ownerOccupiedRate: Math.round(ownerRate * 10) / 10,
      renterOccupiedRate: Math.round(renterRate * 10) / 10,
      vacancyRate: Math.round(vacancyRate * 10) / 10,
      medianAge: medAge,
    }
  } catch (error) {
    console.error('Census API fetch error:', error)
    return null
  }
}

// ============================================
// Nominatim (OpenStreetMap) - FREE Geocoding
// No API key required, 1 request/sec rate limit
// ============================================

export interface GeocodingResult {
  latitude: number
  longitude: number
  displayName: string
}

export async function geocodeAddress(
  street: string,
  city: string,
  state: string,
  zip: string
): Promise<GeocodingResult | null> {
  try {
    const query = `${street}, ${city}, ${state} ${zip}, USA`
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&countrycodes=us`

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Section8LandlordMastery/1.0',
      },
      signal: AbortSignal.timeout(10000),
    })

    if (!res.ok) return null

    const results = await res.json()
    if (!results || results.length === 0) return null

    return {
      latitude: Number(results[0].lat),
      longitude: Number(results[0].lon),
      displayName: results[0].display_name || '',
    }
  } catch (error) {
    console.error('Geocoding error:', error)
    return null
  }
}
