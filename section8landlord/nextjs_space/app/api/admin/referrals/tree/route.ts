import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

// GET /api/admin/referrals/tree - Get referral tree for visualization
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 })
    }

    // Get user's referral settings
    const userSettings = await prisma.userReferralSettings.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    if (!userSettings) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Build the referral tree
    const buildTree = async (referrerId: string, depth: number = 0): Promise<any> => {
      if (depth > 3) return null // Limit to 3 levels

      const referrals = await prisma.referral.findMany({
        where: { referrerId },
        include: {
          referredUser: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          earnings: {
            where: { userId: referrerId },
            select: {
              amount: true,
              percentage: true,
              status: true,
            },
          },
        },
      })

      const tree = await Promise.all(
        referrals.map(async (referral: any) => {
          let children = null
          if (referral.referredUserId && depth < 2) {
            children = await buildTree(referral.referredUserId, depth + 1)
          }

          return {
            id: referral.id,
            referralCode: referral.referralCode,
            level: depth + 1,
            status: referral.status,
            referredEmail: referral.referredEmail,
            referredName: referral.referredName,
            referredUser: referral.referredUser,
            paymentAmount: referral.paymentAmount,
            paidAt: referral.paidAt,
            earnings: referral.earnings,
            children,
          }
        })
      )

      return tree
    }

    const tree = await buildTree(userId)

    return NextResponse.json({
      user: userSettings.user,
      settings: {
        referralCode: userSettings.referralCode,
        totalReferrals: userSettings.totalReferrals,
        paidReferrals: userSettings.paidReferrals,
        pendingReferrals: userSettings.pendingReferrals,
        totalEarnings: userSettings.totalEarnings,
        pendingEarnings: userSettings.pendingEarnings,
        paidEarnings: userSettings.paidEarnings,
      },
      tree,
    })
  } catch (error) {
    console.error('Error fetching referral tree:', error)
    return NextResponse.json(
      { error: 'Failed to fetch referral tree' },
      { status: 500 }
    )
  }
}
