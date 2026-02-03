// Rate limiting utility to prevent brute force attacks
import { NextRequest } from 'next/server'

interface RateLimitStore {
  count: number
  resetTime: number
}

// In-memory store (consider Redis for production)
const rateLimitMap = new Map<string, RateLimitStore>()

export interface RateLimitConfig {
  windowMs: number // Time window in milliseconds
  max: number // Max requests per window
}

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, value] of rateLimitMap.entries()) {
    if (now > value.resetTime) {
      rateLimitMap.delete(key)
    }
  }
}, 5 * 60 * 1000)

export function getClientIdentifier(request: NextRequest): string {
  // Try to get real IP from various headers (for proxies/load balancers)
  const forwardedFor = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const ip = forwardedFor?.split(',')[0] || realIp || 'unknown'
  
  return ip
}

export function rateLimit(identifier: string, config: RateLimitConfig): {
  success: boolean
  limit: number
  remaining: number
  reset: number
} {
  const now = Date.now()
  const store = rateLimitMap.get(identifier)

  if (!store || now > store.resetTime) {
    // Create new window
    rateLimitMap.set(identifier, {
      count: 1,
      resetTime: now + config.windowMs,
    })
    return {
      success: true,
      limit: config.max,
      remaining: config.max - 1,
      reset: now + config.windowMs,
    }
  }

  if (store.count >= config.max) {
    // Rate limit exceeded
    return {
      success: false,
      limit: config.max,
      remaining: 0,
      reset: store.resetTime,
    }
  }

  // Increment count
  store.count++
  return {
    success: true,
    limit: config.max,
    remaining: config.max - store.count,
    reset: store.resetTime,
  }
}

// Preset configurations
export const rateLimitConfigs = {
  // Login: 5 attempts per 15 minutes
  login: { windowMs: 15 * 60 * 1000, max: 5 },
  
  // Signup: 3 attempts per hour
  signup: { windowMs: 60 * 60 * 1000, max: 3 },
  
  // API: 100 requests per minute
  api: { windowMs: 60 * 1000, max: 100 },
  
  // Strict API: 20 requests per minute (for sensitive endpoints)
  apiStrict: { windowMs: 60 * 1000, max: 20 },
}
