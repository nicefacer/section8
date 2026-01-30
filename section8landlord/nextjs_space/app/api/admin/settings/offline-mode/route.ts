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

    let { data: settings, error } = await supabaseAdmin
      .from('GlobalSettings')
      .select('*')
      .eq('id', 'global')
      .single() as { data: { offlineModeEnabled?: boolean } | null; error: any };

    if (error || !settings) {
      // Create default settings if not exists
      const { data: newSettings, error: createError } = await (supabaseAdmin
        .from('GlobalSettings') as any)
        .insert({ id: 'global', offlineModeEnabled: false })
        .select()
        .single() as { data: { offlineModeEnabled?: boolean } | null; error: any };
      
      if (createError) throw createError;
      settings = newSettings;
    }

    return NextResponse.json({ offlineModeEnabled: settings?.offlineModeEnabled || false });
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

    const { data: user, error: userError } = await supabaseAdmin
      .from('User')
      .select('*')
      .eq('email', session.user.email)
      .single() as { data: any; error: any };

    if (userError || !user || user.role !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { enabled } = await req.json();

    // Upsert settings
    const { data: existingSettings } = await supabaseAdmin
      .from('GlobalSettings')
      .select('id')
      .eq('id', 'global')
      .single() as { data: any; error: any };

    let settings;
    if (existingSettings) {
      const { data, error } = await (supabaseAdmin
        .from('GlobalSettings') as any)
        .update({ offlineModeEnabled: enabled })
        .eq('id', 'global')
        .select()
        .single();
      
      if (error) throw error;
      settings = data;
    } else {
      const { data, error } = await (supabaseAdmin
        .from('GlobalSettings') as any)
        .insert({ id: 'global', offlineModeEnabled: enabled })
        .select()
        .single();
      
      if (error) throw error;
      settings = data;
    }

    return NextResponse.json({ offlineModeEnabled: settings?.offlineModeEnabled || false });
  } catch (error) {
    console.error('Error updating offline mode settings:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
