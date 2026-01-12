// Security utilities for account protection
import { prisma } from './db'
import bcrypt from 'bcryptjs'

export interface SecurityConfig {
  maxFailedAttempts: number
  lockoutDuration: number // in minutes
  maxConcurrentSessions: number
  sessionTimeout: number // in hours
}

export const defaultSecurityConfig: SecurityConfig = {
  maxFailedAttempts: 5,
  lockoutDuration: 30, // 30 minutes
  maxConcurrentSessions: 3, // Allow 3 devices max
  sessionTimeout: 24, // 24 hours
}

/**
 * Track failed login attempt
 */
export async function trackLoginAttempt(params: {
  email: string
  ipAddress: string
  userAgent?: string
  successful: boolean
  userId?: string
}) {
  await prisma.loginAttempt.create({
    data: {
      email: params.email,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      successful: params.successful,
      userId: params.userId,
    },
  })

  if (!params.successful && params.userId) {
    const user = await prisma.user.findUnique({
      where: { id: params.userId },
      select: { failedLoginAttempts: true },
    })

    if (user) {
      const newCount = user.failedLoginAttempts + 1
      const shouldLock = newCount >= defaultSecurityConfig.maxFailedAttempts

      await prisma.user.update({
        where: { id: params.userId },
        data: {
          failedLoginAttempts: newCount,
          accountLockedUntil: shouldLock
            ? new Date(Date.now() + defaultSecurityConfig.lockoutDuration * 60 * 1000)
            : undefined,
        },
      })

      if (shouldLock) {
        await logSecurityEvent({
          userId: params.userId,
          eventType: 'ACCOUNT_LOCKED',
          description: `Account locked due to ${newCount} failed login attempts`,
          ipAddress: params.ipAddress,
          userAgent: params.userAgent,
        })
      }
    }
  } else if (params.successful && params.userId) {
    // Reset failed attempts on successful login
    await prisma.user.update({
      where: { id: params.userId },
      data: {
        failedLoginAttempts: 0,
        accountLockedUntil: null,
        lastLoginAt: new Date(),
        lastLoginIp: params.ipAddress,
      },
    })
  }
}

/**
 * Check if account is locked
 */
export async function isAccountLocked(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { accountLockedUntil: true },
  })

  if (!user || !user.accountLockedUntil) return false

  if (user.accountLockedUntil > new Date()) {
    return true // Still locked
  }

  // Lock expired, reset
  await prisma.user.update({
    where: { id: userId },
    data: {
      accountLockedUntil: null,
      failedLoginAttempts: 0,
    },
  })

  return false
}

/**
 * Manage active sessions to prevent account sharing
 */
export async function createActiveSession(params: {
  userId: string
  sessionToken: string
  ipAddress: string
  userAgent?: string
  deviceInfo?: string
}) {
  // Check concurrent session limit
  const activeSessions = await prisma.activeSession.findMany({
    where: {
      userId: params.userId,
      expiresAt: { gt: new Date() },
    },
    orderBy: { lastActivity: 'asc' },
  })

  // If at limit, remove oldest session
  if (activeSessions.length >= defaultSecurityConfig.maxConcurrentSessions) {
    const oldestSession = activeSessions[0]
    await prisma.activeSession.delete({
      where: { id: oldestSession.id },
    })

    await logSecurityEvent({
      userId: params.userId,
      eventType: 'MULTIPLE_DEVICES',
      description: `Removed oldest session due to concurrent login limit (${activeSessions.length} active sessions)`,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    })
  }

  // Create new session
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + defaultSecurityConfig.sessionTimeout)

  return await prisma.activeSession.create({
    data: {
      userId: params.userId,
      sessionToken: params.sessionToken,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      deviceInfo: params.deviceInfo,
      expiresAt,
    },
  })
}

/**
 * Update session activity
 */
export async function updateSessionActivity(sessionToken: string) {
  try {
    await prisma.activeSession.update({
      where: { sessionToken },
      data: { lastActivity: new Date() },
    })
  } catch (error) {
    // Session might have been deleted
  }
}

/**
 * Get user's active sessions
 */
export async function getUserActiveSessions(userId: string) {
  return await prisma.activeSession.findMany({
    where: {
      userId,
      expiresAt: { gt: new Date() },
    },
    orderBy: { lastActivity: 'desc' },
  })
}

/**
 * Logout from all devices
 */
export async function logoutAllDevices(userId: string) {
  await prisma.activeSession.deleteMany({
    where: { userId },
  })

  await prisma.session.deleteMany({
    where: { userId },
  })
}

/**
 * Logout from specific device
 */
export async function logoutDevice(sessionId: string) {
  await prisma.activeSession.delete({
    where: { id: sessionId },
  })
}

/**
 * Log security events
 */
export async function logSecurityEvent(params: {
  userId: string
  eventType: 'SUSPICIOUS_LOGIN' | 'MULTIPLE_DEVICES' | 'RAPID_IP_CHANGE' | 'EXCESSIVE_API_CALLS' | 'ACCOUNT_LOCKED' | 'PASSWORD_CHANGED' | 'EMAIL_CHANGED'
  description: string
  ipAddress?: string
  userAgent?: string
  metadata?: any
}) {
  return await prisma.securityEvent.create({
    data: {
      userId: params.userId,
      eventType: params.eventType,
      description: params.description,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      metadata: params.metadata,
    },
  })
}

/**
 * Detect suspicious login patterns
 */
export async function detectSuspiciousActivity(userId: string, ipAddress: string) {
  // Check for rapid IP changes
  const recentLogins = await prisma.loginAttempt.findMany({
    where: {
      userId,
      successful: true,
      createdAt: {
        gte: new Date(Date.now() - 60 * 60 * 1000), // Last hour
      },
    },
    select: { ipAddress: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  const uniqueIPs = new Set(recentLogins.map((l) => l.ipAddress))
  
  if (uniqueIPs.size >= 3) {
    await logSecurityEvent({
      userId,
      eventType: 'RAPID_IP_CHANGE',
      description: `Detected ${uniqueIPs.size} different IP addresses in the last hour`,
      ipAddress,
      metadata: { ips: Array.from(uniqueIPs) },
    })
    return true
  }

  return false
}

/**
 * Clean up expired sessions
 */
export async function cleanupExpiredSessions() {
  await prisma.activeSession.deleteMany({
    where: {
      expiresAt: { lt: new Date() },
    },
  })
}

// Run cleanup every hour
if (typeof window === 'undefined') {
  setInterval(cleanupExpiredSessions, 60 * 60 * 1000)
}
