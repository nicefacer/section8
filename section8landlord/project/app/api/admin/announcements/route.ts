import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// Send announcement to all users
export async function POST(request: NextRequest) {
  try {
    console.log('POST /api/admin/announcements called')
    const session = await getServerSession(authOptions)
    console.log('Session:', session?.user?.email, 'Role:', (session?.user as any)?.role)
    
    if (!session?.user || ((session.user as any).role !== 'INSTRUCTOR' && (session.user as any).role !== 'ADMIN')) {
      console.log('Unauthorized - session invalid or wrong role')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { title, content, sendToAll } = await request.json()
    console.log('Request data:', { title, content, sendToAll })

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 })
    }

    if (sendToAll) {
      console.log('Getting all student users')
      const { data: students, error: studentsError } = await supabaseAdmin
        .from('User')
        .select('id')
        .eq('role', 'STUDENT') as { data: { id: string }[] | null, error: any }

      if (studentsError) {
        console.error('Error fetching students:', studentsError)
        throw studentsError
      }

      console.log(`Found ${students?.length || 0} students`)

      if (students && students.length > 0) {
        const now = new Date().toISOString()
        const ticketsToInsert = students.map(student => ({
          id: generateId(),
          userId: student.id,
          category: 'OTHER',
          subject: `📢 ${title}`,
          description: content,
          status: 'OPEN',
          priority: 1,
          createdAt: now,
          updatedAt: now
        }))

        console.log('Creating announcement tickets...')
        const { error: insertError } = await (supabaseAdmin
          .from('SupportTicket') as any)
          .insert(ticketsToInsert)

        if (insertError) {
          console.error('Error inserting tickets:', insertError)
          throw insertError
        }

        console.log('Successfully created announcement tickets')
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
