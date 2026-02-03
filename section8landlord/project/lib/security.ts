// Security utilities for account protection
import { supabaseAdmin, generateId } from './supabase-db'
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
  await (supabaseAdmin.from('LoginAttempt') as any)
    .insert({
      id: generateId(),
      email: params.email,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent || null,
      successful: params.successful,
      userId: params.userId || null,
    })

  if (!params.successful && params.userId) {
    const { data: user } = await (supabaseAdmin.from('User') as any)
      .select('failedLoginAttempts')
      .eq('id', params.userId)
      .single()

    if (user) {
      const newCount = user.failedLoginAttempts + 1
      const shouldLock = newCount >= defaultSecurityConfig.maxFailedAttempts

      await (supabaseAdmin.from('User') as any)
        .update({
          failedLoginAttempts: newCount,
          accountLockedUntil: shouldLock
            ? new Date(Date.now() + defaultSecurityConfig.lockoutDuration * 60 * 1000).toISOString()
            : null,
        })
        .eq('id', params.userId)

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
    await (supabaseAdmin.from('User') as any)
      .update({
        failedLoginAttempts: 0,
        accountLockedUntil: null,
        lastLoginAt: new Date().toISOString(),
        lastLoginIp: params.ipAddress,
      })
      .eq('id', params.userId)
  }
}

/**
 * Check if account is locked
 */
export async function isAccountLocked(userId: string): Promise<boolean> {
  const { data: user } = await (supabaseAdmin.from('User') as any)
    .select('accountLockedUntil')
    .eq('id', userId)
    .single()

  if (!user || !user.accountLockedUntil) return false

  if (new Date(user.accountLockedUntil) > new Date()) {
    return true // Still locked
  }

  // Lock expired, reset
  await (supabaseAdmin.from('User') as any)
    .update({
      accountLockedUntil: null,
      failedLoginAttempts: 0,
    })
    .eq('id', userId)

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
  const { data: activeSessions } = await (supabaseAdmin.from('ActiveSession') as any)
    .select('*')
    .eq('userId', params.userId)
    .gt('expiresAt', new Date().toISOString())
    .order('lastActivity', { ascending: true })

  const sessions = activeSessions || []

  // If at limit, remove oldest session
  if (sessions.length >= defaultSecurityConfig.maxConcurrentSessions) {
    const oldestSession = sessions[0]
    await (supabaseAdmin.from('ActiveSession') as any)
      .delete()
      .eq('id', oldestSession.id)

    await logSecurityEvent({
      userId: params.userId,
      eventType: 'MULTIPLE_DEVICES',
      description: `Removed oldest session due to concurrent login limit (${sessions.length} active sessions)`,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    })
  }

  // Create new session
  const expiresAt = new Date()
  expiresAt.setHours(expiresAt.getHours() + defaultSecurityConfig.sessionTimeout)

  const { data: newSession } = await (supabaseAdmin.from('ActiveSession') as any)
    .insert({
      id: generateId(),
      userId: params.userId,
      sessionToken: params.sessionToken,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent || null,
      deviceInfo: params.deviceInfo || null,
      expiresAt: expiresAt.toISOString(),
    })
    .select()
    .single()

  return newSession
}

/**
 * Update session activity
 */
export async function updateSessionActivity(sessionToken: string) {
  try {
    await (supabaseAdmin.from('ActiveSession') as any)
      .update({ lastActivity: new Date().toISOString() })
      .eq('sessionToken', sessionToken)
  } catch (error) {
    // Session might have been deleted
  }
}

/**
 * Get user's active sessions
 */
export async function getUserActiveSessions(userId: string) {
  const { data } = await (supabaseAdmin.from('ActiveSession') as any)
    .select('*')
    .eq('userId', userId)
    .gt('expiresAt', new Date().toISOString())
    .order('lastActivity', { ascending: false })

  return data || []
}

/**
 * Logout from all devices
 */
export async function logoutAllDevices(userId: string) {
  await (supabaseAdmin.from('ActiveSession') as any)
    .delete()
    .eq('userId', userId)

  await (supabaseAdmin.from('Session') as any)
    .delete()
    .eq('userId', userId)
}

/**
 * Logout from specific device
 */
export async function logoutDevice(sessionId: string) {
  await (supabaseAdmin.from('ActiveSession') as any)
    .delete()
    .eq('id', sessionId)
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
  const { data } = await (supabaseAdmin.from('SecurityEvent') as any)
    .insert({
      id: generateId(),
      userId: params.userId,
      eventType: params.eventType,
      description: params.description,
      ipAddress: params.ipAddress || null,
      userAgent: params.userAgent || null,
      metadata: params.metadata || null,
    })
    .select()
    .single()

  return data
}

/**
 * Detect suspicious login patterns
 */
export async function detectSuspiciousActivity(userId: string, ipAddress: string) {
  // Check for rapid IP changes
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  
  const { data: recentLogins } = await (supabaseAdmin.from('LoginAttempt') as any)
    .select('ipAddress, createdAt')
    .eq('userId', userId)
    .eq('successful', true)
    .gte('createdAt', oneHourAgo)
    .order('createdAt', { ascending: false })
    .limit(5)

  const logins = recentLogins || []
  const uniqueIPs = new Set(logins.map((l: any) => l.ipAddress))
  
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
  await (supabaseAdmin.from('ActiveSession') as any)
    .delete()
    .lt('expiresAt', new Date().toISOString())
}

// Run cleanup every hour
if (typeof window === 'undefined') {
  setInterval(cleanupExpiredSessions, 60 * 60 * 1000)
}
