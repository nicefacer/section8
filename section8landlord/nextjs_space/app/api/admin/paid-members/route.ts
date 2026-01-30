import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabase } from '@/lib/supabase-db'

export async function GET(request: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify admin role
    const { data: adminUser } = await supabase
      .from('User')
      .select('role')
      .eq('email', session.user.email)
      .single() as { data: { role: string } | null }

    if (!adminUser || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Fetch paid members (users with roles indicating payment)
    // This includes roles like 'paid', 'premium', 'student', etc.
    const { data: members, error } = await supabase
      .from('User')
      .select('id, email, name, role, createdAt')
      .in('role', ['paid', 'premium', 'student', 'member', 'subscriber'])
      .order('createdAt', { ascending: false }) as { data: any[] | null, error: any }

    if (error) {
      console.error('Error fetching paid members:', error)
      return NextResponse.json({ error: 'Failed to fetch paid members' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      members: members || [],
      count: members?.length || 0,
    })
  } catch (error) {
    console.error('Error in paid members API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
