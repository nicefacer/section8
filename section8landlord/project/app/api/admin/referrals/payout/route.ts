import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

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
    const { data: updatedEarnings, error: updateError } = await (supabaseAdmin
      .from('ReferralEarning') as any)
      .update({
        status: 'PAID',
        paidAt: new Date().toISOString(),
        paymentMethod: paymentMethod || 'Manual',
        paymentReference: paymentReference || null,
      })
      .in('id', earningIds)
      .eq('status', 'PENDING')
      .select()

    if (updateError) throw updateError

    // Update user referral settings for each earning
    for (const earningId of earningIds) {
      const { data: earning } = await supabaseAdmin
        .from('ReferralEarning')
        .select('userId, amount')
        .eq('id', earningId)
        .single() as { data: { userId: string; amount: number } | null }

      if (earning) {
        // Get current settings
        const { data: settings } = await supabaseAdmin
          .from('UserReferralSettings')
          .select('pendingEarnings, paidEarnings')
          .eq('userId', earning.userId)
          .single() as { data: { pendingEarnings: number; paidEarnings: number } | null }

        if (settings) {
          await (supabaseAdmin
            .from('UserReferralSettings') as any)
            .update({
              pendingEarnings: Math.max(0, (settings.pendingEarnings || 0) - earning.amount),
              paidEarnings: (settings.paidEarnings || 0) + earning.amount,
            })
            .eq('userId', earning.userId)
        }
      }
    }

    return NextResponse.json({
      success: true,
      updated: updatedEarnings?.length || 0,
    })
  } catch (error) {
    console.error('Error processing payout:', error)
    return NextResponse.json(
      { error: 'Failed to process payout' },
      { status: 500 }
    )
  }
}
