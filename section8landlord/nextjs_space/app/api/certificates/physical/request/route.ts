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
      .select('*')
      .eq('email', session.user.email)
      .single() as { data: any; error?: any };

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const { certificateId, fullName, addressLine1, addressLine2, city, state, zipCode, country, style, additionalMessage } = await req.json();

    const { data: request, error } = await (supabaseAdmin
      .from('PhysicalCertificateRequest') as any)
      .insert({
        id: generateId(),
        userId: user.id,
        certificateId,
        fullName,
        addressLine1,
        addressLine2,
        city,
        state,
        zipCode,
        country: country || 'USA',
        style: style || 'STANDARD',
        additionalMessage,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ request }, { status: 201 });
  } catch (error) {
    console.error('Error creating certificate request:', error);
    return NextResponse.json({ error: 'Failed to create request' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: user, error: userError } = await supabaseAdmin
      .from('User')
      .select('*')
      .eq('email', session.user.email)
      .single() as { data: any; error?: any };

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch requests with certificate data
    const { data: requests, error } = await supabaseAdmin
      .from('PhysicalCertificateRequest')
      .select('*, certificate:Certificate(*)')
      .eq('userId', user.id)
      .order('requestedAt', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ requests });
  } catch (error) {
    console.error('Error fetching certificate requests:', error);
    return NextResponse.json({ error: 'Failed to fetch requests' }, { status: 500 });
  }
}
