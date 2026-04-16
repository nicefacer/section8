import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

/**
 * Secure payment link API
 * Returns the Whop checkout URL from environment variable
 * This keeps the actual payment URL hidden from client-side code
 * Users cannot inspect or hover to see the payment destination
 */
export async function GET() {
  // Read payment link from server environment (never exposed to client)
  const paymentLink = process.env.PAYMENT_LINK_STANDARD
  
  if (!paymentLink) {
    console.error('PAYMENT_LINK_STANDARD not set in environment')
    return NextResponse.json({ error: 'Payment link not configured' }, { status: 500 })
  }
  
  return NextResponse.json({ paymentLink })
}
