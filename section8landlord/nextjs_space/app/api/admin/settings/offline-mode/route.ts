import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let settings = await prisma.globalSettings.findUnique({
      where: { id: 'global' },
    });

    if (!settings) {
      settings = await prisma.globalSettings.create({
        data: { id: 'global', offlineModeEnabled: false },
      });
    }

    return NextResponse.json({ offlineModeEnabled: settings.offlineModeEnabled });
  } catch (error) {
    console.error('Error fetching offline mode settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user || user.role !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { enabled } = await req.json();

    const settings = await prisma.globalSettings.upsert({
      where: { id: 'global' },
      create: { id: 'global', offlineModeEnabled: enabled },
      update: { offlineModeEnabled: enabled },
    });

    return NextResponse.json({ offlineModeEnabled: settings.offlineModeEnabled });
  } catch (error) {
    console.error('Error updating offline mode settings:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
