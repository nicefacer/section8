import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// Send announcement to all users
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || ((session.user as any).role !== 'INSTRUCTOR' && (session.user as any).role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { title, content, sendToAll } = await request.json()

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 })
    }

    if (sendToAll) {
      // Get all student users
      const { data: students, error: studentsError } = await supabaseAdmin
        .from('User')
        .select('id')
        .eq('role', 'STUDENT') as { data: { id: string }[] | null, error: any }

      if (studentsError) throw studentsError

      // Create announcement tickets for all students
      if (students && students.length > 0) {
        const ticketsToInsert = students.map(student => ({
          id: generateId(),
          userId: student.id,
          subject: `📢 ${title}`,
          description: content,
          status: 'OPEN',
          priority: 1
        }))

        const { error: insertError } = await (supabaseAdmin
          .from('SupportTicket') as any)
          .insert(ticketsToInsert)

        if (insertError) throw insertError
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Announcement sent to ${sendToAll ? 'all students' : 'selected users'}` 
    })
  } catch (error) {
    console.error('Failed to send announcement:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Get all announcements (recent)
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    // Get announcements for the current user (tickets starting with 📢)
    const { data: announcements, error } = await supabaseAdmin
      .from('SupportTicket')
      .select('*')
      .eq('userId', userId)
      .like('subject', '📢%')
      .order('createdAt', { ascending: false })
      .limit(10)

    if (error) throw error

    return NextResponse.json({ announcements: announcements || [] })
  } catch (error) {
    console.error('Failed to fetch announcements:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
