import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import type { OfflineTaskPhase, OfflineTaskStatus } from '@/lib/supabase/types'

/**
 * /api/offline-tasks
 *
 * Admin-only CRUD over the OfflineTask table.
 * Used by the /offline Kanban page (Epic C).
 */

export const dynamic = 'force-dynamic'

const VALID_STATUSES: ReadonlyArray<OfflineTaskStatus> = [
  'NOT_STARTED',
  'IN_PROGRESS',
  'BLOCKED',
  'DONE',
  'CANCELLED',
]

const VALID_PHASES: ReadonlyArray<OfflineTaskPhase> = [
  'PHASE_0_FOUNDATION',
  'PHASE_1_FOUNDER_INDEPENDENCE',
  'PHASE_2_RECURRING_REVENUE',
  'PHASE_3_INTEGRATIONS',
  'PHASE_4_TAM_EXPANSION',
  'PHASE_5_EXIT_DOCS',
  'PHASE_6_OUTREACH',
  'CROSS_CUTTING',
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

  const { data, error } = await (supabaseAdmin.from('OfflineTask') as any)
    .select('*')
    .order('phase', { ascending: true })
    .order('orderIndex', { ascending: true })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ tasks: data || [] })
}

export async function POST(request: NextRequest) {
  const denied = await requireAdmin()
  if (denied) return denied

  const body = await request.json().catch(() => ({}))
  const { phase, title, description, owner, dueDate, notes, orderIndex } = body

  if (!phase || !VALID_PHASES.includes(phase)) {
    return NextResponse.json({ error: 'Invalid phase' }, { status: 400 })
  }
  if (!title || typeof title !== 'string') {
    return NextResponse.json({ error: 'Title required' }, { status: 400 })
  }

  const { data, error } = await (supabaseAdmin.from('OfflineTask') as any)
    .insert({
      id: generateId(),
      phase,
      title,
      description: description || null,
      status: 'NOT_STARTED',
      owner: owner || 'You',
      dueDate: dueDate || null,
      notes: notes || null,
      orderIndex: typeof orderIndex === 'number' ? orderIndex : 0,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ task: data })
}

export async function PATCH(request: NextRequest) {
  const denied = await requireAdmin()
  if (denied) return denied

  const body = await request.json().catch(() => ({}))
  const { id, status, title, description, owner, dueDate, notes, orderIndex, phase } = body

  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 })
  }

  const update: Record<string, any> = { updatedAt: new Date().toISOString() }
  if (status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }
    update.status = status
  }
  if (phase !== undefined) {
    if (!VALID_PHASES.includes(phase)) {
      return NextResponse.json({ error: 'Invalid phase' }, { status: 400 })
    }
    update.phase = phase
  }
  if (title !== undefined) update.title = title
  if (description !== undefined) update.description = description
  if (owner !== undefined) update.owner = owner
  if (dueDate !== undefined) update.dueDate = dueDate
  if (notes !== undefined) update.notes = notes
  if (orderIndex !== undefined) update.orderIndex = orderIndex

  const { data, error } = await (supabaseAdmin.from('OfflineTask') as any)
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ task: data })
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAdmin()
  if (denied) return denied

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  const { error } = await (supabaseAdmin.from('OfflineTask') as any).delete().eq('id', id)
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}
