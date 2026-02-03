import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { supabaseAdmin } from '@/lib/supabase-db';

export async function GET(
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

    const { data: ticket, error: ticketError } = await (supabaseAdmin.from('SupportTicket') as any)
      .select(`
        *,
        user:User!userId(name, email),
        replies:SupportTicketReply(
          *,
          user:User!userId(name, role)
        )
      `)
      .eq('id', ticketId)
      .single();

    if (ticketError || !ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    // Students can only view their own tickets
    if (user.role === 'STUDENT' && ticket.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Sort replies by createdAt ascending
    ticket.replies = (ticket.replies || []).sort((a: any, b: any) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    return NextResponse.json({ ticket });
  } catch (error) {
    console.error('Error fetching support ticket:', error);
    return NextResponse.json({ error: 'Failed to fetch ticket' }, { status: 500 });
  }
}

export async function PATCH(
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

    if (
      userError || !user ||
      (user.role !== 'INSTRUCTOR' && user.role !== 'TEACHING_ASSISTANT' && user.role !== 'ADMIN')
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { status } = await req.json();

    const { data: ticket, error: updateError } = await (supabaseAdmin.from('SupportTicket') as any)
      .update({ 
        status,
        updatedAt: new Date().toISOString(),
      })
      .eq('id', ticketId)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({ ticket });
  } catch (error) {
    console.error('Error updating support ticket:', error);
    return NextResponse.json({ error: 'Failed to update ticket' }, { status: 500 });
  }
}
