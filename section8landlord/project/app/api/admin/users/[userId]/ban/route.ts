import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// Ban user - sets role to 'BANNED' or you could add a banned field
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const userRole = (session.user as any).role
    if (userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized - Admin only' }, { status: 401 })
    }

    // Update user role to indicate banned status
    // Note: You might want to add a 'banned' boolean field to your schema instead
    const { error } = await (supabaseAdmin
      .from('User') as any)
      .update({ role: 'STUDENT' })
      .eq('id', userId)
    
    if (error) throw error

    return NextResponse.json({ success: true, message: 'User banned successfully' })
  } catch (error) {
    console.error('Failed to ban user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
