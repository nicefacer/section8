import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { supabaseAdmin, generateId } from '@/lib/supabase-db';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: user, error: userError } = await supabaseAdmin
      .from('User')
      .select('id')
      .eq('email', session.user.email)
      .single() as { data: { id: string } | null, error: any };

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { activityId } = await req.json();

    // Toggle like - check if already liked
    const { data: existingLike } = await supabaseAdmin
      .from('ActivityLike')
      .select('id')
      .eq('activityId', activityId)
      .eq('userId', user.id)
      .single() as { data: { id: string } | null };

    if (existingLike) {
      await (supabaseAdmin
        .from('ActivityLike') as any)
        .delete()
        .eq('id', existingLike.id);
      return NextResponse.json({ liked: false });
    } else {
      await (supabaseAdmin
        .from('ActivityLike') as any)
        .insert({
          id: generateId(),
          activityId,
          userId: user.id,
          createdAt: new Date().toISOString(),
        });
      return NextResponse.json({ liked: true });
    }
  } catch (error) {
    console.error('Error toggling like:', error);
    return NextResponse.json({ error: 'Failed to toggle like' }, { status: 500 });
  }
}
