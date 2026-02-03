import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// Vote on a comment
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ discussionId: string; commentId: string }> }
) {
  try {
    const { commentId } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { value } = await request.json()

    // Validate vote value
    if (value !== 1 && value !== -1) {
      return NextResponse.json({ error: 'Invalid vote value' }, { status: 400 })
    }

    // Check if user already voted
    const { data: existingVote } = await (supabaseAdmin.from('Vote') as any)
      .select('*')
      .eq('commentId', commentId)
      .eq('userId', userId)
      .single()

    if (existingVote) {
      if (existingVote.value === value) {
        // Same vote - remove it (toggle off)
        await (supabaseAdmin.from('Vote') as any)
          .delete()
          .eq('id', existingVote.id)
      } else {
        // Different vote - update it
        await (supabaseAdmin.from('Vote') as any)
          .update({ value })
          .eq('id', existingVote.id)
      }
    } else {
      // New vote
      await (supabaseAdmin.from('Vote') as any)
        .insert({
          id: generateId(),
          commentId,
          userId,
          value,
        })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to vote:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
