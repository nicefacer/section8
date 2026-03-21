import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { priceType } = await request.json()
    
    // Server-side payment link mapping (hidden from client)
    const paymentLinks: { [key: string]: string } = {
      'special': 'https://dodo.pe/paynow',
      'standard': 'https://dodo.pe/paynow',
      'cohort': 'https://dodo.pe/paynow',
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
