import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// POST - Submit review for a portfolio submission
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: user, error: userError } = await supabaseAdmin
      .from('User')
      .select('*')
      .eq('email', session.user.email)
      .single() as { data: { id: string; role: string; email: string } | null; error: any }

    if (userError || !user || (user.role !== 'INSTRUCTOR' && user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { submissionId, status, feedback, score } = body

    if (!submissionId || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const { data: submission, error } = await (supabaseAdmin
      .from('PortfolioSubmission') as any)
      .update({
        status,
        feedback,
        score: score ? parseInt(score) : null,
        reviewedAt: new Date().toISOString(),
        reviewedBy: user.id
      })
      .eq('id', submissionId)
      .select(`
        *,
        user:User!userId (id, name, email),
        files:PortfolioFile (*)
      `)
      .single()

    if (error) throw error

    // TODO: Send notification email to student about the review

    return NextResponse.json(submission)
  } catch (error) {
    console.error('Error submitting review:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
