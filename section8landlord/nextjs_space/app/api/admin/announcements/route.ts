import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/db'

// Send announcement to all users
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || (session.user as any).role !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { title, content, sendToAll } = await request.json()

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 })
    }

    if (sendToAll) {
      // Get all student users
      const students = await prisma.user.findMany({
        where: { role: 'STUDENT' },
        select: { id: true }
      })

      // Create announcement tickets for all students
      await prisma.supportTicket.createMany({
        data: students.map(student => ({
          userId: student.id,
          subject: `📢 ${title}`,
          description: content,
          status: 'OPEN' as const,
          priority: 1
        }))
      })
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
    const announcements = await prisma.supportTicket.findMany({
      where: {
        userId: userId,
        subject: { startsWith: '📢' }
      },
      orderBy: { createdAt: 'desc' },
      take: 10
    })

    return NextResponse.json({ announcements })
  } catch (error) {
    console.error('Failed to fetch announcements:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
