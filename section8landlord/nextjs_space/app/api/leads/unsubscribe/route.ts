import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * Unsubscribe Endpoint
 * 
 * GET /api/leads/unsubscribe?email=xxx
 * 
 * Allows leads to unsubscribe from email sequences.
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return renderUnsubscribePage('error', 'Invalid unsubscribe link')
    }

    const normalizedEmail = decodeURIComponent(email).toLowerCase().trim()

    // Find the lead
    const { data: lead } = await supabaseAdmin
      .from('EmailLead' as any)
      .select('id, email, unsubscribed')
      .eq('email', normalizedEmail)
      .single() as { data: any }

    if (!lead) {
      return renderUnsubscribePage('error', 'Email not found')
    }

    if (lead.unsubscribed) {
      return renderUnsubscribePage('already', 'You have already been unsubscribed')
    }

    // Update lead as unsubscribed
    await (supabaseAdmin
      .from('EmailLead' as any) as any)
      .update({
        unsubscribed: true,
        unsubscribedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .eq('id', lead.id)

    // Pause all active sequences
    await (supabaseAdmin
      .from('LeadSequenceProgress' as any) as any)
      .update({
        status: 'paused',
        pausedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .eq('leadId', lead.id)
      .eq('status', 'active')

    console.log('✅ Lead unsubscribed:', normalizedEmail)

    return renderUnsubscribePage('success', 'You have been successfully unsubscribed')

  } catch (error) {
    console.error('❌ Unsubscribe error:', error)
    return renderUnsubscribePage('error', 'Something went wrong. Please try again.')
  }
}

function renderUnsubscribePage(status: string, message: string) {
  const statusConfig = {
    success: { icon: '✅', color: '#22c55e', title: 'Unsubscribed' },
    already: { icon: '📭', color: '#3b82f6', title: 'Already Unsubscribed' },
    error: { icon: '❌', color: '#ef4444', title: 'Error' },
  }

  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.error

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${config.title} - Section 8 Landlord Mastery</title>
      <style>
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0;
          padding: 20px;
        }
        .card {
          background: white;
          border-radius: 16px;
          padding: 40px;
          max-width: 500px;
          text-align: center;
          box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        }
        .icon {
          font-size: 64px;
          margin-bottom: 20px;
        }
        h1 {
          color: ${config.color};
          margin: 0 0 15px;
        }
        p {
          color: #64748b;
          font-size: 18px;
          line-height: 1.6;
        }
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
        }
        .footer p {
          font-size: 14px;
        }
        a {
          color: #2563eb;
          text-decoration: none;
        }
        a:hover {
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="icon">${config.icon}</div>
        <h1>${config.title}</h1>
        <p>${message}</p>
        ${status === 'success' ? `
          <p style="font-size: 14px; margin-top: 20px;">
            We're sorry to see you go. If you change your mind, you can always 
            <a href="/funnel/landing">re-subscribe here</a>.
          </p>
        ` : ''}
        <div class="footer">
          <p>© ${new Date().getFullYear()} Section 8 Landlord Mastery</p>
        </div>
      </div>
    </body>
    </html>
  `

  return new NextResponse(html, {
    headers: { 'Content-Type': 'text/html' },
  })
}
