import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

// Use any to bypass strict typing for new tables until schema is synced
const db = supabaseAdmin as any

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const userRole = (session.user as any).role

    const formData = await request.formData()
    const file = formData.get('file') as File
    const replyId = formData.get('replyId') as string

    if (!file || !replyId) {
      return NextResponse.json(
        { error: 'File and reply ID are required' },
        { status: 400 }
      )
    }

    // Verify the reply exists and user has access
    const { data: reply } = await db
      .from('PortfolioReply')
      .select(`
        *,
        submission:PortfolioSubmission(userId)
      `)
      .eq('id', replyId)
      .single()

    if (!reply) {
      return NextResponse.json({ error: 'Reply not found' }, { status: 404 })
    }

    const isAdmin = userRole === 'ADMIN' || userRole === 'INSTRUCTOR'
    if (!isAdmin && (reply as any).submission?.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 10MB' },
        { status: 400 }
      )
    }

    // Generate unique file name
    const fileExtension = file.name.split('.').pop()
    const fileName = `portfolio-replies/${replyId}/${generateId()}.${fileExtension}`

    // Upload to S3
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    await s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET!,
        Key: fileName,
        Body: buffer,
        ContentType: file.type,
      })
    )

    const fileUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${fileName}`

    // Save file record to database
    const { data: fileRecord, error: fileError } = await db
      .from('PortfolioReplyFile')
      .insert({
        id: generateId(),
        replyId,
        fileName: file.name,
        fileUrl,
        fileType: file.type,
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
      })
      .select()
      .single()

    if (fileError) {
      throw fileError
    }

    return NextResponse.json(fileRecord)
  } catch (error) {
    console.error('Error uploading reply file:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}
