import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)

    if (!session || (session.user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const { isActive } = await req.json()

    const { data: certificate, error } = await (supabaseAdmin
      .from('Certificate') as any)
      .update({
        isActive,
        activatedBy: (session.user as any).id,
        activatedAt: isActive ? new Date().toISOString() : null,
      })
      .eq('id', id)
      .select(`
        *,
        user:User!userId (name, email)
      `)
      .single()

    if (error) throw error

    // TODO: Send email notification to user when certificate is activated

    return NextResponse.json({
      success: true,
      certificate,
    })
  } catch (error) {
    console.error('Certificate activation error:', error)
    return NextResponse.json(
      { error: 'Failed to update certificate status' },
      { status: 500 }
    )
  }
}
