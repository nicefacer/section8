import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { SecurityMonitorClient } from './security-monitor-client'
import { prisma } from '@/lib/db'

export default async function SecurityMonitorPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/login')
  }

  const userRole = (session.user as any).role

  if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
    redirect('/dashboard')
  }

  // Get security events
  const securityEvents = await prisma.securityEvent.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  })

  // Get recent login attempts
  const loginAttempts = await prisma.loginAttempt.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  // Get locked accounts
  const lockedAccounts = await prisma.user.findMany({
    where: {
      accountLockedUntil: {
        gt: new Date(),
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      failedLoginAttempts: true,
      accountLockedUntil: true,
      lastLoginAt: true,
      lastLoginIp: true,
    },
  })

  // Get active sessions stats
  const activeSessions = await prisma.activeSession.findMany({
    where: {
      expiresAt: { gt: new Date() },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { lastActivity: 'desc' },
  })

  // Get users with multiple active sessions
  const sessionsByUser = activeSessions.reduce((acc, session) => {
    if (!acc[session.userId]) {
      acc[session.userId] = []
    }
    acc[session.userId].push(session)
    return acc
  }, {} as Record<string, typeof activeSessions>)

  const multipleSessionUsers = Object.entries(sessionsByUser)
    .filter(([_, sessions]) => sessions.length > 1)
    .map(([userId, sessions]) => ({
      user: sessions[0].user,
      sessionCount: sessions.length,
      sessions: sessions,
    }))

  return (
    <SecurityMonitorClient
      securityEvents={securityEvents}
      loginAttempts={loginAttempts}
      lockedAccounts={lockedAccounts}
      activeSessions={activeSessions}
      multipleSessionUsers={multipleSessionUsers}
    />
  )
}
