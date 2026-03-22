import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { priceType } = await request.json()
    
    // Server-side payment link mapping (hidden from client)
    const paymentLinks: { [key: string]: string } = {
      'special': process.env.PAYMENT_LINK_SPECIAL || 'https://dodo.pe/section8coursenow',
      'standard': process.env.PAYMENT_LINK_STANDARD || 'https://dodo.pe/section8course',
      'cohort': process.env.PAYMENT_LINK_COHORT || 'https://dodo.pe/section8coursenow',
    }

    const paymentUrl = paymentLinks[priceType] || paymentLinks['standard']

    // Return the payment URL
    return NextResponse.json({ 
      url: paymentUrl,
      success: true 
    })

  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request', success: false },
      { status: 400 }
    )
  }
}
