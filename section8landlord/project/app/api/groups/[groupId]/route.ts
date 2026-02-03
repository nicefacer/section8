import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { supabaseAdmin } from '@/lib/supabase-db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const { groupId } = await params
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: group, error } = await (supabaseAdmin.from('StudyGroup') as any)
      .select(`
        *,
        createdBy:User!createdById(name, email),
        members:StudyGroupMembership(
          *,
          user:User(id, name, email)
        ),
        posts:StudyGroupPost(
          *,
          user:User(name, email)
        )
      `)
      .eq('id', groupId)
      .single();

    if (error || !group) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }

    // Get progress for each member
    const memberIds = group.members?.map((m: any) => m.user?.id).filter(Boolean) || [];
    
    if (memberIds.length > 0) {
      const { data: progressData } = await (supabaseAdmin.from('Progress') as any)
        .select('userId, lessonId')
        .in('userId', memberIds)
        .eq('completed', true);

      // Add progress to members
      group.members = group.members.map((member: any) => ({
        ...member,
        user: {
          ...member.user,
          progress: (progressData || []).filter((p: any) => p.userId === member.user?.id),
        },
      }));
    }

    // Sort posts by createdAt desc
    if (group.posts) {
      group.posts.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return NextResponse.json({ group });
  } catch (error) {
    console.error('Error fetching group:', error);
    return NextResponse.json({ error: 'Failed to fetch group' }, { status: 500 });
  }
}
