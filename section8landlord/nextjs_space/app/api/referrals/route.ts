import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// GET /api/referrals - Get current user's referral data
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: user, error: userError } = await (supabaseAdmin.from('User') as any)
      .select('id')
      .eq('email', session.user.email)
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get or create user referral settings
    let { data: settings, error: settingsError } = await (supabaseAdmin.from('UserReferralSettings') as any)
      .select('*')
      .eq('userId', user.id)
      .single()

    if (settingsError || !settings) {
      // Generate unique referral code
      const referralCode = `REF${Math.random().toString(36).substring(2, 10).toUpperCase()}`
      
      const { data: newSettings, error: createError } = await (supabaseAdmin.from('UserReferralSettings') as any)
        .insert({
          id: generateId(),
          userId: user.id,
          referralCode,
          totalReferrals: 0,
          paidReferrals: 0,
          pendingReferrals: 0,
          totalEarnings: 0,
          pendingEarnings: 0,
          paidEarnings: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
        .select()
        .single()

      if (createError) {
        throw createError
      }
      settings = newSettings
    }

    // Get user's direct referrals (Level 1)
    const { data: level1Referrals } = await (supabaseAdmin.from('Referral') as any)
      .select(`
        *,
        referredUser:User!referredUserId(id, name, email, createdAt),
        earnings:ReferralEarning(*)
      `)
      .eq('referrerId', user.id)
      .eq('level', 1)
      .order('createdAt', { ascending: false })

    const level1Ids = (level1Referrals || []).map((r: any) => r.id)

    // Get Level 2 referrals (referrals from their referrals)
    const { data: level2Referrals } = level1Ids.length > 0 
      ? await (supabaseAdmin.from('Referral') as any)
          .select(`
            *,
            referredUser:User!referredUserId(id, name, email),
            parentReferral:Referral!parentReferralId(referredEmail, referredName),
            earnings:ReferralEarning(*)
          `)
          .in('parentReferralId', level1Ids)
          .eq('level', 2)
      : { data: [] }

    const level2Ids = (level2Referrals || []).map((r: any) => r.id)

    // Get Level 3 referrals
    const { data: level3Referrals } = level2Ids.length > 0
      ? await (supabaseAdmin.from('Referral') as any)
          .select(`
            *,
            referredUser:User!referredUserId(id, name, email),
            parentReferral:Referral!parentReferralId(referredEmail, referredName),
            earnings:ReferralEarning(*)
          `)
          .in('parentReferralId', level2Ids)
          .eq('level', 3)
      : { data: [] }

    // Get all earnings for this user
    const { data: allEarnings } = await (supabaseAdmin.from('ReferralEarning') as any)
      .select(`
        *,
        referral:Referral(referredEmail, referredName, level)
      `)
      .eq('userId', user.id)
      .order('createdAt', { ascending: false })

    return NextResponse.json({
      settings,
      referrals: {
        level1: level1Referrals || [],
        level2: level2Referrals || [],
        level3: level3Referrals || [],
      },
      earnings: allEarnings || [],
      stats: {
        totalReferrals: settings?.totalReferrals || 0,
        paidReferrals: settings?.paidReferrals || 0,
        pendingReferrals: settings?.pendingReferrals || 0,
        totalEarnings: settings?.totalEarnings || 0,
        pendingEarnings: settings?.pendingEarnings || 0,
        paidEarnings: settings?.paidEarnings || 0,
      },
    })
  } catch (error) {
    console.error('Error fetching referral data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch referral data' },
      { status: 500 }
    )
  }
}

// POST /api/referrals - Create a new referral
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: user, error: userError } = await (supabaseAdmin.from('User') as any)
      .select('id')
      .eq('email', session.user.email)
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const body = await request.json()
    const { referredEmail, referredName } = body

    if (!referredEmail) {
      return NextResponse.json(
        { error: 'referredEmail is required' },
        { status: 400 }
      )
    }

    // Check if email already referred
    const { data: existing } = await (supabaseAdmin.from('Referral') as any)
      .select('id')
      .eq('referrerId', user.id)
      .eq('referredEmail', referredEmail.toLowerCase())
      .limit(1)
      .single()

    if (existing) {
      return NextResponse.json(
        { error: 'You have already referred this email' },
        { status: 400 }
      )
    }

    // Generate unique referral code
    const referralCode = `REF${Math.random().toString(36).substring(2, 12).toUpperCase()}`

    // Create referral
    const { data: referral, error: createError } = await (supabaseAdmin.from('Referral') as any)
      .insert({
        id: generateId(),
        referrerId: user.id,
        referredEmail: referredEmail.toLowerCase(),
        referredName,
        referralCode,
        level: 1,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .select()
      .single()

    if (createError) {
      throw createError
    }

    // Update user settings - get current values first
    const { data: currentSettings } = await (supabaseAdmin.from('UserReferralSettings') as any)
      .select('totalReferrals, pendingReferrals')
      .eq('userId', user.id)
      .single()

    if (currentSettings) {
      await (supabaseAdmin.from('UserReferralSettings') as any)
        .update({
          totalReferrals: (currentSettings.totalReferrals || 0) + 1,
          pendingReferrals: (currentSettings.pendingReferrals || 0) + 1,
          updatedAt: new Date().toISOString(),
        })
        .eq('userId', user.id)
    }

    return NextResponse.json({ success: true, referral })
  } catch (error) {
    console.error('Error creating referral:', error)
    return NextResponse.json(
      { error: 'Failed to create referral' },
      { status: 500 }
    )
  }
}
