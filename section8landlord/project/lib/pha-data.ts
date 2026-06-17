/**
 * PHAData lookup + CSV import helpers.
 */

import { supabaseAdmin } from './supabase-db'
import type { PHAData } from './supabase/types'

/**
 * Find the best matching PHAData row for a given (state, city, zipCode).
 * Match priority:
 *   1. ZIP code is in the row's zipCodes[] array
 *   2. State + (case-insensitive) city match
 *   3. State match (most populated PHA in that state)
 *   4. Null
 */
export async function findPHADataForLocation(opts: {
  state: string
  city?: string | null
  zipCode?: string | null
}): Promise<PHAData | null> {
  const state = opts.state.trim().toUpperCase()
  const city = opts.city?.trim() ?? null
  const zip = opts.zipCode?.trim() ?? null

  // 1) ZIP match
  if (zip) {
    const { data } = await (supabaseAdmin.from('PHAData') as any)
      .select('*')
      .eq('state', state)
      .contains('zipCodes', [zip])
      .limit(1)
      .maybeSingle()
    if (data) return data as PHAData
  }

  // 2) State + city match
  if (city) {
    const { data } = await (supabaseAdmin.from('PHAData') as any)
      .select('*')
      .eq('state', state)
      .ilike('city', city)
      .limit(1)
      .maybeSingle()
    if (data) return data as PHAData
  }

  // 3) Fallback: largest PHA in state by waitlistMonths null-last + voucherDemandScore
  const { data: stateRow } = await (supabaseAdmin.from('PHAData') as any)
    .select('*')
    .eq('state', state)
    .order('voucherDemandScore', { ascending: false })
    .limit(1)
    .maybeSingle()

  return (stateRow as PHAData | null) ?? null
}

/**
 * Build a JSON snapshot of a PHAData row to embed in the DealReview at
 * submission time. Captures only the fields the scorer / report card need.
 */
export function snapshotPHA(pha: PHAData | null): Record<string, unknown> | null {
  if (!pha) return null
  return {
    id: pha.id,
    phaName: pha.phaName,
    phaCode: pha.phaCode,
    state: pha.state,
    city: pha.city,
    voucherDemandScore: pha.voucherDemandScore,
    waitlistMonths: pha.waitlistMonths,
    paymentStandardLowPct: pha.paymentStandardLowPct,
    paymentStandardHighPct: pha.paymentStandardHighPct,
    fmrYear: pha.fmrYear,
    snapshotAt: new Date().toISOString(),
  }
}

/**
 * Parse a CSV string into PHAData rows. Used by the admin import UI.
 *
 * Expected CSV header (case-insensitive, comma-separated):
 *   id, phaName, phaCode, state, city, zipCodes (semicolon-separated),
 *   voucherDemandScore, waitlistMonths, paymentStandardLowPct,
 *   paymentStandardHighPct, fmrYear, notes
 */
export interface PHADataCsvRow {
  id?: string
  phaName: string
  phaCode?: string | null
  state: string
  city?: string | null
  zipCodes?: string[] | null
  voucherDemandScore?: number
  waitlistMonths?: number | null
  paymentStandardLowPct?: number
  paymentStandardHighPct?: number
  fmrYear?: number | null
  notes?: string | null
}

export interface PHACsvParseResult {
  rows: PHADataCsvRow[]
  errors: { line: number; message: string }[]
}

export function parsePHACsv(csv: string): PHACsvParseResult {
  const result: PHACsvParseResult = { rows: [], errors: [] }
  const lines = csv.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (lines.length === 0) return result

  // Parse header
  const header = splitCsvLine(lines[0]).map((h) => h.trim().toLowerCase())
  const idx = (key: string) => header.indexOf(key.toLowerCase())

  const required = ['phaname', 'state']
  for (const r of required) {
    if (idx(r) < 0) {
      result.errors.push({ line: 1, message: `Missing required column: ${r}` })
      return result
    }
  }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]
    try {
      const cols = splitCsvLine(line)
      if (cols.every((c) => c.trim() === '')) continue

      const phaName = cols[idx('phaname')]?.trim()
      const state = cols[idx('state')]?.trim().toUpperCase()
      if (!phaName || !state) {
        result.errors.push({ line: i + 1, message: 'phaName and state are required' })
        continue
      }

      const row: PHADataCsvRow = { phaName, state }
      if (idx('id') >= 0 && cols[idx('id')]) row.id = cols[idx('id')].trim()
      if (idx('phacode') >= 0) row.phaCode = cols[idx('phacode')]?.trim() || null
      if (idx('city') >= 0) row.city = cols[idx('city')]?.trim() || null
      if (idx('zipcodes') >= 0) {
        const z = cols[idx('zipcodes')]?.trim() || ''
        row.zipCodes = z ? z.split(/[;|]+/).map((s) => s.trim()).filter(Boolean) : null
      }
      if (idx('voucherdemandscore') >= 0) {
        const n = Number(cols[idx('voucherdemandscore')])
        if (!Number.isNaN(n)) row.voucherDemandScore = n
      }
      if (idx('waitlistmonths') >= 0) {
        const v = cols[idx('waitlistmonths')]?.trim()
        row.waitlistMonths = v ? Number(v) : null
      }
      if (idx('paymentstandardlowpct') >= 0) {
        const n = Number(cols[idx('paymentstandardlowpct')])
        if (!Number.isNaN(n)) row.paymentStandardLowPct = n
      }
      if (idx('paymentstandardhighpct') >= 0) {
        const n = Number(cols[idx('paymentstandardhighpct')])
        if (!Number.isNaN(n)) row.paymentStandardHighPct = n
      }
      if (idx('fmryear') >= 0) {
        const v = cols[idx('fmryear')]?.trim()
        row.fmrYear = v ? Number(v) : null
      }
      if (idx('notes') >= 0) row.notes = cols[idx('notes')]?.trim() || null

      result.rows.push(row)
    } catch (e: any) {
      result.errors.push({ line: i + 1, message: e?.message || 'Parse error' })
    }
  }

  return result
}

/** Minimal CSV splitter that handles quoted fields. */
function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let buf = ''
  let inQ = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (inQ) {
      if (c === '"' && line[i + 1] === '"') {
        buf += '"'
        i++
      } else if (c === '"') {
        inQ = false
      } else {
        buf += c
      }
    } else {
      if (c === ',') {
        out.push(buf)
        buf = ''
      } else if (c === '"') {
        inQ = true
      } else {
        buf += c
      }
    }
  }
  out.push(buf)
  return out
}
