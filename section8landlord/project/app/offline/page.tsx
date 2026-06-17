import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import { OfflineKanban } from './offline-kanban'

export const dynamic = 'force-dynamic'

/**
 * /offline — Admin-only Kanban tracker for offline (non-coding) V2 tasks.
 *
 * Sourced from the V2 Upgrade Roadmap. Pre-seeded with ~25 tasks during the
 * Sprint 2 migration; admin can edit / add / delete inline.
 */
export default async function OfflinePage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role

  if (!session?.user) {
    redirect('/auth/student-login?next=/offline')
  }
  if (role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const { data: tasks } = await (supabaseAdmin.from('OfflineTask') as any)
    .select('*')
    .order('phase', { ascending: true })
    .order('orderIndex', { ascending: true })

  return <OfflineKanban initialTasks={tasks || []} />
}
