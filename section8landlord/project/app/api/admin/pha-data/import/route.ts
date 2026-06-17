import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { parsePHACsv } from '@/lib/pha-data'

/**
 * POST /api/admin/pha-data/import
 *
 * Body: { csv: "<raw csv content>" }
 *
 * Returns: { imported: number, errors: [{ line, message }] }
 *
 * Idempotent — uses upsert keyed on id (or auto-generates).
 */
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session?.user || role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json().catch(() => ({}))
  const csv = String(body.csv || '')
  if (!csv.trim()) {
    return NextResponse.json({ error: 'csv body required' }, { status: 400 })
  }

  const parsed = parsePHACsv(csv)
  if (parsed.rows.length === 0) {
    return NextResponse.json({ imported: 0, errors: parsed.errors })
  }

  const payload = parsed.rows.map((r) => ({
    id: r.id || generateId(),
    phaName: r.phaName,
    phaCode: r.phaCode ?? null,
    state: r.state.toUpperCase(),
    city: r.city ?? null,
    zipCodes: r.zipCodes ?? null,
    voucherDemandScore: r.voucherDemandScore ?? 5,
    waitlistMonths: r.waitlistMonths ?? null,
    paymentStandardLowPct: r.paymentStandardLowPct ?? 90,
    paymentStandardHighPct: r.paymentStandardHighPct ?? 110,
    fmrYear: r.fmrYear ?? null,
    notes: r.notes ?? null,
    lastUpdated: new Date().toISOString(),
  }))

  const { error } = await (supabaseAdmin.from('PHAData') as any).upsert(payload)
  if (error) {
    return NextResponse.json({ error: error.message, errors: parsed.errors }, { status: 500 })
  }

  return NextResponse.json({ imported: payload.length, errors: parsed.errors })
}
