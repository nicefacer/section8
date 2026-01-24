import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

// POST /api/admin/referrals/payout - Mark earnings as paid
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { earningIds, paymentMethod, paymentReference } = body

    if (!earningIds || !Array.isArray(earningIds) || earningIds.length === 0) {
      return NextResponse.json(
        { error: 'earningIds array is required' },
        { status: 400 }
      )
    }

    // Update earnings to paid
    const updated = await prisma.referralEarning.updateMany({
      where: {
        id: { in: earningIds },
        status: 'PENDING',
      },
      data: {
        status: 'PAID',
        paidAt: new Date(),
        paymentMethod: paymentMethod || 'Manual',
        paymentReference: paymentReference || null,
      },
    })

    // Update user referral settings
    for (const earningId of earningIds) {
      const earning = await prisma.referralEarning.findUnique({
        where: { id: earningId },
        select: { userId: true, amount: true },
      })

      if (earning) {
        await prisma.userReferralSettings.update({
          where: { userId: earning.userId },
          data: {
            pendingEarnings: { decrement: earning.amount },
            paidEarnings: { increment: earning.amount },
          },
        })
      }
    }

    return NextResponse.json({
      success: true,
      updated: updated.count,
    })
  } catch (error) {
    console.error('Error processing payout:', error)
    return NextResponse.json(
      { error: 'Failed to process payout' },
      { status: 500 }
    )
  }
}
