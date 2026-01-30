import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { supabaseAdmin, generateId } from '@/lib/supabase-db';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ ticketId: string }> }
) {
  try {
    const { ticketId } = await params
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: user, error: userError } = await (supabaseAdmin.from('User') as any)
      .select('id, role')
      .eq('email', session.user.email)
      .single();

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const isStaffReply =
      user.role === 'INSTRUCTOR' || user.role === 'TEACHING_ASSISTANT' || user.role === 'ADMIN';

    const { data: reply, error: createError } = await (supabaseAdmin.from('SupportTicketReply') as any)
      .insert({
        id: generateId(),
        ticketId,
        userId: user.id,
        message,
        isStaffReply,
        createdAt: new Date().toISOString(),
      })
      .select('*, user:User!userId(name, role)')
      .single();

    if (createError) {
      throw createError;
    }

    // Update ticket status to IN_PROGRESS if it's OPEN
    await (supabaseAdmin.from('SupportTicket') as any)
      .update({ 
        status: 'IN_PROGRESS',
        updatedAt: new Date().toISOString(),
      })
      .eq('id', ticketId)
      .eq('status', 'OPEN');

    return NextResponse.json({ reply }, { status: 201 });
  } catch (error) {
    console.error('Error creating support ticket reply:', error);
    return NextResponse.json({ error: 'Failed to create reply' }, { status: 500 });
  }
}
