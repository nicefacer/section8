import { NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params

    // Fetch certificate with user data
    const { data: certificate, error } = await supabaseAdmin
      .from('Certificate')
      .select('*, user:User(name, email)')
      .eq('verificationCode', code)
      .single() as { data: any; error?: any }

    if (error || !certificate) {
      return NextResponse.json(
        { error: 'Certificate not found' },
        { status: 404 }
      )
    }

    if (!certificate.isActive) {
      return NextResponse.json(
        { error: 'Certificate is not active' },
        { status: 403 }
      )
    }

    return NextResponse.json({
      valid: true,
      certificate: {
        certificateId: certificate.certificateId,
        studentName: certificate.studentName,
        courseName: certificate.courseName,
        completionDate: certificate.completionDate,
        issuer: 'Section 8 Cashflow Academy',
      },
    })
  } catch (error) {
    console.error('Certificate verification error:', error)
    return NextResponse.json(
      { error: 'Failed to verify certificate' },
      { status: 500 }
    )
  }
}
