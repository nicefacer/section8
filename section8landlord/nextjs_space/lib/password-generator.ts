import bcrypt from 'bcryptjs'
import crypto from 'crypto'

/**
 * Generate a secure, memorable auto-password
 * Format: Adjective + Noun + 3 digits + special char
 * Example: "BrightStar847!"
 */
export function generateAutoPassword(): string {
  const adjectives = [
    'Bright', 'Swift', 'Noble', 'Brave', 'Wise', 'Lucky', 'Happy', 'Strong',
    'Smart', 'Bold', 'Calm', 'Kind', 'Fresh', 'Grand', 'Prime', 'Royal',
    'Sunny', 'Golden', 'Silver', 'Cosmic', 'Stellar', 'Mighty', 'Clever', 'Gentle'
  ]
  
  const nouns = [
    'Star', 'Moon', 'Sun', 'Eagle', 'Lion', 'Tiger', 'Wolf', 'Bear',
    'Hawk', 'Phoenix', 'Dragon', 'Falcon', 'Storm', 'River', 'Ocean', 'Mountain',
    'Forest', 'Sky', 'Cloud', 'Thunder', 'Comet', 'Blaze', 'Spark', 'Wave'
  ]
  
  const specialChars = ['!', '@', '#', '$', '&', '*']
  
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)]
  const noun = nouns[Math.floor(Math.random() * nouns.length)]
  const numbers = Math.floor(Math.random() * 900) + 100 // 100-999
  const special = specialChars[Math.floor(Math.random() * specialChars.length)]
  
  return `${adjective}${noun}${numbers}${special}`
}

/**
 * Generate a cryptographically secure random password
 * For cases where more security is needed
 */
export function generateSecurePassword(length: number = 12): string {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*'
  const randomBytes = crypto.randomBytes(length)
  let password = ''
  
  for (let i = 0; i < length; i++) {
    password += charset[randomBytes[i] % charset.length]
  }
  
  return password
}

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * Generate a welcome token for email verification
 */
export function generateWelcomeToken(): string {
  return crypto.randomBytes(32).toString('hex')
}
