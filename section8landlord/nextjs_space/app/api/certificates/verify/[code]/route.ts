import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  req: Request,
  { params }: { params: { code: string } }
) {
  try {
    const { code } = params

    const certificate = await prisma.certificate.findFirst({
      where: { verificationCode: code },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    })

    if (!certificate) {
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
