import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { supabaseAdmin, generateId } from '@/lib/supabase-db';

export async function GET(req: NextRequest) {
  try {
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

    // If student, show only their tickets. If instructor/TA, show all tickets
    let query = (supabaseAdmin.from('SupportTicket') as any)
      .select(`
        *,
        user:User!userId(name, email),
        replies:SupportTicketReply(
          *,
          user:User!userId(name, role)
        )
      `)
      .order('createdAt', { ascending: false });

    if (user.role === 'STUDENT') {
      query = query.eq('userId', user.id);
    }

    const { data: tickets, error: ticketsError } = await query;

    if (ticketsError) {
      throw ticketsError;
    }

    // Sort replies by createdAt ascending
    const ticketsWithSortedReplies = (tickets || []).map((ticket: any) => ({
      ...ticket,
      replies: (ticket.replies || []).sort((a: any, b: any) => 
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      ),
    }));

    return NextResponse.json({ tickets: ticketsWithSortedReplies });
  } catch (error) {
    console.error('Error fetching support tickets:', error);
    return NextResponse.json({ error: 'Failed to fetch tickets' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: user, error: userError } = await (supabaseAdmin.from('User') as any)
      .select('id')
      .eq('email', session.user.email)
      .single();

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { category, subject, description } = await req.json();

    if (!subject || !description) {
      return NextResponse.json({ error: 'Subject and description are required' }, { status: 400 });
    }

    const { data: ticket, error: createError } = await (supabaseAdmin.from('SupportTicket') as any)
      .insert({
        id: generateId(),
        userId: user.id,
        category: category || 'OTHER',
        subject,
        description,
        status: 'OPEN',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .select('*, user:User!userId(name, email)')
      .single();

    if (createError) {
      throw createError;
    }

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    console.error('Error creating support ticket:', error);
    return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 });
  }
}
