import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { calculateProfitability } from '@/lib/deal-engine-calculations'

export const dynamic = 'force-dynamic'

// POST /api/deal-engine/analyze - Analyze deal profitability
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { propertyId, assumptions } = body

    if (!assumptions || !assumptions.purchasePrice) {
      return NextResponse.json({ error: 'Missing calculator assumptions' }, { status: 400 })
    }

    // If propertyId provided, fetch the property to get list price
    let listPrice = assumptions.purchasePrice
    if (propertyId) {
      const { data: property } = await (supabaseAdmin.from('DealEngineProperty') as any)
        .select('listPrice')
        .eq('id', propertyId)
        .single()

      if (property) {
        listPrice = property.listPrice
      }
    }

    // Calculate metrics
    const metrics = calculateProfitability(listPrice, assumptions)

    // Return recommendation based on grade
    const recommendations: Record<string, string> = {
      'A+': 'Exceptional deal - significantly exceeds target returns. Strong buy signal.',
      'A': 'Strong deal - exceeds target returns with healthy cash flow.',
      'B': 'Solid deal - meets minimum investment criteria. Worth considering.',
      'C': 'Marginal deal - thin margins. Proceed with caution.',
      'D': 'Poor deal - does not meet investment criteria. Consider passing.',
    }

    return NextResponse.json({
      metrics,
      grade: metrics.dealGrade,
      score: metrics.dealScore,
      recommendation: recommendations[metrics.dealGrade] || 'Unable to grade deal.',
    })
  } catch (error) {
    console.error('Error analyzing deal:', error)
    return NextResponse.json({ error: 'Failed to analyze deal' }, { status: 500 })
  }
}
