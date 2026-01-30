import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

/**
 * Webhook handler for payment completion
 * This should be called when a user completes payment
 * POST /api/webhooks/payment
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, email, paymentAmount, referralCode } = body

    if (!userId || !email || !paymentAmount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Find the user
    const { data: user, error: userError } = await (supabaseAdmin.from('User') as any)
      .select('*')
      .eq('id', userId)
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // If there's a referral code, process the referral chain
    if (referralCode) {
      await processReferralCommissions(userId, email, paymentAmount, referralCode)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error processing payment webhook:', error)
    return NextResponse.json(
      { error: 'Failed to process payment' },
      { status: 500 }
    )
  }
}

/**
 * Process referral commissions for 3 levels
 */
async function processReferralCommissions(
  userId: string,
  email: string,
  paymentAmount: number,
  referralCode: string
) {
  try {
    // Find the referral entry by code
    const { data: referralByCode } = await (supabaseAdmin.from('Referral') as any)
      .select('*, referrer:User!referrerId(*)')
      .eq('referralCode', referralCode)
      .single()

    // Find the referral entry by email
    const { data: referralByEmail } = await (supabaseAdmin.from('Referral') as any)
      .select('*, referrer:User!referrerId(*)')
      .eq('referredEmail', email.toLowerCase())
      .single()

    const referral = referralByCode || referralByEmail

    if (!referral) {
      console.log('No referral found for code:', referralCode)
      return
    }

    // Update referral with payment info
    await (supabaseAdmin.from('Referral') as any)
      .update({
        referredUserId: userId,
        status: 'PAID',
        paidAt: new Date().toISOString(),
        paymentAmount,
      })
      .eq('id', referral.id)

    // Update referrer's settings - get current values first
    const { data: currentSettings } = await (supabaseAdmin.from('UserReferralSettings') as any)
      .select('paidReferrals, pendingReferrals')
      .eq('userId', referral.referrerId)
      .single()

    if (currentSettings) {
      await (supabaseAdmin.from('UserReferralSettings') as any)
        .update({
          paidReferrals: (currentSettings.paidReferrals || 0) + 1,
          pendingReferrals: Math.max((currentSettings.pendingReferrals || 0) - 1, 0),
        })
        .eq('userId', referral.referrerId)
    }

    // Calculate and create earnings for 3 levels
    await createCommission(referral.referrerId, referral.id, paymentAmount, 1, 20) // Level 1: 20%

    // Find parent referral for Level 2
    if (referral.referrerId) {
      const level2Referral = await findReferrerReferral(referral.referrerId)
      if (level2Referral) {
        await createCommission(level2Referral.referrerId, referral.id, paymentAmount, 2, 10) // Level 2: 10%

        // Find parent referral for Level 3
        const level3Referral = await findReferrerReferral(level2Referral.referrerId)
        if (level3Referral) {
          await createCommission(level3Referral.referrerId, referral.id, paymentAmount, 3, 5) // Level 3: 5%
        }
      }
    }
  } catch (error) {
    console.error('Error processing referral commissions:', error)
    throw error
  }
}

/**
 * Find the referral record where this user was referred
 */
async function findReferrerReferral(userId: string) {
  const { data } = await (supabaseAdmin.from('Referral') as any)
    .select('*')
    .eq('referredUserId', userId)
    .eq('status', 'PAID')
    .limit(1)
    .single()
  
  return data
}

/**
 * Create a commission earning
 */
async function createCommission(
  userId: string,
  referralId: string,
  baseAmount: number,
  level: number,
  percentage: number
) {
  const amount = (baseAmount * percentage) / 100

  // Create the earning
  await (supabaseAdmin.from('ReferralEarning') as any)
    .insert({
      id: generateId(),
      userId,
      referralId,
      level,
      percentage,
      amount,
      baseAmount,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    })

  // Update user's referral settings - get current values first
  const { data: currentSettings } = await (supabaseAdmin.from('UserReferralSettings') as any)
    .select('totalEarnings, pendingEarnings')
    .eq('userId', userId)
    .single()

  if (currentSettings) {
    await (supabaseAdmin.from('UserReferralSettings') as any)
      .update({
        totalEarnings: (currentSettings.totalEarnings || 0) + amount,
        pendingEarnings: (currentSettings.pendingEarnings || 0) + amount,
      })
      .eq('userId', userId)
  }
}
