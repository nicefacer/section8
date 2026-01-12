import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export async function POST(
  req: NextRequest,
  { params }: { params: { ticketId: string } }
) {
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

    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const isStaffReply =
      user.role === 'INSTRUCTOR' || user.role === 'TEACHING_ASSISTANT' || user.role === 'ADMIN';

    const reply = await prisma.supportTicketReply.create({
      data: {
        ticketId: params.ticketId,
        userId: user.id,
        message,
        isStaffReply,
      },
      include: {
        user: { select: { name: true, role: true } },
      },
    });

    // Update ticket status to IN_PROGRESS if it's OPEN
    await prisma.supportTicket.updateMany({
      where: { id: params.ticketId, status: 'OPEN' },
      data: { status: 'IN_PROGRESS' },
    });

    return NextResponse.json({ reply }, { status: 201 });
  } catch (error) {
    console.error('Error creating support ticket reply:', error);
    return NextResponse.json({ error: 'Failed to create reply' }, { status: 500 });
  }
}
