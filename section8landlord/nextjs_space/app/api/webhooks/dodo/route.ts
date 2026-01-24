import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { generateAutoPassword, hashPassword } from '@/lib/password-generator'
import { sendWelcomeEmail } from '@/lib/email-service'

/**
 * Dodo Payment Webhook Handler
 * 
 * This endpoint receives payment notifications from Dodo.
 * When a payment is confirmed, it:
 * 1. Creates a new user account with auto-generated password
 * 2. Sends welcome email with login credentials
 * 3. Processes any referral commissions
 * 
 * POST /api/webhooks/dodo
 * 
 * Expected payload from Dodo:
 * {
 *   "event": "payment.completed",
 *   "data": {
 *     "email": "student@example.com",
 *     "name": "John Doe",
 *     "amount": 497,
 *     "currency": "USD",
 *     "payment_id": "dodo_xxx",
 *     "referral_code": "ABC123" (optional)
 *   }
 * }
 */

// Webhook secret for verifying requests (set in Dodo dashboard)
const DODO_WEBHOOK_SECRET = process.env.DODO_WEBHOOK_SECRET

export async function POST(request: NextRequest) {
  try {
    // Verify webhook signature (if Dodo provides one)
    const signature = request.headers.get('x-dodo-signature')
    
    // TODO: Verify signature if Dodo provides webhook signing
    // if (DODO_WEBHOOK_SECRET && !verifySignature(signature, body, DODO_WEBHOOK_SECRET)) {
    //   return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    // }

    const body = await request.json()
    console.log('📥 Dodo webhook received:', JSON.stringify(body, null, 2))

    // Handle different event types
    const event = body.event || body.type || 'payment.completed'
    
    if (event !== 'payment.completed' && event !== 'charge.succeeded') {
      console.log('Ignoring event type:', event)
      return NextResponse.json({ received: true, ignored: true })
    }

    // Extract payment data (adjust based on Dodo's actual payload structure)
    const paymentData = body.data || body
    const {
      email,
      name,
      amount,
      payment_id,
      referral_code,
      customer_email, // Alternative field name
      customer_name,  // Alternative field name
    } = paymentData

    const studentEmail = (email || customer_email)?.toLowerCase()?.trim()
    const studentName = name || customer_name || ''
    const paymentAmount = amount || paymentData.amount_total || 0
    const paymentReference = payment_id || paymentData.id || `dodo_${Date.now()}`

    if (!studentEmail) {
      console.error('No email in payment data')
      return NextResponse.json(
        { error: 'Missing email in payment data' },
        { status: 400 }
      )
    }

    // Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email: studentEmail },
    })

    let autoPassword: string | null = null
    let isNewUser = false

    if (user) {
      // User exists - update payment status
      console.log('Existing user found, updating payment status:', studentEmail)
      
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          hasPaid: true,
          paidAt: new Date(),
          paymentAmount,
          paymentReference,
        },
      })
    } else {
      // Create new user with auto-generated password
      isNewUser = true
      autoPassword = generateAutoPassword()
      const hashedPassword = await hashPassword(autoPassword)

      console.log('Creating new user:', studentEmail)

      user = await prisma.user.create({
        data: {
          email: studentEmail,
          name: studentName,
          password: hashedPassword,
          role: 'STUDENT',
          hasPaid: true,
          paidAt: new Date(),
          paymentAmount,
          paymentReference,
          mustChangePassword: true,
          emailVerified: new Date(), // Auto-verify since they paid
        },
      })
    }

    // Send welcome email with credentials (only for new users)
    if (isNewUser && autoPassword) {
      const baseUrl = process.env.NEXTAUTH_URL || 'https://section8landlordmastery.com'
      
      await sendWelcomeEmail({
        email: studentEmail,
        name: studentName,
        password: autoPassword,
        loginUrl: `${baseUrl}/auth/signin`,
        coursePortalUrl: `${baseUrl}/dashboard`,
      })
      
      console.log('✅ Welcome email sent to:', studentEmail)
    }

    // Process referral if provided
    if (referral_code) {
      await processReferralFromPayment(user.id, studentEmail, paymentAmount, referral_code)
    }

    console.log('✅ Payment processed successfully for:', studentEmail)

    return NextResponse.json({
      success: true,
      userId: user.id,
      isNewUser,
      message: isNewUser 
        ? 'User created and welcome email sent' 
        : 'Existing user payment status updated',
    })

  } catch (error) {
    console.error('❌ Error processing Dodo webhook:', error)
    return NextResponse.json(
      { error: 'Failed to process payment webhook' },
      { status: 500 }
    )
  }
}

/**
 * Process referral commissions from payment
 */
async function processReferralFromPayment(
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

    // Create commission for Level 1 (20%)
    await createCommission(referral.referrerId, referral.id, paymentAmount, 1, 20)

    // Find parent referral for Level 2
    const level2Referral = await prisma.referral.findFirst({
      where: { referredUserId: referral.referrerId, status: 'PAID' },
    })

    if (level2Referral) {
      await createCommission(level2Referral.referrerId, referral.id, paymentAmount, 2, 10)

      // Find parent referral for Level 3
      const level3Referral = await prisma.referral.findFirst({
        where: { referredUserId: level2Referral.referrerId, status: 'PAID' },
      })

      if (level3Referral) {
        await createCommission(level3Referral.referrerId, referral.id, paymentAmount, 3, 5)
      }
    }

    console.log('✅ Referral commissions processed for:', referralCode)
  } catch (error) {
    console.error('Error processing referral commissions:', error)
  }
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

  await prisma.userReferralSettings.update({
    where: { userId },
    data: {
      totalEarnings: { increment: amount },
      pendingEarnings: { increment: amount },
    },
  })
}

// Handle GET requests (for webhook verification if needed)
export async function GET(request: NextRequest) {
  const challenge = request.nextUrl.searchParams.get('challenge')
  if (challenge) {
    return NextResponse.json({ challenge })
  }
  return NextResponse.json({ status: 'Dodo webhook endpoint active' })
}
