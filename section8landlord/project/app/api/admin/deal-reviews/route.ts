import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import { isReviewer } from '@/lib/deal-review'

/**
 * GET /api/admin/deal-reviews
 *
 * Lists deal reviews for the associate queue with filters.
 *
 * Query params:
 *   • status   — single status or 'queue' (NEEDS_HUMAN | CLAIMED | IN_REVIEW)
 *   • mine     — '1' to filter by current user's claims
 *   • search   — substring over propertyAddress / city
 *   • limit    — default 50
 */
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!isReviewer(role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const userId = (session?.user as any)?.id

  const { searchParams } = new URL(request.url)
  const statusParam = searchParams.get('status') || 'queue'
  const mine = searchParams.get('mine') === '1'
  const search = searchParams.get('search')?.trim() || ''
  const limit = Math.min(Number(searchParams.get('limit') || 50), 200)

  let query = (supabaseAdmin.from('DealReview') as any)
    .select(`
      id, status, propertyAddress, city, state, zipCode, askingPrice,
      autoScore, locationScore, cashFlowScore, conditionScore, waitlistScore,
      assigneeId, slaDeadline, slaWarnedAt, slaBreachedAt,
      createdAt, updatedAt, userId,
      user:User!userId(id, email, name, activePlan, serialId)
    `)
    .order('slaDeadline', { ascending: true, nullsFirst: false })
    .order('createdAt', { ascending: false })
    .limit(limit)

  if (statusParam === 'queue') {
    query = query.in('status', ['NEEDS_HUMAN', 'CLAIMED', 'IN_REVIEW'])
  } else if (statusParam === 'all') {
    // no filter
  } else {
    query = query.eq('status', statusParam)
  }

  if (mine && userId) {
    query = query.eq('assigneeId', userId)
  }

  if (search) {
    query = query.or(`propertyAddress.ilike.%${search}%,city.ilike.%${search}%`)
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ reviews: data || [] })
}
