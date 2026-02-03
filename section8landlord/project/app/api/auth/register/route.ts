import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

/**
 * POST /api/auth/register - Register a new user with referral tracking
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, name, referralCode } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const { data: existingUser } = await supabaseAdmin
      .from('User')
      .select('id')
      .eq('email', email.toLowerCase())
      .single() as { data: any; error?: any }

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      )
    }

    // Create user
    const userId = generateId()
    const { data: user, error: userError } = await (supabaseAdmin
      .from('User') as any)
      .insert({
        id: userId,
        email: email.toLowerCase(),
        password, // Make sure to hash this in production!
        name,
      })
      .select()
      .single() as { data: any; error?: any }

    if (userError) {
      console.error('Error creating user:', userError)
      return NextResponse.json(
        { error: 'Failed to create user' },
        { status: 500 }
      )
    }

    // Create user's referral settings
    const userReferralCode = `REF${Math.random().toString(36).substring(2, 10).toUpperCase()}`
    await (supabaseAdmin
      .from('UserReferralSettings') as any)
      .insert({
        id: generateId(),
        userId: user.id,
        referralCode: userReferralCode,
      })

    // If they came via a referral, update or create the referral record
    if (referralCode) {
      // Find referrer by their referral code
      const { data: referrerSettings } = await supabaseAdmin
        .from('UserReferralSettings')
        .select('*')
        .eq('referralCode', referralCode)
        .single() as { data: any; error?: any }

      if (referrerSettings) {
        // Check if referral already exists
        const { data: existingReferral } = await supabaseAdmin
          .from('Referral')
          .select('*')
          .eq('referrerId', referrerSettings.userId)
          .eq('referredEmail', email.toLowerCase())
          .single() as { data: any; error?: any }

        if (existingReferral) {
          // Update existing referral
          await (supabaseAdmin
            .from('Referral') as any)
            .update({
              referredUserId: user.id,
              referredName: name,
              registeredAt: new Date().toISOString(),
            })
            .eq('id', existingReferral.id)
        } else {
          // Create new referral
          const newReferralCode = `REF${Math.random().toString(36).substring(2, 12).toUpperCase()}`
          
          await (supabaseAdmin
            .from('Referral') as any)
            .insert({
              id: generateId(),
              referrerId: referrerSettings.userId,
              referredUserId: user.id,
              referredEmail: email.toLowerCase(),
              referredName: name,
              referralCode: newReferralCode,
              level: 1,
              registeredAt: new Date().toISOString(),
              status: 'PENDING',
            })

          // Update referrer's stats
          await (supabaseAdmin
            .from('UserReferralSettings') as any)
            .update({
              totalReferrals: referrerSettings.totalReferrals + 1,
              pendingReferrals: referrerSettings.pendingReferrals + 1,
            })
            .eq('userId', referrerSettings.userId)
        }

        // Now check if the referrer was also referred (for multi-level tracking)
        await createMultiLevelReferrals(referrerSettings.userId, user.id, email.toLowerCase(), name)
      }
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    console.error('Error registering user:', error)
    return NextResponse.json(
      { error: 'Failed to register user' },
      { status: 500 }
    )
  }
}

/**
 * Create Level 2 and Level 3 referral relationships
 */
async function createMultiLevelReferrals(
  level1ReferrerId: string,
  newUserId: string,
  email: string,
  name: string | undefined
) {
  try {
    // Find if Level 1 referrer was referred by someone (Level 2)
    const { data: level1Referral } = await supabaseAdmin
      .from('Referral')
      .select('*')
      .eq('referredUserId', level1ReferrerId)
      .eq('status', 'PAID')
      .single() as { data: any; error?: any }

    if (level1Referral) {
      // Create Level 2 referral
      const level2Code = `REF${Math.random().toString(36).substring(2, 12).toUpperCase()}`
      
      const { data: level2Ref } = await (supabaseAdmin
        .from('Referral') as any)
        .insert({
          id: generateId(),
          referrerId: level1Referral.referrerId,
          referredUserId: newUserId,
          referredEmail: email,
          referredName: name,
          referralCode: level2Code,
          level: 2,
          parentReferralId: level1Referral.id,
          registeredAt: new Date().toISOString(),
          status: 'PENDING',
        })
        .select()
        .single() as { data: any; error?: any }

      if (level2Ref) {
        // Find if Level 2 referrer was referred by someone (Level 3)
        const { data: level2Referral } = await supabaseAdmin
          .from('Referral')
          .select('*')
          .eq('referredUserId', level1Referral.referrerId)
          .eq('status', 'PAID')
          .single() as { data: any; error?: any }

        if (level2Referral) {
          // Create Level 3 referral
          const level3Code = `REF${Math.random().toString(36).substring(2, 12).toUpperCase()}`
          
          await (supabaseAdmin
            .from('Referral') as any)
            .insert({
              id: generateId(),
              referrerId: level2Referral.referrerId,
              referredUserId: newUserId,
              referredEmail: email,
              referredName: name,
              referralCode: level3Code,
              level: 3,
              parentReferralId: level2Ref.id,
              registeredAt: new Date().toISOString(),
              status: 'PENDING',
            })
        }
      }
    }
  } catch (error) {
    console.error('Error creating multi-level referrals:', error)
  }
}
