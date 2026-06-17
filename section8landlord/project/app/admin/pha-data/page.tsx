import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import { PhaDataAdmin } from './pha-data-admin'

export const dynamic = 'force-dynamic'

/**
 * /admin/pha-data — Admin-only PHA lookup table editor.
 * Used by the deal-review auto-scoring engine.
 */
export default async function AdminPhaDataPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session?.user) redirect('/auth/student-login?next=/admin/pha-data')
  if (role !== 'ADMIN') redirect('/dashboard')

  const { data: rows } = await (supabaseAdmin.from('PHAData') as any)
    .select('*')
    .order('state')
    .order('city')

  return <PhaDataAdmin initialRows={rows || []} />
}
