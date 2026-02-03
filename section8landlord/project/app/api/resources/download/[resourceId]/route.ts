import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

// Resource file URLs - in production, these would be stored in S3 or similar
const resourceFiles: Record<string, { name: string; type: string }> = {
  'deal-calculator': { name: 'Section8_Deal_Calculator.xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  'property-checklist': { name: 'Property_Inspection_Checklist.pdf', type: 'application/pdf' },
  'tenant-screening': { name: 'Tenant_Screening_Template.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  'market-analysis': { name: 'Market_Analysis_Worksheet.xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  'lease-agreement': { name: 'Section8_Lease_Agreement.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  'rehab-estimator': { name: 'Rehab_Cost_Estimator.xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  'cashflow-tracker': { name: 'Monthly_Cashflow_Tracker.xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  'pha-contacts': { name: 'Top_100_PHA_Contacts.pdf', type: 'application/pdf' }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ resourceId: string }> }
) {
  try {
    const { resourceId } = await params
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const resource = resourceFiles[resourceId]

    if (!resource) {
      return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
    }

    // Check if file exists in public/toolkit folder
    const filePath = join(process.cwd(), 'public', 'toolkit', resource.name)
    
    if (existsSync(filePath)) {
      const fileBuffer = readFileSync(filePath)
      const arrayBuffer = new Uint8Array(fileBuffer)
      return new NextResponse(arrayBuffer, {
        headers: {
          'Content-Type': resource.type,
          'Content-Disposition': `attachment; filename="${resource.name}"`
        }
      })
    } else {
      // File doesn't exist yet - return a placeholder message
      return NextResponse.json(
        { error: 'Resource file not yet uploaded. Please contact support.' },
        { status: 404 }
      )
    }
  } catch (error) {
    console.error('Error downloading resource:', error)
    return NextResponse.json(
      { error: 'Failed to download resource' },
      { status: 500 }
    )
  }
}
