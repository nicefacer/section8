import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

/**
 * Lead Magnet Download Endpoint
 * 
 * GET /api/leads/download?magnet=xxx&email=xxx
 * 
 * Serves the lead magnet file and tracks downloads.
 */

// Lead magnet file mappings
const LEAD_MAGNETS: Record<string, { fileName: string; displayName: string }> = {
  inspection_checklist: {
    fileName: 'Inspection_Readiness_Checklist.pdf',
    displayName: 'HQS Inspection Readiness Checklist',
  },
  pha_checklist: {
    fileName: 'PHA_Vetting_Checklist.pdf',
    displayName: 'PHA Vetting Checklist',
  },
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const magnet = searchParams.get('magnet') || 'inspection_checklist'
    const email = searchParams.get('email')

    const leadMagnet = LEAD_MAGNETS[magnet]

    if (!leadMagnet) {
      return NextResponse.json({ error: 'Invalid download' }, { status: 400 })
    }

    // Track download if email provided
    if (email) {
      const normalizedEmail = decodeURIComponent(email).toLowerCase().trim()
      
      const { data: lead } = await supabaseAdmin
        .from('EmailLead' as any)
        .select('id')
        .eq('email', normalizedEmail)
        .single() as { data: any }

      if (lead) {
        await (supabaseAdmin.from('SentEmailLog' as any) as any).insert({
          id: generateId(),
          leadId: lead.id,
          emailType: 'download',
          subject: `Downloaded: ${leadMagnet.displayName}`,
          status: 'sent',
          sentAt: new Date().toISOString(),
        })
      }
    }

    // For now, redirect to the file
    // In production, you might want to serve from S3 or a CDN
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const fileUrl = `${baseUrl}/downloads/${leadMagnet.fileName}`

    // Option 1: Redirect to file
    return NextResponse.redirect(fileUrl)

    // Option 2: If serving from S3, generate a signed URL
    // const s3Url = await getSignedDownloadUrl(leadMagnet.fileName)
    // return NextResponse.redirect(s3Url)

  } catch (error) {
    console.error('❌ Download error:', error)
    return NextResponse.json(
      { error: 'Download failed' },
      { status: 500 }
    )
  }
}
