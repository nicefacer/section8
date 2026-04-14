import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * Serial ID Generator for Section 8 Landlord Cashflow Academy
 * 
 * Student format:  SLCA/A26/00100  (SLCA = school code, A26 = month letter + year, 00100 = serial)
 * Admin format:    SLCA/AD/A26/001 (SLCA = school code, AD = admin, A26 = month letter + year, 001 = serial)
 * 
 * Month letters: A=Jan, B=Feb, C=Mar, D=Apr, E=May, F=Jun, G=Jul, H=Aug, I=Sep, J=Oct, K=Nov, L=Dec
 */

const MONTH_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']

function getMonthYearCode(date: Date = new Date()): string {
  const monthLetter = MONTH_LETTERS[date.getMonth()]
  const yearShort = String(date.getFullYear()).slice(-2)
  return `${monthLetter}${yearShort}`
}

/**
 * Generate the next student serial ID: SLCA/A26/00100
 */
export async function generateStudentSerialId(): Promise<string> {
  const monthYear = getMonthYearCode()
  const prefix = `SLCA/${monthYear}/`

  // Find the highest existing serial for this month/year
  const { data: lastUser } = await (supabaseAdmin.from('User') as any)
    .select('serialId')
    .like('serialId', `${prefix}%`)
    .order('serialId', { ascending: false })
    .limit(1)
    .maybeSingle()

  let nextSerial = 100 // Start from 00100

  if (lastUser?.serialId) {
    const parts = lastUser.serialId.split('/')
    const lastSerial = parseInt(parts[parts.length - 1], 10)
    if (!isNaN(lastSerial)) {
      nextSerial = lastSerial + 1
    }
  }

  return `${prefix}${String(nextSerial).padStart(5, '0')}`
}

/**
 * Generate the next admin/staff serial ID: SLCA/AD/A26/001
 */
export async function generateAdminSerialId(): Promise<string> {
  const monthYear = getMonthYearCode()
  const prefix = `SLCA/AD/${monthYear}/`

  // Find the highest existing serial for this month/year
  const { data: lastUser } = await (supabaseAdmin.from('User') as any)
    .select('serialId')
    .like('serialId', `${prefix}%`)
    .order('serialId', { ascending: false })
    .limit(1)
    .maybeSingle()

  let nextSerial = 1 // Start from 001

  if (lastUser?.serialId) {
    const parts = lastUser.serialId.split('/')
    const lastSerial = parseInt(parts[parts.length - 1], 10)
    if (!isNaN(lastSerial)) {
      nextSerial = lastSerial + 1
    }
  }

  return `${prefix}${String(nextSerial).padStart(3, '0')}`
}
