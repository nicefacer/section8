import { NextRequest, NextResponse } from 'next/server'
import { processSequenceEmails } from '@/lib/email-sequences'

/**
 * Email Sequence Cron Job
 * 
 * GET /api/cron/email-sequences
 * 
 * This endpoint should be called by a cron job (e.g., every hour)
 * to process pending email sequences.
 * 
 * Protect this endpoint with a secret key in production.
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 60 // Allow up to 60 seconds for processing

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret (important for security)
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('🕐 Starting email sequence processing...')

    const results = await processSequenceEmails()

    console.log('✅ Email sequence processing complete:', results)

    return NextResponse.json({
      success: true,
      processed: results.processed,
      errors: results.errors,
      timestamp: new Date().toISOString(),
    })

  } catch (error) {
    console.error('❌ Cron job failed:', error)
    return NextResponse.json(
      { error: 'Failed to process email sequences' },
      { status: 500 }
    )
  }
}
