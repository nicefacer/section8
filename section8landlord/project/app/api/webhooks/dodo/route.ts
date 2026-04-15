import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { generateAutoPassword, hashPassword } from '@/lib/password-generator'
import { sendPaymentAccessEmail, sendWelcomeEmail } from '@/lib/email-service'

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
    const { data: existingUser } = await (supabaseAdmin.from('User') as any)
      .select('*')
      .eq('email', studentEmail)
      .single()

    let user = existingUser
    let autoPassword: string | null = null
    let isNewUser = false

    if (user) {
      // User exists - update payment status
      console.log('Existing user found, updating payment status:', studentEmail)
      
      const { data: updatedUser } = await (supabaseAdmin.from('User') as any)
        .update({
          hasPaid: true,
          paidAt: new Date().toISOString(),
          paymentAmount,
          paymentReference,
        })
        .eq('id', user.id)
        .select()
        .single()
      
      user = updatedUser
    } else {
      // Create new user with auto-generated password
      isNewUser = true
      autoPassword = generateAutoPassword()
      const hashedPassword = await hashPassword(autoPassword)

      console.log('Creating new user:', studentEmail)

      const { data: newUser, error: createError } = await (supabaseAdmin.from('User') as any)
        .insert({
          id: generateId(),
          email: studentEmail,
          name: studentName,
          password: hashedPassword,
          role: 'STUDENT',
          hasPaid: true,
          paidAt: new Date().toISOString(),
          paymentAmount,
          paymentReference,
          mustChangePassword: true,
          emailVerified: new Date().toISOString(), // Auto-verify since they paid
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .select()
        .single()

      if (createError) {
        throw createError
      }
      user = newUser
    }

    const baseUrl = process.env.NEXTAUTH_URL || 'https://section8landlordcourse.online'
    const encodedName = encodeURIComponent(studentName)
    const encodedEmail = encodeURIComponent(studentEmail)
    const loginUrl = `${baseUrl}/auth/student-login?name=${encodedName}&email=${encodedEmail}`
    const coursePortalUrl = `${baseUrl}/dashboard`

    // Always send an instant payment email so test mode can validate delivery.
    // Wrapped in try-catch to ensure webhook succeeds even if email fails
    try {
      if (isNewUser && autoPassword) {
        const emailResult = await sendWelcomeEmail({
          email: studentEmail,
          name: studentName,
          password: autoPassword,
          loginUrl,
          coursePortalUrl,
        })

        if (emailResult.success) {
          console.log('✅ Welcome email sent to:', studentEmail, 'MessageId:', emailResult.messageId)
        } else {
          console.error('❌ Welcome email failed for:', studentEmail, 'Error:', emailResult.error)
        }
      } else {
        const emailResult = await sendPaymentAccessEmail({
          email: studentEmail,
          name: studentName,
          loginUrl,
          coursePortalUrl,
        })

        if (emailResult.success) {
          console.log('✅ Payment access email sent to existing user:', studentEmail, 'MessageId:', emailResult.messageId)
        } else {
          console.error('❌ Payment access email failed for:', studentEmail, 'Error:', emailResult.error)
        }
      }
    } catch (emailError) {
      // Log email error but don't fail the webhook - user is already created
      console.error('❌ Exception during email send for:', studentEmail, 'Error:', emailError)
      // Continue processing - don't throw
    }

    // Process referral if provided
    if (referral_code) {
      await processReferralFromPayment(user.id, studentEmail, paymentAmount, referral_code)
    }

    // Record sale in tracking system
    await recordSale({
      userId: user.id,
      customerEmail: studentEmail,
      customerName: studentName,
      amount: paymentAmount,
      paymentId: paymentReference,
      referralCode: referral_code,
      priceType: paymentData.price_type || paymentData.priceType,
      utmSource: paymentData.utm_source,
      utmMedium: paymentData.utm_medium,
      utmCampaign: paymentData.utm_campaign,
      visitorId: paymentData.visitor_id || paymentData.visitorId,
      sessionId: paymentData.session_id || paymentData.sessionId,
    })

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

    // Create commission for Level 1 (20%)
    await createCommission(referral.referrerId, referral.id, paymentAmount, 1, 20)

    // Find parent referral for Level 2
    const { data: level2Referral } = await (supabaseAdmin.from('Referral') as any)
      .select('*')
      .eq('referredUserId', referral.referrerId)
      .eq('status', 'PAID')
      .limit(1)
      .single()

    if (level2Referral) {
      await createCommission(level2Referral.referrerId, referral.id, paymentAmount, 2, 10)

      // Find parent referral for Level 3
      const { data: level3Referral } = await (supabaseAdmin.from('Referral') as any)
        .select('*')
        .eq('referredUserId', level2Referral.referrerId)
        .eq('status', 'PAID')
        .limit(1)
        .single()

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

// Handle GET requests (for webhook verification if needed)
export async function GET(request: NextRequest) {
  const challenge = request.nextUrl.searchParams.get('challenge')
  if (challenge) {
    return NextResponse.json({ challenge })
  }
  return NextResponse.json({ status: 'Dodo webhook endpoint active' })
}

/**
 * Record sale in tracking system
 */
async function recordSale(data: {
  userId: string
  customerEmail: string
  customerName?: string
  amount: number
  paymentId: string
  referralCode?: string
  priceType?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  visitorId?: string
  sessionId?: string
}) {
  try {
    // Insert sale record
    await (supabaseAdmin.from('Sale') as any)
      .insert({
        id: generateId(),
        userId: data.userId,
        customerEmail: data.customerEmail,
        customerName: data.customerName,
        amount: data.amount,
        paymentId: data.paymentId,
        paymentStatus: 'completed',
        productType: 'course',
        priceType: data.priceType || 'standard',
        referralCode: data.referralCode,
        utmSource: data.utmSource,
        utmMedium: data.utmMedium,
        utmCampaign: data.utmCampaign,
        visitorId: data.visitorId,
        sessionId: data.sessionId,
        paidAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })

    // Mark any button clicks from this visitor as converted
    if (data.visitorId) {
      await (supabaseAdmin.from('PaymentButtonClick') as any)
        .update({
          converted: true,
          convertedAt: new Date().toISOString(),
        })
        .eq('visitorId', data.visitorId)
        .eq('converted', false)
    }

    // Update cart abandonment status if exists
    if (data.visitorId) {
      await (supabaseAdmin.from('CartAbandonment') as any)
        .update({
          status: 'purchased',
          recoveredAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .eq('visitorId', data.visitorId)
        .eq('status', 'abandoned')
    }

    console.log('✅ Sale recorded in tracking system:', data.paymentId)
  } catch (error) {
    console.error('Error recording sale:', error)
    // Don't throw - sale tracking failure shouldn't break the main flow
  }
}
