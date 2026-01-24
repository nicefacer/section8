import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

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
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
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
    // Find the referral entry
    const referral = await prisma.referral.findFirst({
      where: {
        OR: [
          { referralCode },
          { referredEmail: email.toLowerCase() },
        ],
      },
      include: {
        referrer: true,
      },
    })

    if (!referral) {
      console.log('No referral found for code:', referralCode)
      return
    }

    // Update referral with payment info
    await prisma.referral.update({
      where: { id: referral.id },
      data: {
        referredUserId: userId,
        status: 'PAID',
        paidAt: new Date(),
        paymentAmount,
      },
    })

    // Update referrer's settings
    await prisma.userReferralSettings.update({
      where: { userId: referral.referrerId },
      data: {
        paidReferrals: { increment: 1 },
        pendingReferrals: { decrement: 1 },
      },
    })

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
  return await prisma.referral.findFirst({
    where: {
      referredUserId: userId,
      status: 'PAID',
    },
  })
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
  await prisma.referralEarning.create({
    data: {
      userId,
      referralId,
      level,
      percentage,
      amount,
      baseAmount,
      status: 'PENDING',
    },
  })

  // Update user's referral settings
  await prisma.userReferralSettings.update({
    where: { userId },
    data: {
      totalEarnings: { increment: amount },
      pendingEarnings: { increment: amount },
    },
  })
}
