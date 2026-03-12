import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { SecurityMonitorClient } from './security-monitor-client'
import { supabaseAdmin } from '@/lib/supabase-db'

export default async function SecurityMonitorPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/admin-login')
  }

  const userRole = (session.user as any).role

  if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
    redirect('/dashboard')
  }

  // Get security events
  const { data: securityEvents } = await supabaseAdmin
    .from('SecurityEvent')
    .select('*, user:User!SecurityEvent_userId_fkey(id, name, email)')
    .order('createdAt', { ascending: false })
    .limit(100)

  // Get recent login attempts
  const { data: loginAttempts } = await supabaseAdmin
    .from('LoginAttempt')
    .select('*, user:User!LoginAttempt_userId_fkey(id, name, email)')
    .order('createdAt', { ascending: false })
    .limit(50)

  // Get locked accounts
  const { data: lockedAccounts } = await supabaseAdmin
    .from('User')
    .select('id, name, email, failedLoginAttempts, accountLockedUntil, lastLoginAt, lastLoginIp')
    .gt('accountLockedUntil', new Date().toISOString())

  // Get active sessions stats
  const { data: activeSessions } = await supabaseAdmin
    .from('ActiveSession')
    .select('*, user:User!ActiveSession_userId_fkey(id, name, email)')
    .gt('expiresAt', new Date().toISOString())
    .order('lastActivity', { ascending: false }) as { data: any[] | null }

  // Get users with multiple active sessions
  const sessionsByUser = (activeSessions || []).reduce((acc: Record<string, any[]>, session: any) => {
    if (!acc[session.userId]) {
      acc[session.userId] = []
    }
    acc[session.userId].push(session)
    return acc
  }, {})

  const multipleSessionUsers = Object.entries(sessionsByUser)
    .filter(([_, sessions]) => (sessions as any[]).length > 1)
    .map(([userId, sessions]) => ({
      user: (sessions as any[])[0].user,
      sessionCount: (sessions as any[]).length,
      sessions: sessions,
    }))

  return (
    <SecurityMonitorClient
      securityEvents={securityEvents || []}
      loginAttempts={loginAttempts || []}
      lockedAccounts={lockedAccounts || []}
      activeSessions={activeSessions || []}
      multipleSessionUsers={multipleSessionUsers}
    />
  )
}
