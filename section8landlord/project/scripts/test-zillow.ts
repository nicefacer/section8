import * as dotenv from 'dotenv'
import * as path from 'path'

dotenv.config({ path: path.resolve(process.cwd(), '.env') })

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Referer': 'https://www.redfin.com/',
}

function stripRedfinPrefix(raw: string) {
  const idx = raw.indexOf('&&')
  return idx >= 0 ? raw.slice(idx + 2) : raw
}

;(async () => {
  // Test Chicago 29470 via GIS JSON
  console.log('=== Chicago 29470 via GIS JSON ===')
  try {
    const r = await fetch(
      'https://www.redfin.com/stingray/api/gis?al=1&region_id=29470&region_type=6&status=9&uipt=1,2,3,4&num_homes=5&v=8',
      { headers: HEADERS, signal: AbortSignal.timeout(10000) }
    )
    const raw = await r.text()
    const body = stripRedfinPrefix(raw)
    const j = JSON.parse(body)
    const homes = j.payload?.homes || []
    console.log('homes:', homes.length, '| error:', j.errorMessage)
    if (homes[0]) console.log('city:', homes[0].city, homes[0].state)
  } catch(e) { console.log('ERR', (e as any).message) }

  // Scan 36000-50000 for target cities
  console.log('\n=== Scanning 36000-50000 every 100 ===')
  const targetRe = /Chicago|Houston|Philadelphia|Memphis|Detroit|Cleveland|Baltimore|Cincinnati|Indianapolis|Columbus|Nashville|Kansas.City|Tampa|Miami|Denver|Minneapolis/i
  let found = 0
  for (let id = 36000; id <= 50000; id += 100) {
    try {
      const r = await fetch(
        `https://www.redfin.com/stingray/api/gis-csv?al=1&region_id=${id}&region_type=6&status=9&uipt=1,2,3,4&num_homes=2&v=8`,
        { headers: HEADERS, signal: AbortSignal.timeout(5000) }
      )
      const csv = await r.text()
      const lines = csv.trim().split('\n')
      for (let i = 1; i < lines.length; i++) {
        const l = lines[i]
        if (!l.startsWith('MLS') || l.includes('accordance')) continue
        const p = l.split(',')
        const city = p[4]?.replace(/"/g, '') || ''
        const state = p[5]?.replace(/"/g, '') || ''
        if (targetRe.test(city)) { console.log(`ID ${id} -> ${city}, ${state}`); found++ }
        break
      }
    } catch { /* skip */ }
    await new Promise(r => setTimeout(r, 120))
  }
  console.log(`Found: ${found}`)
})()
