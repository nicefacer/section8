import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { supabaseAdmin } from '@/lib/supabase-db';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get activities with user and likes
    const { data: activities, error } = await supabaseAdmin
      .from('ActivityEvent')
      .select(`
        *,
        user:User!userId(id, name, email, showInActivityFeed),
        likes:ActivityLike(
          *,
          user:User!userId(name)
        )
      `)
      .order('createdAt', { ascending: false })
      .limit(50);

    if (error) {
      throw error;
    }

    // Filter activities where user.showInActivityFeed is true
    const filteredActivities = (activities || []).filter(
      (activity: any) => activity.user?.showInActivityFeed === true
    );

    return NextResponse.json({ activities: filteredActivities });
  } catch (error) {
    console.error('Error fetching activity feed:', error);
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 });
  }
}
