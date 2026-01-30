import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    // Verify the certificate belongs to the user
    const { data: certificate, error: fetchError } = await supabaseAdmin
      .from('Certificate')
      .select('*')
      .eq('id', id)
      .single() as { data: any; error?: any }

    if (fetchError || !certificate || certificate.userId !== userId) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 })
    }

    if (!certificate.isActive) {
      return NextResponse.json({ error: 'Certificate not active' }, { status: 403 })
    }

    // Update download count
    const { error: updateError } = await (supabaseAdmin
      .from('Certificate') as any)
      .update({
        downloadCount: (certificate.downloadCount || 0) + 1,
        lastDownloaded: new Date().toISOString(),
      })
      .eq('id', id)

    if (updateError) throw updateError

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Download tracking error:', error)
    return NextResponse.json(
      { error: 'Failed to track download' },
      { status: 500 }
    )
  }
}
