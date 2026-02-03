import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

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

    // Build query
    let query = supabaseAdmin
      .from('Referral')
      .select(`
        *,
        referrer:User!referrerId (id, name, email),
        referredUser:User!referredUserId (id, name, email, createdAt),
        parentReferral:Referral!parentReferralId (
          id,
          referralCode,
          referrer:User!referrerId (name, email)
        ),
        childReferrals:Referral!parentReferralId (id, referralCode, status, level),
        earnings:ReferralEarning (
          *,
          user:User!userId (id, name, email)
        )
      `)
      .order('createdAt', { ascending: false })

    if (status) query = query.eq('status', status)
    if (userId) query = query.eq('referrerId', userId)
    if (level) query = query.eq('level', parseInt(level))

    const { data: referrals, error: referralsError } = await query as { data: any[] | null; error: any }

    if (referralsError) throw referralsError

    // Get summary statistics - referral stats by status
    const { data: allReferrals } = await supabaseAdmin
      .from('Referral')
      .select('status, paymentAmount') as { data: { status: string; paymentAmount: number }[] | null }

    const referralStats = (allReferrals || []).reduce((acc: any[], ref: any) => {
      const existing = acc.find(s => s.status === ref.status)
      if (existing) {
        existing._count++
        existing._sum.paymentAmount = (existing._sum.paymentAmount || 0) + (ref.paymentAmount || 0)
      } else {
        acc.push({
          status: ref.status,
          _count: 1,
          _sum: { paymentAmount: ref.paymentAmount || 0 }
        })
      }
      return acc
    }, [])

    // Get earnings stats by status
    const { data: allEarnings } = await supabaseAdmin
      .from('ReferralEarning')
      .select('status, amount') as { data: { status: string; amount: number }[] | null }

    const earningsStats = (allEarnings || []).reduce((acc: any[], earning: any) => {
      const existing = acc.find(s => s.status === earning.status)
      if (existing) {
        existing._count++
        existing._sum.amount = (existing._sum.amount || 0) + (earning.amount || 0)
      } else {
        acc.push({
          status: earning.status,
          _count: 1,
          _sum: { amount: earning.amount || 0 }
        })
      }
      return acc
    }, [])

    // Get top referrers
    const { data: usersWithReferrals } = await supabaseAdmin
      .from('User')
      .select(`
        id, name, email,
        referralSettings:UserReferralSettings (*)
      `) as { data: any[] | null }

    // Count referrals for each user
    const topReferrers = await Promise.all(
      (usersWithReferrals || []).map(async (user: any) => {
        const { count } = await supabaseAdmin
          .from('Referral')
          .select('id', { count: 'exact', head: true })
          .eq('referrerId', user.id)
        return {
          ...user,
          _count: { referrals: count || 0 }
        }
      })
    )

    // Filter and sort top referrers
    const sortedTopReferrers = topReferrers
      .filter(u => u._count.referrals > 0)
      .sort((a, b) => b._count.referrals - a._count.referrals)
      .slice(0, 20)

    return NextResponse.json({
      referrals: referrals || [],
      stats: {
        referralStats,
        earningsStats,
        topReferrers: sortedTopReferrers,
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
