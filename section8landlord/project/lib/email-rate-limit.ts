/**
 * Email Rate Limiting to Prevent Spam and Protect Domain Reputation
 * 
 * Limits:
 * - Transactional emails: No strict limit (welcome, password reset, receipts)
 * - Marketing emails: 100/hour for new domain, scale up over time
 * - Per-recipient: Max 3 emails per day to same address
 */

interface EmailRateLimitEntry {
  count: number
  resetTime: number
  lastSent: number
}

interface RecipientEntry {
  emails: number
  date: string
}

// In-memory stores (consider Redis for production)
const hourlyEmailCount = new Map<string, EmailRateLimitEntry>()
const dailyEmailCount = new Map<string, EmailRateLimitEntry>()
const recipientTracker = new Map<string, RecipientEntry>()

// Configuration - Adjust these as your domain warms up
export const EMAIL_LIMITS = {
  // Hourly limits by email type
  hourly: {
    marketing: 100,      // Start low, increase to 500-1000 after 2 weeks
    transactional: 500,  // Higher limit for important emails
    sequence: 200,       // For drip campaigns
  },
  // Daily limits
  daily: {
    marketing: 500,      // Start low, increase to 5000 after a month
    transactional: 2000,
    sequence: 1000,
  },
  // Per-recipient limits (prevent harassment)
  perRecipient: {
    maxPerDay: 3,        // Max emails to same address per day
    cooldownHours: 4,    // Minimum hours between emails to same person
  },
}

type EmailType = 'marketing' | 'transactional' | 'sequence'

/**
 * Check if we can send an email based on rate limits
 */
export function canSendEmail(
  emailType: EmailType,
  recipientEmail: string
): { allowed: boolean; reason?: string; waitTime?: number } {
  const now = Date.now()
  const today = new Date().toISOString().split('T')[0]
  
  // Check recipient-specific limits
  const recipientKey = recipientEmail.toLowerCase()
  const recipientData = recipientTracker.get(recipientKey)
  
  if (recipientData) {
    // Reset if new day
    if (recipientData.date !== today) {
      recipientTracker.set(recipientKey, { emails: 0, date: today })
    } else if (recipientData.emails >= EMAIL_LIMITS.perRecipient.maxPerDay) {
      return {
        allowed: false,
        reason: `Recipient ${recipientEmail} has received max ${EMAIL_LIMITS.perRecipient.maxPerDay} emails today`,
        waitTime: getTimeUntilMidnight(),
      }
    }
  }
  
  // Check hourly limits
  const hourlyKey = `hourly:${emailType}`
  const hourlyData = hourlyEmailCount.get(hourlyKey)
  const hourlyLimit = EMAIL_LIMITS.hourly[emailType]
  
  if (hourlyData && now < hourlyData.resetTime) {
    if (hourlyData.count >= hourlyLimit) {
      return {
        allowed: false,
        reason: `Hourly ${emailType} limit reached (${hourlyLimit}/hour)`,
        waitTime: hourlyData.resetTime - now,
      }
    }
  }
  
  // Check daily limits
  const dailyKey = `daily:${emailType}`
  const dailyData = dailyEmailCount.get(dailyKey)
  const dailyLimit = EMAIL_LIMITS.daily[emailType]
  
  if (dailyData && now < dailyData.resetTime) {
    if (dailyData.count >= dailyLimit) {
      return {
        allowed: false,
        reason: `Daily ${emailType} limit reached (${dailyLimit}/day)`,
        waitTime: dailyData.resetTime - now,
      }
    }
  }
  
  return { allowed: true }
}

/**
 * Record that an email was sent (call after successful send)
 */
export function recordEmailSent(emailType: EmailType, recipientEmail: string): void {
  const now = Date.now()
  const today = new Date().toISOString().split('T')[0]
  
  // Update recipient tracker
  const recipientKey = recipientEmail.toLowerCase()
  const recipientData = recipientTracker.get(recipientKey)
  
  if (!recipientData || recipientData.date !== today) {
    recipientTracker.set(recipientKey, { emails: 1, date: today })
  } else {
    recipientTracker.set(recipientKey, { 
      emails: recipientData.emails + 1, 
      date: today 
    })
  }
  
  // Update hourly count
  const hourlyKey = `hourly:${emailType}`
  const hourlyData = hourlyEmailCount.get(hourlyKey)
  
  if (!hourlyData || now > hourlyData.resetTime) {
    hourlyEmailCount.set(hourlyKey, {
      count: 1,
      resetTime: now + 60 * 60 * 1000, // 1 hour
      lastSent: now,
    })
  } else {
    hourlyEmailCount.set(hourlyKey, {
      ...hourlyData,
      count: hourlyData.count + 1,
      lastSent: now,
    })
  }
  
  // Update daily count
  const dailyKey = `daily:${emailType}`
  const dailyData = dailyEmailCount.get(dailyKey)
  
  if (!dailyData || now > dailyData.resetTime) {
    dailyEmailCount.set(dailyKey, {
      count: 1,
      resetTime: now + 24 * 60 * 60 * 1000, // 24 hours
      lastSent: now,
    })
  } else {
    dailyEmailCount.set(dailyKey, {
      ...dailyData,
      count: dailyData.count + 1,
      lastSent: now,
    })
  }
}

/**
 * Get current email sending statistics
 */
export function getEmailStats(): {
  hourly: Record<EmailType, { sent: number; limit: number; remaining: number }>
  daily: Record<EmailType, { sent: number; limit: number; remaining: number }>
} {
  const now = Date.now()
  const emailTypes: EmailType[] = ['marketing', 'transactional', 'sequence']
  
  const stats = {
    hourly: {} as Record<EmailType, { sent: number; limit: number; remaining: number }>,
    daily: {} as Record<EmailType, { sent: number; limit: number; remaining: number }>,
  }
  
  for (const type of emailTypes) {
    // Hourly stats
    const hourlyData = hourlyEmailCount.get(`hourly:${type}`)
    const hourlyCount = (hourlyData && now < hourlyData.resetTime) ? hourlyData.count : 0
    stats.hourly[type] = {
      sent: hourlyCount,
      limit: EMAIL_LIMITS.hourly[type],
      remaining: EMAIL_LIMITS.hourly[type] - hourlyCount,
    }
    
    // Daily stats
    const dailyData = dailyEmailCount.get(`daily:${type}`)
    const dailyCount = (dailyData && now < dailyData.resetTime) ? dailyData.count : 0
    stats.daily[type] = {
      sent: dailyCount,
      limit: EMAIL_LIMITS.daily[type],
      remaining: EMAIL_LIMITS.daily[type] - dailyCount,
    }
  }
  
  return stats
}

/**
 * Helper: Get milliseconds until midnight
 */
function getTimeUntilMidnight(): number {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  return midnight.getTime() - now.getTime()
}

/**
 * Clean up old entries (call periodically)
 */
export function cleanupEmailRateLimits(): void {
  const now = Date.now()
  
  for (const [key, value] of hourlyEmailCount.entries()) {
    if (now > value.resetTime) {
      hourlyEmailCount.delete(key)
    }
  }
  
  for (const [key, value] of dailyEmailCount.entries()) {
    if (now > value.resetTime) {
      dailyEmailCount.delete(key)
    }
  }
  
  // Clean recipient tracker (keep only today's entries)
  const today = new Date().toISOString().split('T')[0]
  for (const [key, value] of recipientTracker.entries()) {
    if (value.date !== today) {
      recipientTracker.delete(key)
    }
  }
}

// Auto-cleanup every hour
setInterval(cleanupEmailRateLimits, 60 * 60 * 1000)
