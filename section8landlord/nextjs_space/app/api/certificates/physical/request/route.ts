import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { certificateId, fullName, addressLine1, addressLine2, city, state, zipCode, country, style, additionalMessage } = await req.json();

    const request = await prisma.physicalCertificateRequest.create({
      data: {
        userId: user.id,
        certificateId,
        fullName,
        addressLine1,
        addressLine2,
        city,
        state,
        zipCode,
        country: country || 'USA',
        style: style || 'STANDARD',
        additionalMessage,
      },
    });

    return NextResponse.json({ request }, { status: 201 });
  } catch (error) {
    console.error('Error creating certificate request:', error);
    return NextResponse.json({ error: 'Failed to create request' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const requests = await prisma.physicalCertificateRequest.findMany({
      where: { userId: user.id },
      include: {
        certificate: true,
      },
      orderBy: { requestedAt: 'desc' },
    });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error('Error fetching certificate requests:', error);
    return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 });
  }
}
