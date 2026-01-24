import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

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
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      )
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password, // Make sure to hash this in production!
        name,
      },
    })

    // Create user's referral settings
    const userReferralCode = `REF${Math.random().toString(36).substring(2, 10).toUpperCase()}`
    await prisma.userReferralSettings.create({
      data: {
        userId: user.id,
        referralCode: userReferralCode,
      },
    })

    // If they came via a referral, update or create the referral record
    if (referralCode) {
      // Find referrer by their referral code
      const referrerSettings = await prisma.userReferralSettings.findUnique({
        where: { referralCode },
      })

      if (referrerSettings) {
        // Check if referral already exists
        const existingReferral = await prisma.referral.findFirst({
          where: {
            referrerId: referrerSettings.userId,
            referredEmail: email.toLowerCase(),
          },
        })

        if (existingReferral) {
          // Update existing referral
          await prisma.referral.update({
            where: { id: existingReferral.id },
            data: {
              referredUserId: user.id,
              referredName: name,
              registeredAt: new Date(),
            },
          })
        } else {
          // Create new referral
          const newReferralCode = `REF${Math.random().toString(36).substring(2, 12).toUpperCase()}`
          
          await prisma.referral.create({
            data: {
              referrerId: referrerSettings.userId,
              referredUserId: user.id,
              referredEmail: email.toLowerCase(),
              referredName: name,
              referralCode: newReferralCode,
              level: 1,
              registeredAt: new Date(),
              status: 'PENDING',
            },
          })

          // Update referrer's stats
          await prisma.userReferralSettings.update({
            where: { userId: referrerSettings.userId },
            data: {
              totalReferrals: { increment: 1 },
              pendingReferrals: { increment: 1 },
            },
          })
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
    const level1Referral = await prisma.referral.findFirst({
      where: {
        referredUserId: level1ReferrerId,
        status: 'PAID',
      },
    })

    if (level1Referral) {
      // Create Level 2 referral
      const level2Code = `REF${Math.random().toString(36).substring(2, 12).toUpperCase()}`
      
      const level2Ref = await prisma.referral.create({
        data: {
          referrerId: level1Referral.referrerId,
          referredUserId: newUserId,
          referredEmail: email,
          referredName: name,
          referralCode: level2Code,
          level: 2,
          parentReferralId: level1Referral.id,
          registeredAt: new Date(),
          status: 'PENDING',
        },
      })

      // Find if Level 2 referrer was referred by someone (Level 3)
      const level2Referral = await prisma.referral.findFirst({
        where: {
          referredUserId: level1Referral.referrerId,
          status: 'PAID',
        },
      })

      if (level2Referral) {
        // Create Level 3 referral
        const level3Code = `REF${Math.random().toString(36).substring(2, 12).toUpperCase()}`
        
        await prisma.referral.create({
          data: {
            referrerId: level2Referral.referrerId,
            referredUserId: newUserId,
            referredEmail: email,
            referredName: name,
            referralCode: level3Code,
            level: 3,
            parentReferralId: level2Ref.id,
            registeredAt: new Date(),
            status: 'PENDING',
          },
        })
      }
    }
  } catch (error) {
    console.error('Error creating multi-level referrals:', error)
  }
}
