import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// Delete user
export async function DELETE(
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

    // Delete user and all related data in order
    await supabaseAdmin.from('Comment').delete().eq('userId', userId)
    await supabaseAdmin.from('Discussion').delete().eq('userId', userId)
    await supabaseAdmin.from('QuizAttempt').delete().eq('userId', userId)
    await supabaseAdmin.from('Progress').delete().eq('userId', userId)
    await supabaseAdmin.from('SupportTicket').delete().eq('userId', userId)
    await supabaseAdmin.from('StudyGroupMembership').delete().eq('userId', userId)
    // 90-day progress tables
    await supabaseAdmin.from('StudentTaskCompletion').delete().eq('userId', userId)
    await supabaseAdmin.from('StudentBadge').delete().eq('userId', userId)
    await supabaseAdmin.from('StudentActivity').delete().eq('userId', userId)
    await supabaseAdmin.from('StudentReminder').delete().eq('userId', userId)
    await supabaseAdmin.from('Student90DayProgress').delete().eq('userId', userId)
    
    const { error } = await supabaseAdmin.from('User').delete().eq('id', userId)
    
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
