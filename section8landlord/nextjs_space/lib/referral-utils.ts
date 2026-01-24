/**
 * Referral System Utilities
 * Helper functions for calculating commissions and managing referrals
 */

export const REFERRAL_LEVELS = {
  LEVEL_1: { level: 1, percentage: 20, name: 'Direct Referral' },
  LEVEL_2: { level: 2, percentage: 10, name: 'Indirect Referral' },
  LEVEL_3: { level: 3, percentage: 5, name: 'Third Tier' },
} as const

export const PRICING = {
  SPECIAL: 997,
  STANDARD: 1779,
} as const

/**
 * Calculate commission amount based on level and payment
 */
export function calculateCommission(paymentAmount: number, level: 1 | 2 | 3): number {
  const percentages = {
    1: 20,
    2: 10,
    3: 5,
  }
  
  const percentage = percentages[level]
  return (paymentAmount * percentage) / 100
}

/**
 * Get commission breakdown for all levels
 */
export function getCommissionBreakdown(paymentAmount: number) {
  return {
    level1: {
      percentage: 20,
      amount: calculateCommission(paymentAmount, 1),
    },
    level2: {
      percentage: 10,
      amount: calculateCommission(paymentAmount, 2),
    },
    level3: {
      percentage: 5,
      amount: calculateCommission(paymentAmount, 3),
    },
  }
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

/**
 * Format currency with cents
 */
export function formatCurrencyDetailed(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/**
 * Generate a unique referral code
 */
export function generateReferralCode(): string {
  return `REF${Math.random().toString(36).substring(2, 10).toUpperCase()}`
}

/**
 * Generate a referral link
 */
export function generateReferralLink(referralCode: string, baseUrl?: string): string {
  const url = baseUrl || (typeof window !== 'undefined' ? window.location.origin : '')
  return `${url}/funnel/landing?ref=${referralCode}`
}

/**
 * Get status badge color
 */
export function getStatusColor(status: 'PENDING' | 'PAID' | 'CANCELLED'): string {
  const colors = {
    PENDING: 'bg-yellow-500',
    PAID: 'bg-green-500',
    CANCELLED: 'bg-red-500',
  }
  return colors[status] || 'bg-gray-500'
}

/**
 * Calculate potential earnings range based on pricing
 */
export function getEarningsRange(level: 1 | 2 | 3) {
  const special = calculateCommission(PRICING.SPECIAL, level)
  const standard = calculateCommission(PRICING.STANDARD, level)
  
  return {
    min: special,
    max: standard,
    formatted: `${formatCurrency(special)} - ${formatCurrency(standard)}`,
  }
}

/**
 * Get referral level info
 */
export function getLevelInfo(level: 1 | 2 | 3) {
  const info = {
    1: {
      level: 1,
      percentage: 20,
      name: 'Level 1 (Direct)',
      description: 'People you directly refer',
      color: 'green',
    },
    2: {
      level: 2,
      percentage: 10,
      name: 'Level 2 (Indirect)',
      description: 'People your referrals refer',
      color: 'blue',
    },
    3: {
      level: 3,
      percentage: 5,
      name: 'Level 3 (Third Tier)',
      description: 'People your Level 2 referrals refer',
      color: 'purple',
    },
  }
  
  return info[level]
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Truncate email for display
 */
export function truncateEmail(email: string, maxLength: number = 30): string {
  if (email.length <= maxLength) return email
  
  const [local, domain] = email.split('@')
  if (local.length + domain.length + 1 <= maxLength) return email
  
  const truncatedLocal = local.substring(0, Math.max(1, maxLength - domain.length - 4))
  return `${truncatedLocal}...@${domain}`
}

/**
 * Get referral stats summary
 */
export function getReferralStatsSummary(stats: any) {
  const conversionRate = stats.totalReferrals > 0
    ? (stats.paidReferrals / stats.totalReferrals) * 100
    : 0
    
  const averageEarningsPerReferral = stats.paidReferrals > 0
    ? stats.totalEarnings / stats.paidReferrals
    : 0
    
  return {
    totalReferrals: stats.totalReferrals,
    paidReferrals: stats.paidReferrals,
    pendingReferrals: stats.pendingReferrals,
    conversionRate: conversionRate.toFixed(1) + '%',
    totalEarnings: formatCurrencyDetailed(stats.totalEarnings),
    pendingEarnings: formatCurrencyDetailed(stats.pendingEarnings),
    paidEarnings: formatCurrencyDetailed(stats.paidEarnings),
    averagePerReferral: formatCurrencyDetailed(averageEarningsPerReferral),
  }
}

/**
 * Sort referrals by various criteria
 */
export function sortReferrals(
  referrals: any[],
  sortBy: 'date' | 'status' | 'amount' | 'name'
): any[] {
  return [...referrals].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'status':
        const statusOrder = { PAID: 0, PENDING: 1, CANCELLED: 2 }
        return statusOrder[a.status as keyof typeof statusOrder] - statusOrder[b.status as keyof typeof statusOrder]
      case 'amount':
        return (b.paymentAmount || 0) - (a.paymentAmount || 0)
      case 'name':
        const nameA = a.referredName || a.referredEmail
        const nameB = b.referredName || b.referredEmail
        return nameA.localeCompare(nameB)
      default:
        return 0
    }
  })
}
