import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// GET - Fetch all portfolio submissions (admin only)
export async function GET(req: NextRequest) {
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

    const { data: submissions, error } = await supabaseAdmin
      .from('PortfolioSubmission')
      .select(`
        *,
        user:User!userId (id, name, email),
        files:PortfolioFile (*)
      `)
      .order('submittedAt', { ascending: false })
      .order('createdAt', { ascending: false })

    if (error) throw error

    return NextResponse.json(submissions || [])
  } catch (error) {
    console.error('Error fetching all submissions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
