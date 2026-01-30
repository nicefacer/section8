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

    const { data: groups, error } = await (supabaseAdmin.from('StudyGroup') as any)
      .select(`
        *,
        createdBy:User!createdById(name, email),
        members:StudyGroupMembership(
          *,
          user:User(name, email)
        ),
        posts:StudyGroupPost(id)
      `)
      .order('createdAt', { ascending: false });

    if (error) {
      throw error;
    }

    // Add _count like behavior
    const groupsWithCounts = (groups || []).map((group: any) => ({
      ...group,
      _count: {
        members: group.members?.length || 0,
        posts: group.posts?.length || 0,
      },
    }));

    return NextResponse.json({ groups: groupsWithCounts });
  } catch (error) {
    console.error('Error fetching groups:', error);
    return NextResponse.json({ error: 'Failed to fetch groups' }, { status: 500 });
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

    const { name, description, isPublic, maxMembers } = await req.json();

    const groupId = generateId();
    
    // Create the group
    const { data: group, error: createError } = await (supabaseAdmin.from('StudyGroup') as any)
      .insert({
        id: groupId,
        name,
        description,
        isPublic: isPublic !== false,
        maxMembers: maxMembers || 10,
        createdById: user.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .select('*, createdBy:User!createdById(name)')
      .single();

    if (createError) {
      throw createError;
    }

    // Create the membership for the creator
    await (supabaseAdmin.from('StudyGroupMembership') as any)
      .insert({
        id: generateId(),
        groupId: groupId,
        userId: user.id,
        role: 'ADMIN',
        joinedAt: new Date().toISOString(),
      });

    // Get the group with members
    const { data: groupWithMembers } = await (supabaseAdmin.from('StudyGroup') as any)
      .select('*, createdBy:User!createdById(name), members:StudyGroupMembership(*)')
      .eq('id', groupId)
      .single();

    return NextResponse.json({ group: groupWithMembers }, { status: 201 });
  } catch (error) {
    console.error('Error creating group:', error);
    return NextResponse.json({ error: 'Failed to create group' }, { status: 500 });
  }
}
