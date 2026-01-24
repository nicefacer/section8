import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

// GET /api/referrals - Get current user's referral data
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get or create user referral settings
    let settings = await prisma.userReferralSettings.findUnique({
      where: { userId: user.id },
    })

    if (!settings) {
      // Generate unique referral code
      const referralCode = `REF${Math.random().toString(36).substring(2, 10).toUpperCase()}`
      
      settings = await prisma.userReferralSettings.create({
        data: {
          userId: user.id,
          referralCode,
        },
      })
    }

    // Get user's direct referrals (Level 1)
    const level1Referrals = await prisma.referral.findMany({
      where: {
        referrerId: user.id,
        level: 1,
      },
      include: {
        referredUser: {
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
          },
        },
        earnings: {
          where: { userId: user.id },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Get Level 2 referrals (referrals from their referrals)
    const level2Referrals = await prisma.referral.findMany({
      where: {
        parentReferralId: { in: level1Referrals.map((r: any) => r.id) },
        level: 2,
      },
      include: {
        referredUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        parentReferral: {
          select: {
            referredEmail: true,
            referredName: true,
          },
        },
        earnings: {
          where: { userId: user.id },
        },
      },
    })

    // Get Level 3 referrals
    const level3Referrals = await prisma.referral.findMany({
      where: {
        parentReferralId: { in: level2Referrals.map((r: any) => r.id) },
        level: 3,
      },
      include: {
        referredUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        parentReferral: {
          select: {
            referredEmail: true,
            referredName: true,
          },
        },
        earnings: {
          where: { userId: user.id },
        },
      },
    })

    // Get all earnings for this user
    const allEarnings = await prisma.referralEarning.findMany({
      where: { userId: user.id },
      include: {
        referral: {
          select: {
            referredEmail: true,
            referredName: true,
            level: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({
      settings,
      referrals: {
        level1: level1Referrals,
        level2: level2Referrals,
        level3: level3Referrals,
      },
      earnings: allEarnings,
      stats: {
        totalReferrals: settings.totalReferrals,
        paidReferrals: settings.paidReferrals,
        pendingReferrals: settings.pendingReferrals,
        totalEarnings: settings.totalEarnings,
        pendingEarnings: settings.pendingEarnings,
        paidEarnings: settings.paidEarnings,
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

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    })

    if (!user) {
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
    const existing = await prisma.referral.findFirst({
      where: {
        referrerId: user.id,
        referredEmail: referredEmail.toLowerCase(),
      },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'You have already referred this email' },
        { status: 400 }
      )
    }

    // Generate unique referral code
    const referralCode = `REF${Math.random().toString(36).substring(2, 12).toUpperCase()}`

    // Create referral
    const referral = await prisma.referral.create({
      data: {
        referrerId: user.id,
        referredEmail: referredEmail.toLowerCase(),
        referredName,
        referralCode,
        level: 1,
      },
    })

    // Update user settings
    await prisma.userReferralSettings.update({
      where: { userId: user.id },
      data: {
        totalReferrals: { increment: 1 },
        pendingReferrals: { increment: 1 },
      },
    })

    return NextResponse.json({ success: true, referral })
  } catch (error) {
    console.error('Error creating referral:', error)
    return NextResponse.json(
      { error: 'Failed to create referral' },
      { status: 500 }
    )
  }
}
