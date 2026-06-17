import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'
import { ModuleRecsAdmin } from './module-recs-admin'

export const dynamic = 'force-dynamic'

export default async function AdminModuleRecsPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as any)?.role
  if (!session?.user) redirect('/auth/student-login?next=/admin/module-recommendations')
  if (role !== 'ADMIN') redirect('/dashboard')

  const { data: modules } = await (supabaseAdmin.from('Module') as any)
    .select('id, title, chapterNumber, recommendsForCriterion')
    .order('orderIndex')

  return <ModuleRecsAdmin initial={modules || []} />
}
