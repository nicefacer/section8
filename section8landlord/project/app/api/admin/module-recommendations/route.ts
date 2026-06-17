import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import type { DealReviewCriterion } from '@/lib/supabase/types'

/**
 * GET   /api/admin/module-recommendations  — list all modules with current criterion mapping
 * PATCH /api/admin/module-recommendations  — { moduleId, recommendsForCriterion: 'LOCATION' | ... | null }
 */
export const dynamic = 'force-dynamic'

const VALID_CRITERIA: ReadonlyArray<DealReviewCriterion> = [
  'LOCATION',
  'CASH_FLOW',
  'CONDITION',
  'WAITLIST',
]

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session?.user || role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  return null
}

export async function GET() {
  const denied = await requireAdmin()
  if (denied) return denied

  const { data, error } = await (supabaseAdmin.from('Module') as any)
    .select('id, title, chapterNumber, recommendsForCriterion')
    .order('orderIndex')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ modules: data || [] })
}

export async function PATCH(request: NextRequest) {
  const denied = await requireAdmin()
  if (denied) return denied

  const body = await request.json().catch(() => ({}))
  const { moduleId, recommendsForCriterion } = body

  if (!moduleId) {
    return NextResponse.json({ error: 'moduleId required' }, { status: 400 })
  }

  let value: DealReviewCriterion | null = null
  if (recommendsForCriterion === null || recommendsForCriterion === '' || recommendsForCriterion === undefined) {
    value = null
  } else if (VALID_CRITERIA.includes(recommendsForCriterion)) {
    value = recommendsForCriterion
  } else {
    return NextResponse.json({ error: 'Invalid criterion' }, { status: 400 })
  }

  const { data, error } = await (supabaseAdmin.from('Module') as any)
    .update({ recommendsForCriterion: value, updatedAt: new Date().toISOString() })
    .eq('id', moduleId)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ module: data })
}
