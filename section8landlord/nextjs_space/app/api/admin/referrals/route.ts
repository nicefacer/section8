import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

// GET /api/admin/referrals - Get all referrals with relationships and earnings
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const userId = searchParams.get('userId')
    const level = searchParams.get('level')

    // Build filter
    const where: any = {}
    if (status) where.status = status
    if (userId) where.referrerId = userId
    if (level) where.level = parseInt(level)

    // Get all referrals with full relationships
    const referrals = await prisma.referral.findMany({
      where,
      include: {
        referrer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        referredUser: {
          select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
          },
        },
        parentReferral: {
          select: {
            id: true,
            referralCode: true,
            referrer: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        childReferrals: {
          select: {
            id: true,
            referralCode: true,
            status: true,
            level: true,
          },
        },
        earnings: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Get summary statistics
    const stats = await prisma.referral.groupBy({
      by: ['status'],
      _count: true,
      _sum: {
        paymentAmount: true,
      },
    })

    const earningsStats = await prisma.referralEarning.groupBy({
      by: ['status'],
      _sum: {
        amount: true,
      },
      _count: true,
    })

    // Get top referrers
    const topReferrers = await prisma.user.findMany({
      where: {
        referrals: {
          some: {},
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        referralSettings: true,
        _count: {
          select: {
            referrals: true,
          },
        },
      },
      orderBy: {
        referrals: {
          _count: 'desc',
        },
      },
      take: 20,
    })

    return NextResponse.json({
      referrals,
      stats: {
        referralStats: stats,
        earningsStats,
        topReferrers,
      },
    })
  } catch (error) {
    console.error('Error fetching referrals:', error)
    return NextResponse.json(
      { error: 'Failed to fetch referrals' },
      { status: 500 }
    )
  }
}
