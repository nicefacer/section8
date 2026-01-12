import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { id } = params

    // Verify the certificate belongs to the user
    const certificate = await prisma.certificate.findUnique({
      where: { id },
    })

    if (!certificate || certificate.userId !== userId) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 })
    }

    if (!certificate.isActive) {
      return NextResponse.json({ error: 'Certificate not active' }, { status: 403 })
    }

    // Update download count
    await prisma.certificate.update({
      where: { id },
      data: {
        downloadCount: {
          increment: 1,
        },
        lastDownloaded: new Date(),
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Download tracking error:', error)
    return NextResponse.json(
      { error: 'Failed to track download' },
      { status: 500 }
    )
  }
}
