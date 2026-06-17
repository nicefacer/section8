import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { parsePHACsv } from '@/lib/pha-data'

/**
 * /api/admin/pha-data
 *   GET    — list all PHAData rows (admin)
 *   POST   — create or update a single row (admin)
 *   DELETE — remove a row (admin)
 *   POST   /import (subroute) — bulk CSV import
 *
 * NOTE: The bulk import lives at POST /api/admin/pha-data/import in a
 * separate route file (see ./import/route.ts).
 */

export const dynamic = 'force-dynamic'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session?.user || role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  return null
}

export async function GET(request: NextRequest) {
  const denied = await requireAdmin()
  if (denied) return denied

  const { searchParams } = new URL(request.url)
  const state = searchParams.get('state')

  let query = (supabaseAdmin.from('PHAData') as any).select('*').order('state').order('city')
  if (state) query = query.eq('state', state.toUpperCase())

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ rows: data || [] })
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin()
  if (denied) return denied

  const body = await request.json().catch(() => ({}))
  if (!body.phaName || !body.state) {
    return NextResponse.json({ error: 'phaName and state required' }, { status: 400 })
  }

  const payload: any = {
    id: body.id || generateId(),
    phaName: body.phaName,
    phaCode: body.phaCode || null,
    state: String(body.state).toUpperCase(),
    city: body.city || null,
    zipCodes: Array.isArray(body.zipCodes) ? body.zipCodes : null,
    voucherDemandScore:
      typeof body.voucherDemandScore === 'number' ? body.voucherDemandScore : 5,
    waitlistMonths: typeof body.waitlistMonths === 'number' ? body.waitlistMonths : null,
    paymentStandardLowPct:
      typeof body.paymentStandardLowPct === 'number' ? body.paymentStandardLowPct : 90,
    paymentStandardHighPct:
      typeof body.paymentStandardHighPct === 'number' ? body.paymentStandardHighPct : 110,
    fmrYear: typeof body.fmrYear === 'number' ? body.fmrYear : null,
    notes: body.notes || null,
    lastUpdated: new Date().toISOString(),
  }

  const { data, error } = await (supabaseAdmin.from('PHAData') as any)
    .upsert(payload)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ row: data })
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin()
  if (denied) return denied

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const { error } = await (supabaseAdmin.from('PHAData') as any).delete().eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
