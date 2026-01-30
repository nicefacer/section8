import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ commentId: string }> }
) {
  try {
    const { commentId } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { value } = body

    // Check if vote exists
    const { data: existingVote } = await (supabaseAdmin.from('Vote') as any)
      .select('*')
      .eq('commentId', commentId)
      .eq('userId', userId)
      .single()

    let vote
    if (existingVote) {
      // Update existing vote
      const { data, error } = await (supabaseAdmin.from('Vote') as any)
        .update({ value })
        .eq('id', existingVote.id)
        .select()
        .single()
      
      if (error) throw error
      vote = data
    } else {
      // Create new vote
      const { data, error } = await (supabaseAdmin.from('Vote') as any)
        .insert({
          id: generateId(),
          commentId,
          userId,
          value,
        })
        .select()
        .single()
      
      if (error) throw error
      vote = data
    }

    return NextResponse.json({ vote })
  } catch (error) {
    console.error('Error voting on comment:', error)
    return NextResponse.json(
      { error: 'Failed to vote on comment' },
      { status: 500 }
    )
  }
}
