import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { supabaseAdmin, generateId } from '@/lib/supabase-db';

export async function POST(
  req: NextRequest,
  { params }: { params: { groupId: string } }
) {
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

    // Get group with member count
    const { data: group, error: groupError } = await (supabaseAdmin.from('StudyGroup') as any)
      .select('*, members:StudyGroupMembership(id)')
      .eq('id', params.groupId)
      .single();

    if (groupError || !group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    const memberCount = group.members?.length || 0;
    if (memberCount >= group.maxMembers) {
      return NextResponse.json({ error: 'Group is full' }, { status: 400 });
    }

    // Check if already a member
    const { data: existingMembership } = await (supabaseAdmin.from('StudyGroupMembership') as any)
      .select('id')
      .eq('groupId', params.groupId)
      .eq('userId', user.id)
      .single();

    if (existingMembership) {
      return NextResponse.json({ error: 'Already a member' }, { status: 400 });
    }

    const { data: membership, error: createError } = await (supabaseAdmin.from('StudyGroupMembership') as any)
      .insert({
        id: generateId(),
        groupId: params.groupId,
        userId: user.id,
        role: 'MEMBER',
        joinedAt: new Date().toISOString(),
      })
      .select()
      .single();

    if (createError) {
      if (createError.message.includes('unique') || createError.message.includes('duplicate')) {
        return NextResponse.json({ error: 'Already a member' }, { status: 400 });
      }
      throw createError;
    }

    return NextResponse.json({ membership }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return NextResponse.json({ error: 'Already a member' }, { status: 400 });
    }
    console.error('Error joining group:', error);
    return NextResponse.json({ error: 'Failed to join group' }, { status: 500 });
  }
}
