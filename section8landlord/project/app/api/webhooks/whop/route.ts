import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { generateAutoPassword, hashPassword } from '@/lib/password-generator'
import { sendWelcomeEmail, sendPaymentAccessEmail } from '@/lib/email-service'
import { generateStudentSerialId } from '@/lib/serial-id'
import {
  planFromWhopProductId,
  planFromAmount,
  type PlanSlug,
} from '@/lib/pricing'
import {
  upsertSubscriptionFromPayment,
  cancelSubscription,
} from '@/lib/subscriptions'
import { startUserSequence } from '@/lib/email-sequences'

/**
 * Whop Payment Webhook Handler — V2
 *
 * V2 changes:
 *   • Verifies signature BEFORE parsing JSON (fix for body double-read bug)
 *   • Resolves plan from WHOP_PRODUCT_ID_* env vars, falls back to amount
 *   • Creates/updates Subscription rows on payment_succeeded
 *   • Cancels Subscription rows on membership_deactivated
 *   • Existing $997 students are not touched — those payments still create
 *     STANDARD subscriptions, but no migration of legacy users is performed
 *
 * Whop product → plan mapping is configured via env:
 *   WHOP_PRODUCT_ID_FREE
 *   WHOP_PRODUCT_ID_STANDARD
 *   WHOP_PRODUCT_ID_STANDARD_3X
 *   WHOP_PRODUCT_ID_PRO
 *   WHOP_PRODUCT_ID_ELITE
 *
 * Webhook URL: /api/webhooks/whop
 */

const WHOP_WEBHOOK_SECRET = process.env.WHOP_WEBHOOK_SECRET
const WHOP_API_KEY = process.env.WHOP_API_KEY
// Optional: legacy single-product validation (kept for backward compatibility).
// When unset, all configured WHOP_PRODUCT_ID_* values are accepted.
const WHOP_PRODUCT_ID = process.env.WHOP_PRODUCT_ID

export async function POST(request: NextRequest) {
  try {
    // ── Read body ONCE up-front ───────────────────────────────────────────
    // Previous bug: signature verifier called request.text() after
    // request.json() had already consumed the body, returning empty and
    // silently passing verification. Now we read raw text first, then parse.
    const rawBody = await request.text()

    // ── Verify signature against the raw body ────────────────────────────
    const signature = request.headers.get('x-whop-signature')
    if (WHOP_WEBHOOK_SECRET && signature) {
      const isValid = await verifyWhopSignature(signature, rawBody, WHOP_WEBHOOK_SECRET)
      if (!isValid) {
        console.error('❌ Invalid Whop webhook signature')
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
      }
    }

    let body: any
    try {
      body = JSON.parse(rawBody)
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
    }

    console.log('📥 Whop webhook received:', JSON.stringify(body, null, 2))

    // Handle different Whop event types
    const event = body.event || body.type

    const validEvents = [
      'payment_created',
      'payment_succeeded',
      'payment_failed',
      'payment_pending',
      'invoice_paid',
      'membership_activated',
      'membership_deactivated',
      'membership_cancelled',
      // Dot notation (Whop sends these)
      'payment.created',
      'payment.succeeded',
      'payment.failed',
      'payment.pending',
      'invoice.paid',
      'membership.activated',
      'membership.deactivated',
      'membership.cancelled',
    ]

    if (!validEvents.includes(event)) {
      console.log('Ignoring Whop event type:', event)
      return NextResponse.json({ received: true, ignored: true, event })
    }

    // Acknowledge intermediate events without side effects
    if (
      event === 'payment_created' ||
      event === 'payment_pending' ||
      event === 'payment.created' ||
      event === 'payment.pending'
    ) {
      console.log('Payment in progress, acknowledging:', event)
      return NextResponse.json({ received: true, status: 'acknowledged', event })
    }

    if (event === 'payment_failed' || event === 'payment.failed') {
      console.log('Payment failed, acknowledging:', event)
      return NextResponse.json({ received: true, status: 'payment_failed', event })
    }

    // Handle membership cancellation / deactivation → downgrade to FREE
    if (
      event === 'membership_deactivated' ||
      event === 'membership.deactivated' ||
      event === 'membership_cancelled' ||
      event === 'membership.cancelled'
    ) {
      const data = body.data || body
      const membershipId = data.membership?.id || data.membership_id || data.id
      if (membershipId) {
        const result = await cancelSubscription({
          whopMembershipId: membershipId,
          source: 'whop',
          reason: event,
        })
        console.log('🛑 Subscription cancellation processed:', result)
      }
      return NextResponse.json({ received: true, status: 'cancelled', event })
    }

    // ── At this point we have a successful payment / activation ─────────
    const paymentData = body.data || body
    const {
      id: paymentId,
      email,
      customer,
      user,
      product,
      amount,
      metadata,
      membership,
    } = paymentData

    const whopTransactionId = paymentId || body.id || `whop_${Date.now()}`

    // ── Resolve customer email ──────────────────────────────────────────
    let customerEmail = (
      email ||
      customer?.email ||
      user?.email ||
      membership?.user?.email ||
      body.user?.email
    )?.toLowerCase()?.trim()

    const membershipId = membership?.id || body.membership_id || customer?.id || user?.id
    if (!customerEmail && membershipId && WHOP_API_KEY) {
      const whopMember = await fetchWhopMember(membershipId)
      if (whopMember?.email) {
        customerEmail = whopMember.email.toLowerCase().trim()
        console.log('Fetched email from Whop API:', customerEmail)
      }
    }

    const customerName = (
      customer?.name ||
      user?.name ||
      (user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : null) ||
      user?.first_name ||
      user?.last_name ||
      paymentData?.billing_address?.name ||
      metadata?.customer_name ||
      'Student'
    )

    const paymentAmount =
      amount ||
      paymentData.total ||
      paymentData.subtotal ||
      paymentData.usd_total ||
      (paymentData.amount_cents ? paymentData.amount_cents / 100 : 0) ||
      0

    const paymentReference = whopTransactionId
    const referralCode = metadata?.referral_code || metadata?.referralCode || body.referral_code

    // ── Resolve plan ────────────────────────────────────────────────────
    const whopProductId: string | null = product?.id || metadata?.product_id || null
    let resolvedPlan: PlanSlug | null = planFromWhopProductId(whopProductId)
    let planSource: 'product_id' | 'amount' | 'fallback_standard' = 'product_id'

    if (!resolvedPlan) {
      // Fallback: infer from amount. Logged as a warning so ops can fix env config.
      resolvedPlan = planFromAmount(paymentAmount)
      planSource = 'amount'
      if (resolvedPlan) {
        console.warn(
          `⚠️ [whop] Unmapped product_id="${whopProductId}" — inferred plan="${resolvedPlan}" from amount=${paymentAmount}. ` +
          `Set WHOP_PRODUCT_ID_${resolvedPlan} to silence this warning.`
        )
      }
    }

    if (!resolvedPlan) {
      // Last-resort: if we have a payment but can't map it, treat as STANDARD
      // (legacy behavior). Operator must check logs.
      resolvedPlan = 'STANDARD'
      planSource = 'fallback_standard'
      console.warn(
        `⚠️ [whop] No plan mapping found. Defaulting to STANDARD. product_id="${whopProductId}" amount=${paymentAmount}`
      )
    }

    // Legacy single-product validation (kept for backward compat).
    // Skip when WHOP_PRODUCT_ID is unset OR when the new mapping resolved a plan.
    if (
      WHOP_PRODUCT_ID &&
      planSource === 'fallback_standard' &&
      whopProductId &&
      whopProductId !== WHOP_PRODUCT_ID
    ) {
      console.log('Ignoring purchase for different product:', whopProductId)
      return NextResponse.json({ received: true, ignored: true, reason: 'Different product' })
    }

    if (!customerEmail) {
      console.error('No email in Whop payment data')
      return NextResponse.json({ error: 'Missing email in payment data' }, { status: 400 })
    }

    console.log('✅ Processing Whop payment:', {
      email: customerEmail,
      name: customerName,
      amount: paymentAmount,
      reference: paymentReference,
      plan: resolvedPlan,
      planSource,
    })

    // ── User upsert ─────────────────────────────────────────────────────
    const { data: existingUser } = await (supabaseAdmin.from('User') as any)
      .select('*')
      .eq('email', customerEmail)
      .single()

    let userRecord = existingUser
    let autoPassword: string | null = null
    let isNewUser = false

    if (userRecord) {
      console.log('Existing user found:', customerEmail)
      const { data: updatedUser } = await (supabaseAdmin.from('User') as any)
        .update({ updatedAt: new Date().toISOString() })
        .eq('id', userRecord.id)
        .select()
        .single()
      userRecord = updatedUser || userRecord
    } else {
      isNewUser = true
      autoPassword = generateAutoPassword()
      const hashedPassword = await hashPassword(autoPassword)

      console.log('Creating new user from Whop purchase:', customerEmail)
      const serialId = await generateStudentSerialId()

      const { data: newUser, error: createError } = await (supabaseAdmin.from('User') as any)
        .insert({
          id: generateId(),
          email: customerEmail,
          name: customerName,
          password: hashedPassword,
          role: 'STUDENT',
          serialId,
          mustChangePassword: true,
          emailVerified: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .select()
        .single()

      if (createError) throw createError
      userRecord = newUser
    }

    // ── Subscription upsert ─────────────────────────────────────────────
    const subResult = await upsertSubscriptionFromPayment({
      userId: userRecord.id,
      planSlug: resolvedPlan,
      status: 'ACTIVE',
      whopMembershipId: membershipId || null,
      whopProductId: whopProductId,
      paymentReference,
      amountCents: Math.round((paymentAmount || 0) * 100),
      metadata: {
        rawEvent: event,
        planSource,
      },
      source: 'whop',
    })

    console.log('💳 Subscription synced:', {
      subscriptionId: subResult.subscriptionId,
      isNew: subResult.isNew,
      previousPlan: subResult.previousPlan,
      newPlan: resolvedPlan,
    })

    // ── Trigger plan-specific onboarding sequence (only on first activation) ──
    // We start a sequence the first time a user lands on a given plan so we
    // don't re-onboard people on every recurring renewal.
    const isFirstTimeOnPlan = subResult.isNew || subResult.previousPlan !== resolvedPlan
    if (isFirstTimeOnPlan) {
      const sequenceId =
        resolvedPlan === 'PRO' || resolvedPlan === 'ELITE'
          ? 'seq_pro_onboarding'
          : resolvedPlan === 'STANDARD' || resolvedPlan === 'STANDARD_3X'
            ? 'seq_standard_onboarding'
            : null
      if (sequenceId) {
        await startUserSequence({
          userId: userRecord.id,
          email: customerEmail,
          name: customerName,
          targetPlan: resolvedPlan,
          sequenceId,
        })
      }
    }

    // ── Email ───────────────────────────────────────────────────────────
    const envUrl = process.env.NEXTAUTH_URL || ''
    const baseUrl =
      envUrl.includes('localhost') || !envUrl ? 'https://section8landlordcourse.online' : envUrl
    const encodedEmail = encodeURIComponent(customerEmail)
    const encodedPassword = encodeURIComponent(autoPassword || '')
    const loginUrl = `${baseUrl}/auth/student-login?email=${encodedEmail}&password=${encodedPassword}`
    const coursePortalUrl = `${baseUrl}/dashboard`

    try {
      if (isNewUser && autoPassword) {
        const emailResult = await sendWelcomeEmail({
          email: customerEmail,
          name: customerName,
          password: autoPassword,
          loginUrl,
          coursePortalUrl,
        })
        if (emailResult.success) {
          console.log('✅ Welcome email sent:', customerEmail, 'MessageId:', emailResult.messageId)
        } else {
          console.error('❌ Welcome email failed:', customerEmail, emailResult.error)
        }
      } else {
        const existingUserLoginUrl = `${baseUrl}/auth/student-login`
        const emailResult = await sendPaymentAccessEmail({
          email: customerEmail,
          name: customerName,
          loginUrl: existingUserLoginUrl,
          coursePortalUrl,
        })
        if (emailResult.success) {
          console.log('✅ Payment access email sent:', customerEmail, 'MessageId:', emailResult.messageId)
        } else {
          console.error('❌ Payment access email failed:', customerEmail, emailResult.error)
        }
      }
    } catch (emailError) {
      console.error('❌ Exception during email send:', customerEmail, emailError)
      // Don't throw — subscription is already recorded.
    }

    // ── Referral processing ─────────────────────────────────────────────
    if (referralCode) {
      await processReferralFromPayment(userRecord.id, customerEmail, paymentAmount, referralCode)
    }

    // ── Attribution lookup (unchanged from v1) ──────────────────────────
    let webhookGclid: string | null = null
    let visitorId: string | null = null
    let attributionTid: string | null = null
    let attributionSource: 'tid' | 'visitor_id' | 'email' | 'heuristic' | 'none' = 'none'
    let attributionRow: any = null

    const s8Tid = metadata?.s8_tid || metadata?.s8Tid || null
    const metadataVisitorId = metadata?.visitor_id || metadata?.visitorId || null

    if (s8Tid) {
      const { data } = await (supabaseAdmin.from('AttributionMap') as any)
        .select('id, tid, gclid, visitorId, utmSource, utmMedium, utmCampaign')
        .eq('tid', s8Tid)
        .maybeSingle()
      if (data) {
        attributionRow = data
        attributionTid = data.tid
        webhookGclid = data.gclid
        visitorId = data.visitorId
        attributionSource = 'tid'
      }
    }

    if (!attributionRow && metadataVisitorId) {
      const { data } = await (supabaseAdmin.from('AttributionMap') as any)
        .select('id, tid, gclid, visitorId, utmSource, utmMedium, utmCampaign')
        .eq('visitorId', metadataVisitorId)
        .order('createdAt', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (data) {
        attributionRow = data
        attributionTid = data.tid
        webhookGclid = data.gclid
        visitorId = data.visitorId
        attributionSource = 'visitor_id'
      }
    }

    if (!attributionRow && customerEmail) {
      const { data } = await (supabaseAdmin.from('AttributionMap') as any)
        .select('id, tid, gclid, visitorId, utmSource, utmMedium, utmCampaign')
        .eq('customerEmail', customerEmail.toLowerCase())
        .order('createdAt', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (data) {
        attributionRow = data
        attributionTid = data.tid
        webhookGclid = data.gclid
        visitorId = data.visitorId
        attributionSource = 'email'
      }
    }

    if (!attributionRow) {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      const { data } = await (supabaseAdmin.from('AttributionMap') as any)
        .select('id, tid, gclid, visitorId, utmSource, utmMedium, utmCampaign')
        .not('gclid', 'is', null)
        .gte('createdAt', twoHoursAgo)
        .order('createdAt', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (data) {
        attributionRow = data
        attributionTid = data.tid
        webhookGclid = data.gclid
        visitorId = data.visitorId
        attributionSource = 'heuristic'
        console.warn('⚠️ [attribution] heuristic fallback used (cross-attribution risk)')
      }
    }

    const recentAttribution = attributionRow ? { data: attributionRow } : null

    // ── Sale tracking ───────────────────────────────────────────────────
    await recordSale({
      userId: userRecord.id,
      customerEmail,
      customerName,
      amount: paymentAmount,
      paymentId: paymentReference,
      referralCode,
      priceType: metadata?.price_type || metadata?.plan_type || resolvedPlan.toLowerCase(),
      utmSource: recentAttribution?.data?.utmSource || metadata?.utm_source,
      utmMedium: recentAttribution?.data?.utmMedium || metadata?.utm_medium,
      utmCampaign: recentAttribution?.data?.utmCampaign || metadata?.utm_campaign,
      visitorId: visitorId || undefined,
      sessionId: metadata?.session_id || body.session_id,
    })

    if (attributionRow?.id) {
      await (supabaseAdmin.from('AttributionMap') as any)
        .update({
          customerEmail: customerEmail.toLowerCase(),
          converted: true,
          conversionValue: paymentAmount,
          convertedAt: new Date().toISOString(),
          whopOrderId: paymentReference,
          updatedAt: new Date().toISOString(),
        })
        .eq('id', attributionRow.id)
      console.log('✅ AttributionMap converted:', {
        id: attributionRow.id,
        tid: attributionTid,
        whopOrderId: paymentReference,
        attributionSource,
      })
    } else if (visitorId) {
      await (supabaseAdmin.from('AttributionMap') as any)
        .update({
          customerEmail: customerEmail.toLowerCase(),
          converted: true,
          conversionValue: paymentAmount,
          convertedAt: new Date().toISOString(),
          whopOrderId: paymentReference,
          updatedAt: new Date().toISOString(),
        })
        .eq('visitorId', visitorId)
    }

    await sendGoogleAdsConversion({
      email: customerEmail,
      amount: paymentAmount,
      transactionId: paymentReference,
      visitorId: visitorId || undefined,
      gclid: webhookGclid || undefined,
    })

    console.log('✅ Whop payment processed:', customerEmail, 'plan:', resolvedPlan)

    return NextResponse.json({
      success: true,
      userId: userRecord.id,
      isNewUser,
      plan: resolvedPlan,
      subscriptionId: subResult.subscriptionId,
      message: isNewUser
        ? 'User created, subscription synced, welcome email sent'
        : 'Subscription updated for existing user',
    })
  } catch (error) {
    console.error('❌ Error processing Whop webhook:', error)
    return NextResponse.json({ error: 'Failed to process payment webhook' }, { status: 500 })
  }
}

/**
 * Verify Whop webhook signature against an already-read raw body string.
 * Whop uses HMAC-SHA256 hex.
 */
async function verifyWhopSignature(
  signature: string,
  rawBody: string,
  secret: string
): Promise<boolean> {
  try {
    const crypto = await import('crypto')
    const expectedSignature = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')

    const signatureBuf = new Uint8Array(Buffer.from(signature, 'hex'))
    const expectedBuf = new Uint8Array(Buffer.from(expectedSignature, 'hex'))

    if (signatureBuf.length !== expectedBuf.length) return false
    return crypto.timingSafeEqual(signatureBuf, expectedBuf)
  } catch (error) {
    console.error('Error verifying Whop signature:', error)
    return false
  }
}

async function processReferralFromPayment(
  userId: string,
  email: string,
  paymentAmount: number,
  referralCode: string
) {
  try {
    const { data: referralByCode } = await (supabaseAdmin.from('Referral') as any)
      .select('*, referrer:User!referrerId(*)')
      .eq('referralCode', referralCode)
      .single()

    const { data: referralByEmail } = await (supabaseAdmin.from('Referral') as any)
      .select('*, referrer:User!referrerId(*)')
      .eq('referredEmail', email.toLowerCase())
      .single()

    const referral = referralByCode || referralByEmail
    if (!referral) {
      console.log('No referral found for code:', referralCode)
      return
    }

    await (supabaseAdmin.from('Referral') as any)
      .update({
        referredUserId: userId,
        status: 'PAID',
        paidAt: new Date().toISOString(),
        paymentAmount,
      })
      .eq('id', referral.id)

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

    await createCommission(referral.referrerId, referral.id, paymentAmount, 1, 20)

    const { data: level2Referral } = await (supabaseAdmin.from('Referral') as any)
      .select('*')
      .eq('referredUserId', referral.referrerId)
      .eq('status', 'PAID')
      .limit(1)
      .single()

    if (level2Referral) {
      await createCommission(level2Referral.referrerId, referral.id, paymentAmount, 2, 10)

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
  } catch (error) {
    console.error('Error processing referral commissions:', error)
  }
}

async function createCommission(
  userId: string,
  referralId: string,
  baseAmount: number,
  level: number,
  percentage: number
) {
  const amount = (baseAmount * percentage) / 100

  await (supabaseAdmin.from('ReferralEarning') as any).insert({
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
    await (supabaseAdmin.from('Sale') as any).insert({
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

    if (data.visitorId) {
      await (supabaseAdmin.from('PaymentButtonClick') as any)
        .update({
          converted: true,
          convertedAt: new Date().toISOString(),
        })
        .eq('visitorId', data.visitorId)
        .eq('converted', false)

      await (supabaseAdmin.from('CartAbandonment') as any)
        .update({
          status: 'purchased',
          recoveredAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .eq('visitorId', data.visitorId)
        .eq('status', 'abandoned')
    }
  } catch (error) {
    console.error('Error recording sale:', error)
  }
}

async function sendGoogleAdsConversion(data: {
  email: string
  amount: number
  transactionId: string
  visitorId?: string
  gclid?: string
}) {
  try {
    const GOOGLE_ADS_CONVERSION_ID = process.env.GOOGLE_ADS_CONVERSION_ID || 'AW-18050114530'
    const GOOGLE_ADS_CONVERSION_LABEL =
      process.env.GOOGLE_ADS_CONVERSION_LABEL || '9guaCN-19ZEcEOLH-55D'

    let gclid = data.gclid
    if (!gclid && data.visitorId) {
      const attribution = await (supabaseAdmin.from('AttributionMap') as any)
        .select('gclid')
        .eq('visitorId', data.visitorId)
        .order('createdAt', { ascending: false })
        .limit(1)
        .single()
      if (attribution?.data?.gclid) gclid = attribution.data.gclid
    }

    if (gclid) {
      const measurementUrl = `https://www.googleadservices.com/pagead/conversion/${GOOGLE_ADS_CONVERSION_ID}/?label=${GOOGLE_ADS_CONVERSION_LABEL}&value=${data.amount}&currency_code=USD&gclid=${encodeURIComponent(gclid)}&oid=${encodeURIComponent(data.transactionId)}&guid=ON&script=0`
      fetch(measurementUrl).catch((err) => {
        console.log('Google Ads measurement protocol (non-blocking):', err.message)
      })
    }
  } catch (error) {
    console.error('Error in sendGoogleAdsConversion:', error)
  }
}

export async function GET(request: NextRequest) {
  const challenge = request.nextUrl.searchParams.get('challenge')
  if (challenge) {
    return NextResponse.json({ challenge })
  }
  return NextResponse.json({
    status: 'Whop webhook endpoint active',
    timestamp: new Date().toISOString(),
  })
}

async function fetchWhopMember(membershipId: string): Promise<{ email: string; name?: string } | null> {
  try {
    if (!WHOP_API_KEY) {
      console.log('⚠️ WHOP_API_KEY not configured, cannot fetch member details')
      return null
    }

    const response = await fetch(`https://api.whop.com/api/v5/memberships/${membershipId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${WHOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      console.error('Failed to fetch Whop member:', response.status, await response.text())
      return null
    }

    const data = await response.json()
    const user = data.user || data.customer || data
    return {
      email: user?.email,
      name: user?.name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
    }
  } catch (error) {
    console.error('Error fetching Whop member:', error)
    return null
  }
}
