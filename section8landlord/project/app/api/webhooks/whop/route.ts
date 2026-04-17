import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { generateAutoPassword, hashPassword } from '@/lib/password-generator'
import { sendWelcomeEmail, sendPaymentAccessEmail } from '@/lib/email-service'
import { generateStudentSerialId } from '@/lib/serial-id'

/**
 * Whop Payment Webhook Handler
 * 
 * This endpoint receives payment notifications from Whop.
 * When a payment is confirmed, it:
 * 1. Creates a new user account with auto-generated password
 * 2. Sends welcome email with login credentials via Mailtrap
 * 3. Processes any referral commissions
 * 4. Records sale for tracking
 * 
 * POST /api/webhooks/whop
 * 
 * Whop webhook events we handle:
 * - payment_created: New payment initiated
 * - payment_succeeded: Payment completed successfully (main event for account creation)
 * - payment_failed: Payment failed
 * - payment_pending: Payment pending (async payment methods)
 * 
 * Webhook URL: /api/webhooks/whop
 * Redirect after checkout: https://section8landlordcourse.online/funnel/thankyou
 */

// Whop webhook secret for verifying requests (ws_...)
const WHOP_WEBHOOK_SECRET = process.env.WHOP_WEBHOOK_SECRET

// Whop API key for fetching member details (apik_...)
const WHOP_API_KEY = process.env.WHOP_API_KEY

// Whop product ID for our course (set in env to validate purchases)
const WHOP_PRODUCT_ID = process.env.WHOP_PRODUCT_ID

export async function POST(request: NextRequest) {
  try {
    // Verify webhook signature if secret is configured
    const signature = request.headers.get('x-whop-signature')
    
    if (WHOP_WEBHOOK_SECRET && signature) {
      // TODO: Implement Whop signature verification
      // Whop uses HMAC-SHA256 signature verification
      // Reference: https://whop.com/api/webhooks
      const isValid = await verifyWhopSignature(signature, request, WHOP_WEBHOOK_SECRET)
      if (!isValid) {
        console.error('❌ Invalid Whop webhook signature')
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
      }
    }

    const body = await request.json()
    console.log('📥 Whop webhook received:', JSON.stringify(body, null, 2))

    // Handle different Whop event types
    const event = body.event || body.type
    
    // Whop events we care about: payment_succeeded (primary), payment_created
    const validEvents = [
      'payment_created',
      'payment_succeeded',
      'payment_failed',
      'payment_pending',
      'invoice_paid',
      'membership_activated',
      'membership_deactivated',
      // Dot notation (Whop sends these)
      'payment.created',
      'payment.succeeded',
      'payment.failed',
      'payment.pending',
      'invoice.paid',
      'membership.activated',
      'membership.deactivated',
    ]
    
    // Only process successful payments for account creation
    const successEvents = ['payment_succeeded', 'invoice_paid', 'membership_activated', 'payment.succeeded', 'invoice.paid', 'membership.activated']
    
    if (!validEvents.includes(event)) {
      console.log('Ignoring Whop event type:', event)
      return NextResponse.json({ received: true, ignored: true, event })
    }
    
    // For payment_created or payment_pending, just acknowledge
    if (event === 'payment_created' || event === 'payment_pending' || event === 'payment.created' || event === 'payment.pending') {
      console.log('Payment in progress, acknowledging:', event)
      return NextResponse.json({ received: true, status: 'acknowledged', event })
    }
    
    // For payment_failed, just acknowledge
    if (event === 'payment_failed' || event === 'payment.failed') {
      console.log('Payment failed, acknowledging:', event)
      return NextResponse.json({ received: true, status: 'payment_failed', event })
    }

    // Extract payment data from Whop payload
    const paymentData = body.data || body
    const {
      id: paymentId,
      email,
      status,
      customer,
      user,
      product,
      amount,
      currency,
      metadata,
      created_at,
      membership,
    } = paymentData
    
    // Whop transaction ID for reference
    const whopTransactionId = paymentId || body.id || `whop_${Date.now()}`

    // Get customer email - try multiple Whop payload locations
    let customerEmail = (
      email || 
      customer?.email || 
      user?.email ||
      membership?.user?.email ||
      body.user?.email
    )?.toLowerCase()?.trim()
    
    // If no email found and we have a membership/user ID, fetch from Whop API
    const membershipId = membership?.id || body.membership_id || customer?.id || user?.id
    if (!customerEmail && membershipId && WHOP_API_KEY) {
      const whopMember = await fetchWhopMember(membershipId)
      if (whopMember?.email) {
        customerEmail = whopMember.email.toLowerCase().trim()
        console.log('Fetched email from Whop API:', customerEmail)
      }
    }

    // Get customer name - try multiple locations including billing_address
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

    // Get payment amount - Whop sends in dollars (not cents)
    const paymentAmount = amount || paymentData.total || paymentData.subtotal || paymentData.usd_total || paymentData.amount_cents / 100 || 0

    // Get payment reference (store Whop transaction ID)
    const paymentReference = whopTransactionId

    // Get referral code if provided
    const referralCode = metadata?.referral_code || metadata?.referralCode || body.referral_code

    // Validate that this is for our course product
    if (WHOP_PRODUCT_ID && product?.id && product.id !== WHOP_PRODUCT_ID) {
      console.log('Ignoring purchase for different product:', product?.id)
      return NextResponse.json({ received: true, ignored: true, reason: 'Different product' })
    }

    if (!customerEmail) {
      console.error('No email in Whop payment data')
      return NextResponse.json(
        { error: 'Missing email in payment data' },
        { status: 400 }
      )
    }

    console.log('✅ Processing Whop payment:', {
      email: customerEmail,
      name: customerName,
      amount: paymentAmount,
      reference: paymentReference,
    })

    // Check if user already exists
    const { data: existingUser } = await (supabaseAdmin.from('User') as any)
      .select('*')
      .eq('email', customerEmail)
      .single()

    let userRecord = existingUser
    let autoPassword: string | null = null
    let isNewUser = false

    if (userRecord) {
      // User exists - update payment status
      console.log('Existing user found, updating payment status:', customerEmail)
      
      const { data: updatedUser } = await (supabaseAdmin.from('User') as any)
        .update({
          updatedAt: new Date().toISOString(),
        })
        .eq('id', userRecord.id)
        .select()
        .single()
      
      userRecord = updatedUser
    } else {
      // Create new user with auto-generated password
      isNewUser = true
      autoPassword = generateAutoPassword()
      const hashedPassword = await hashPassword(autoPassword)

      console.log('Creating new user from Whop purchase:', customerEmail)

      // Generate serial student ID (SLCA/A26/00100 format)
      const serialId = await generateStudentSerialId()
      console.log('Generated student serial ID:', serialId)

      const { data: newUser, error: createError } = await (supabaseAdmin.from('User') as any)
        .insert({
          id: generateId(),
          email: customerEmail,
          name: customerName,
          password: hashedPassword,
          role: 'STUDENT',
          serialId,
          mustChangePassword: true, // Force password change on first login
          emailVerified: new Date().toISOString(), // Auto-verify since they paid
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .select()
        .single()

      if (createError) {
        throw createError
      }
      userRecord = newUser
    }

    // Always use production domain for email links (never localhost)
    const envUrl = process.env.NEXTAUTH_URL || ''
    const baseUrl = envUrl.includes('localhost') || !envUrl ? 'https://section8landlordcourse.online' : envUrl
    const encodedEmail = encodeURIComponent(customerEmail)
    const encodedPassword = encodeURIComponent(autoPassword || '')
    const loginUrl = `${baseUrl}/auth/student-login?email=${encodedEmail}&password=${encodedPassword}`
    const coursePortalUrl = `${baseUrl}/dashboard`

    // Send welcome email with credentials (via Mailtrap)
    // Wrapped in try-catch to ensure webhook succeeds even if email fails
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
          console.log('✅ Welcome email sent to new student:', customerEmail, 'MessageId:', emailResult.messageId)
        } else {
          console.error('❌ Welcome email failed for:', customerEmail, 'Error:', emailResult.error)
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
          console.log('✅ Payment access email sent to existing user:', customerEmail, 'MessageId:', emailResult.messageId)
        } else {
          console.error('❌ Payment access email failed for:', customerEmail, 'Error:', emailResult.error)
        }
      }
    } catch (emailError) {
      // Log email error but don't fail the webhook - user is already created
      console.error('❌ Exception during email send for:', customerEmail, 'Error:', emailError)
      // Continue processing - don't throw
    }

    // Process referral if provided
    if (referralCode) {
      await processReferralFromPayment(userRecord.id, customerEmail, paymentAmount, referralCode)
    }

    // ── Attribution lookup ────────────────────────────────────────────────
    // Goal: recover the gclid that originated this purchase, deterministically.
    //
    // Whop preserves `metadata[*]` URL params into the webhook payload, so the
    // sales page embeds `metadata[s8_tid]=<token>` which we generated server-side
    // and stored in the `s8_tid` httpOnly cookie + AttributionMap row at landing.
    //
    // Strategies, in order of precision:
    //   1. Primary   : exact match on metadata.s8_tid (1:1, works in incognito)
    //   2. Secondary : exact match on metadata.visitor_id (legacy sales pages)
    //   3. Fallback  : customer email (covers cross-device completion)
    //   4. Last resort: most-recent-gclid-in-2-hours heuristic (cross-attribution risk)
    let webhookGclid: string | null = null
    let visitorId: string | null = null
    let attributionTid: string | null = null
    let attributionSource: 'tid' | 'visitor_id' | 'email' | 'heuristic' | 'none' = 'none'
    let attributionRow: any = null

    const s8Tid = metadata?.s8_tid || metadata?.s8Tid || null
    const metadataVisitorId = metadata?.visitor_id || metadata?.visitorId || null

    // Strategy 1: deterministic lookup by tid (primary)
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
        console.log('✅ [attribution] matched by tid:', { tid: s8Tid, gclid: webhookGclid })
      } else {
        console.log('⚠️ [attribution] tid present in metadata but no DB row:', s8Tid)
      }
    }

    // Strategy 2: visitor_id (legacy callers)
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
        console.log('✅ [attribution] matched by metadata.visitor_id:', { visitorId, gclid: webhookGclid })
      }
    }

    // Strategy 3: email fallback (cross-device scenarios)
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
        console.log('✅ [attribution] matched by email fallback:', { email: customerEmail, gclid: webhookGclid })
      }
    }

    // Strategy 4: last-resort heuristic (retained for legacy traffic only)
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
        console.warn('⚠️ [attribution] falling back to 2-hour heuristic — cross-attribution risk:', {
          gclid: webhookGclid,
          tid: attributionTid,
        })
      } else {
        console.log('⚠️ [attribution] no match found via any strategy')
      }
    }

    // Mirror the selected utm* fields from the attribution row for downstream consumers
    const recentAttribution = attributionRow ? { data: attributionRow } : null

    // Record sale for tracking
    await recordSale({
      userId: userRecord.id,
      customerEmail: customerEmail,
      customerName: customerName,
      amount: paymentAmount,
      paymentId: paymentReference,
      referralCode,
      priceType: metadata?.price_type || metadata?.plan_type,
      utmSource: recentAttribution?.data?.utmSource || metadata?.utm_source,
      utmMedium: recentAttribution?.data?.utmMedium || metadata?.utm_medium,
      utmCampaign: recentAttribution?.data?.utmCampaign || metadata?.utm_campaign,
      visitorId: visitorId || undefined,
      sessionId: metadata?.session_id || body.session_id,
    })

    // Mark the attribution row as converted and stamp the canonical Whop order ID.
    // `whopOrderId` becomes the `transaction_id` used on BOTH server-side
    // (Measurement Protocol) and client-side (gtag on thank-you page) so Google Ads
    // deduplicates the two signals into a single conversion.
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
      // Fallback path when we only matched via visitor_id heuristic without a row reference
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
      console.log('✅ AttributionMap converted (by visitorId):', visitorId)
    }

    // Send Google Ads conversion (server-side) with gclid.
    // transactionId = Whop payment ID = the dedup key shared with client-side gtag.
    await sendGoogleAdsConversion({
      email: customerEmail,
      amount: paymentAmount,
      transactionId: paymentReference,
      visitorId: visitorId || undefined,
      gclid: webhookGclid || undefined,
    })

    console.log('✅ Whop payment processed successfully for:', customerEmail)

    return NextResponse.json({
      success: true,
      userId: userRecord.id,
      isNewUser,
      message: isNewUser 
        ? 'User created and welcome email sent via Mailtrap' 
        : 'Existing user payment status updated',
    })

  } catch (error) {
    console.error('❌ Error processing Whop webhook:', error)
    return NextResponse.json(
      { error: 'Failed to process payment webhook' },
      { status: 500 }
    )
  }
}

/**
 * Verify Whop webhook signature
 * Whop uses HMAC-SHA256 for webhook verification
 */
async function verifyWhopSignature(
  signature: string,
  request: NextRequest,
  secret: string
): Promise<boolean> {
  try {
    // Whop signature verification implementation
    // Reference: https://whop.com/api/webhooks
    
    const body = await request.text()
    const crypto = await import('crypto')
    
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex')
    
    // Use timing-safe comparison with Uint8Array
    const signatureBuf = new Uint8Array(Buffer.from(signature, 'hex'))
    const expectedBuf = new Uint8Array(Buffer.from(expectedSignature, 'hex'))
    
    if (signatureBuf.length !== expectedBuf.length) {
      return false
    }
    
    return crypto.timingSafeEqual(signatureBuf, expectedBuf)
  } catch (error) {
    console.error('Error verifying Whop signature:', error)
    return false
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

    // Update referrer's settings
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

  // Update user's referral settings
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
  }
}

/**
 * Send Google Ads conversion (server-side)
 * Uses Google Ads Conversion API with gclid for enhanced attribution
 */
async function sendGoogleAdsConversion(data: {
  email: string
  amount: number
  transactionId: string
  visitorId?: string
  gclid?: string
}) {
  try {
    const GOOGLE_ADS_CONVERSION_ID = process.env.GOOGLE_ADS_CONVERSION_ID || 'AW-18050114530'
    const GOOGLE_ADS_CONVERSION_LABEL = process.env.GOOGLE_ADS_CONVERSION_LABEL || '9guaCN-19ZEcEOLH-55D'
    const GOOGLE_ADS_API_TOKEN = process.env.GOOGLE_ADS_API_TOKEN
    
    // Try to find gclid from attribution map if not provided
    let gclid = data.gclid
    if (!gclid && data.visitorId) {
      const attribution = await (supabaseAdmin.from('AttributionMap') as any)
        .select('gclid')
        .eq('visitorId', data.visitorId)
        .order('createdAt', { ascending: false })
        .limit(1)
        .single()
      
      if (attribution?.data?.gclid) {
        gclid = attribution.data.gclid
        console.log('🔍 Found gclid from AttributionMap:', gclid)
      }
    }

    console.log('📊 Sending Google Ads conversion:', {
      email: data.email,
      amount: data.amount,
      transactionId: data.transactionId,
      gclid: gclid || 'not found',
      conversionId: GOOGLE_ADS_CONVERSION_ID,
      conversionLabel: GOOGLE_ADS_CONVERSION_LABEL,
    })

    // Method 1: Google Ads Conversion API (if token available)
    if (GOOGLE_ADS_API_TOKEN && gclid) {
      try {
        // Google Ads Click Conversion API
        // Reference: https://developers.google.com/google-ads/api/docs/conversions/upload-clicks
        const conversionDate = new Date().toISOString().replace(/T/, ' ').replace(/\.\d+Z$/, '+00:00')
        
        const payload = {
          conversions: [{
            gclid: gclid,
            conversion_action: `customers/${GOOGLE_ADS_CONVERSION_ID}/conversionActions/${GOOGLE_ADS_CONVERSION_LABEL}`,
            conversion_date_time: conversionDate,
            conversion_value: data.amount,
            currency_code: 'USD',
            order_id: data.transactionId,
          }],
          partial_failure: true,
        }
        
        // Note: This requires OAuth2 authentication with Google Ads API
        // For now, we log and rely on client-side conversion from thank you page
        console.log('📊 Google Ads API payload (ready for OAuth2):', payload)
      } catch (apiError) {
        console.error('Error preparing Google Ads API call:', apiError)
      }
    }

    // Method 2: Google Ads Measurement Protocol (server-to-server with gclid)
    // This works without OAuth by using the conversion linker
    if (gclid) {
      try {
        const measurementUrl = `https://www.googleadservices.com/pagead/conversion/${GOOGLE_ADS_CONVERSION_ID}/?label=${GOOGLE_ADS_CONVERSION_LABEL}&value=${data.amount}&currency_code=USD&gclid=${encodeURIComponent(gclid)}&oid=${encodeURIComponent(data.transactionId)}&guid=ON&script=0`
        
        // Fire and forget - don't await to avoid blocking
        fetch(measurementUrl).catch(err => {
          console.log('Google Ads measurement protocol (non-blocking):', err.message)
        })
        
        console.log('📊 Fired Google Ads measurement protocol with gclid')
      } catch (measureError) {
        console.log('Measurement protocol error (non-blocking):', measureError)
      }
    }

    console.log('✅ Google Ads conversion processing complete:', {
      transactionId: data.transactionId,
      gclid: gclid || 'not available',
      amount: data.amount,
    })
  } catch (error) {
    console.error('Error in sendGoogleAdsConversion:', error)
    // Don't throw - we don't want to fail webhook processing
  }
}

// Handle GET requests (for webhook verification)
export async function GET(request: NextRequest) {
  const challenge = request.nextUrl.searchParams.get('challenge')
  if (challenge) {
    return NextResponse.json({ challenge })
  }
  return NextResponse.json({ status: 'Whop webhook endpoint active', timestamp: new Date().toISOString() })
}

/**
 * Fetch member details from Whop API using admin key
 * This is used when webhook doesn't include email directly
 */
async function fetchWhopMember(membershipId: string): Promise<{ email: string; name?: string } | null> {
  try {
    if (!WHOP_API_KEY) {
      console.log('⚠️ WHOP_API_KEY not configured, cannot fetch member details')
      return null
    }

    // Whop API endpoint for fetching membership details
    const response = await fetch(`https://api.whop.com/api/v5/memberships/${membershipId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${WHOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      console.error('Failed to fetch Whop member:', response.status, await response.text())
      return null
    }

    const data = await response.json()
    
    // Extract email and name from the response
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
