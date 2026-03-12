import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { sendMailtrapEmail } from '@/lib/mailtrap-client'
import { formatCurrency } from '@/lib/deal-engine-calculations'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// GET /api/cron/deal-alerts
// Processes active search alerts: finds matching new properties and emails users
// Protect with CRON_SECRET in production
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('🔔 Starting deal alert processing...')

    // Get all active search alerts
    const { data: alerts, error: alertError } = await (supabaseAdmin.from('DealEngineSearchAlert') as any)
      .select('*, user:User(id, email, name)')
      .eq('isActive', true)

    if (alertError || !alerts) {
      console.error('Failed to fetch alerts:', alertError)
      return NextResponse.json({ error: 'Failed to fetch alerts' }, { status: 500 })
    }

    let processed = 0
    let emailsSent = 0
    const errors: string[] = []

    for (const alert of alerts) {
      try {
        // Check frequency - skip if not due
        if (alert.lastSent) {
          const lastSent = new Date(alert.lastSent)
          const now = new Date()
          const hoursSinceLast = (now.getTime() - lastSent.getTime()) / (1000 * 60 * 60)

          if (alert.frequency === 'daily' && hoursSinceLast < 24) continue
          if (alert.frequency === 'weekly' && hoursSinceLast < 168) continue
          // 'realtime' always proceeds
        }

        const criteria = alert.criteria || {}

        // Build query for matching properties added since last alert
        let query = (supabaseAdmin.from('DealEngineProperty') as any)
          .select('*')
          .eq('status', 'active')

        if (alert.lastSent) {
          query = query.gte('createdAt', alert.lastSent)
        }

        if (criteria.state) query = query.eq('address->>state', criteria.state)
        if (criteria.city) query = query.ilike('address->>city', `%${criteria.city}%`)
        if (criteria.zip) query = query.eq('address->>zip', criteria.zip)
        if (criteria.priceMin) query = query.gte('listPrice', criteria.priceMin)
        if (criteria.priceMax) query = query.lte('listPrice', criteria.priceMax)
        if (criteria.bedsMin) query = query.gte('beds', criteria.bedsMin)

        query = query.order('createdAt', { ascending: false }).limit(10)

        const { data: properties } = await query

        if (!properties || properties.length === 0) {
          processed++
          continue
        }

        // Persist alert matches as saved deals for this user.
        const userId = alert.user?.id
        if (userId) {
          const propertyIds = properties.map((p: any) => p.id)
          const { data: existingSaved } = await (supabaseAdmin.from('DealEngineSavedDeal') as any)
            .select('propertyId')
            .eq('userId', userId)
            .in('propertyId', propertyIds)

          const existingIds = new Set((existingSaved || []).map((d: any) => d.propertyId))
          const now = new Date().toISOString()
          const rowsToInsert = propertyIds
            .filter((id: string) => !existingIds.has(id))
            .map((propertyId: string) => ({
              id: generateId(),
              userId,
              propertyId,
              status: 'watching',
              notes: `Matched alert: ${alert.name || 'Search Alert'}`,
              createdAt: now,
              updatedAt: now,
            }))

          if (rowsToInsert.length > 0) {
            await (supabaseAdmin.from('DealEngineSavedDeal') as any).insert(rowsToInsert)
          }
        }

        // Send email notification
        const userEmail = alert.user?.email
        const userName = alert.user?.name || 'Investor'

        if (!userEmail) {
          processed++
          continue
        }

        const alertName = alert.name || 'Your Search Alert'
        const propertyList = properties.slice(0, 5).map((p: any) => {
          const addr = p.address || {}
          return `<tr>
            <td style="padding:8px;border-bottom:1px solid #eee;">${addr.street || 'N/A'}, ${addr.city || ''}, ${addr.state || ''}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;font-weight:bold;color:#059669;">${formatCurrency(p.listPrice)}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${p.beds || '-'}bd / ${p.baths || '-'}ba</td>
          </tr>`
        }).join('')

        const emailHtml = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
            <div style="background:#1e40af;color:white;padding:20px;border-radius:8px 8px 0 0;">
              <h2 style="margin:0;">🔔 ${properties.length} New Deal${properties.length > 1 ? 's' : ''} Found!</h2>
              <p style="margin:4px 0 0;opacity:0.9;">${alertName}</p>
            </div>
            <div style="padding:20px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 8px 8px;">
              <p>Hi ${userName},</p>
              <p>We found <strong>${properties.length} new properties</strong> matching your search criteria:</p>
              <table style="width:100%;border-collapse:collapse;margin:16px 0;">
                <thead>
                  <tr style="background:#f9fafb;">
                    <th style="padding:8px;text-align:left;border-bottom:2px solid #e5e7eb;">Address</th>
                    <th style="padding:8px;text-align:right;border-bottom:2px solid #e5e7eb;">Price</th>
                    <th style="padding:8px;text-align:center;border-bottom:2px solid #e5e7eb;">Beds/Baths</th>
                  </tr>
                </thead>
                <tbody>${propertyList}</tbody>
              </table>
              ${properties.length > 5 ? `<p style="color:#6b7280;font-size:14px;">+ ${properties.length - 5} more properties</p>` : ''}
              <a href="${process.env.NEXTAUTH_URL || 'https://section8landlordmastery.com'}/deal-engine" 
                 style="display:inline-block;background:#1e40af;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin-top:12px;">
                View All Deals →
              </a>
              <p style="color:#9ca3af;font-size:12px;margin-top:20px;">
                You're receiving this because you have an active search alert "${alertName}".
                Log in to manage your alerts.
              </p>
            </div>
          </div>
        `

        await sendMailtrapEmail({
          to: userEmail,
          subject: `🔔 ${properties.length} New Section 8 Deal${properties.length > 1 ? 's' : ''} Match Your Criteria`,
          html: emailHtml,
          category: 'deal-alert',
        })

        emailsSent++

        // Update lastSent timestamp
        await (supabaseAdmin.from('DealEngineSearchAlert') as any)
          .update({ lastSent: new Date().toISOString() })
          .eq('id', alert.id)

        processed++
      } catch (err) {
        errors.push(`Alert ${alert.id}: ${err instanceof Error ? err.message : 'Unknown error'}`)
        processed++
      }
    }

    console.log(`✅ Deal alerts complete: ${processed} processed, ${emailsSent} emails sent`)

    return NextResponse.json({
      success: true,
      processed,
      emailsSent,
      totalAlerts: alerts.length,
      errors,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('❌ Deal alert cron failed:', error)
    return NextResponse.json({ error: 'Failed to process deal alerts' }, { status: 500 })
  }
}
