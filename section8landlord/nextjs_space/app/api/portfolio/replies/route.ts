import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// Use any to bypass strict typing for new tables until schema is synced
const db = supabaseAdmin as any

// GET - Fetch replies for a submission
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role
    const { searchParams } = new URL(request.url)
    const submissionId = searchParams.get('submissionId')

    if (!submissionId) {
      return NextResponse.json({ error: 'Submission ID required' }, { status: 400 })
    }

    // Check if user has access to this submission
    const { data: submission } = await db
      .from('PortfolioSubmission')
      .select('userId')
      .eq('id', submissionId)
      .single()

    if (!submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    const isAdmin = userRole === 'ADMIN' || userRole === 'INSTRUCTOR'
    if (!isAdmin && submission.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Fetch replies with user info and files
    const { data: replies, error } = await db
      .from('PortfolioReply')
      .select(`
        *,
        user:User(id, name, email, role),
        files:PortfolioReplyFile(*)
      `)
      .eq('submissionId', submissionId)
      .order('createdAt', { ascending: true })

    if (error) {
      throw error
    }

    return NextResponse.json(replies || [])
  } catch (error) {
    console.error('Error fetching replies:', error)
    return NextResponse.json(
      { error: 'Failed to fetch replies' },
      { status: 500 }
    )
  }
}

// POST - Create a new reply
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role
    const body = await request.json()
    const { submissionId, message, updateStatus, newStatus, newScore } = body

    if (!submissionId || !message?.trim()) {
      return NextResponse.json(
        { error: 'Submission ID and message are required' },
        { status: 400 }
      )
    }

    // Check if user has access to this submission
    const { data: submission } = await db
      .from('PortfolioSubmission')
      .select('userId')
      .eq('id', submissionId)
      .single()

    if (!submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    const isAdmin = userRole === 'ADMIN' || userRole === 'INSTRUCTOR'
    if (!isAdmin && submission.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const now = new Date().toISOString()
    const replyId = generateId()

    // Create the reply
    const { data: reply, error: replyError } = await db
      .from('PortfolioReply')
      .insert({
        id: replyId,
        submissionId,
        userId,
        message: message.trim(),
        isAdminReply: isAdmin,
        createdAt: now,
      })
      .select(`
        *,
        user:User(id, name, email, role)
      `)
      .single()

    if (replyError) {
      throw replyError
    }

    // If admin is updating status, update the submission
    if (isAdmin && updateStatus && newStatus) {
      const updateData: any = {
        status: newStatus,
        updatedAt: now,
      }

      if (newStatus === 'APPROVED' || newStatus === 'NEEDS_REVISION') {
        updateData.reviewedAt = now
        updateData.reviewedBy = userId
      }

      if (newScore !== undefined && newScore !== null) {
        updateData.score = newScore
      }

      await db
        .from('PortfolioSubmission')
        .update(updateData)
        .eq('id', submissionId)
    }

    // If student replies while status is NEEDS_REVISION, update to SUBMITTED for re-review
    if (!isAdmin && submission.userId === userId) {
      const { data: currentSubmission } = await db
        .from('PortfolioSubmission')
        .select('status')
        .eq('id', submissionId)
        .single()

      if (currentSubmission?.status === 'NEEDS_REVISION') {
        await db
          .from('PortfolioSubmission')
          .update({
            status: 'SUBMITTED',
            updatedAt: now,
          })
          .eq('id', submissionId)
      }
    }

    return NextResponse.json({ ...(reply || {}), files: [] })
  } catch (error) {
    console.error('Error creating reply:', error)
    return NextResponse.json(
      { error: 'Failed to create reply' },
      { status: 500 }
    )
  }
}
