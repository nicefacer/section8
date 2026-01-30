import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: user, error: userError } = await (supabaseAdmin.from('User') as any)
      .select('id')
      .eq('email', session.user.email)
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File
    const submissionId = formData.get('submissionId') as string
    const description = formData.get('description') as string | null

    if (!file || !submissionId) {
      return NextResponse.json({ error: 'Missing file or submission ID' }, { status: 400 })
    }

    // Verify submission ownership
    const { data: submission, error: submissionError } = await (supabaseAdmin.from('PortfolioSubmission') as any)
      .select('*')
      .eq('id', submissionId)
      .single()

    if (submissionError || !submission || submission.userId !== user.id) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 })
    }

    // Upload to S3
    const buffer = Buffer.from(await file.arrayBuffer())
    const fileName = `portfolio/${user.id}/${submissionId}/${Date.now()}-${file.name}`
    
    const uploadParams = {
      Bucket: process.env.AWS_S3_BUCKET_NAME || '',
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
    }

    await s3Client.send(new PutObjectCommand(uploadParams))

    const fileUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`

    // Save file record to database
    const { data: portfolioFile, error: createError } = await (supabaseAdmin.from('PortfolioFile') as any)
      .insert({
        id: generateId(),
        submissionId,
        fileName: file.name,
        fileUrl,
        fileType: file.type,
        fileSize: file.size,
        description,
        createdAt: new Date().toISOString(),
      })
      .select()
      .single()

    if (createError) {
      throw createError
    }

    return NextResponse.json(portfolioFile, { status: 201 })
  } catch (error) {
    console.error('Error uploading file:', error)
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 })
  }
}

// DELETE - Remove file
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: user, error: userError } = await (supabaseAdmin.from('User') as any)
      .select('id')
      .eq('email', session.user.email)
      .single()

    if (userError || !user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { searchParams } = new URL(req.url)
    const fileId = searchParams.get('id')

    if (!fileId) {
      return NextResponse.json({ error: 'File ID required' }, { status: 400 })
    }

    // Verify ownership through submission
    const { data: file, error: fileError } = await (supabaseAdmin.from('PortfolioFile') as any)
      .select('*, submission:PortfolioSubmission(*)')
      .eq('id', fileId)
      .single()

    if (fileError || !file || file.submission.userId !== user.id) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    await (supabaseAdmin.from('PortfolioFile') as any)
      .delete()
      .eq('id', fileId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting file:', error)
    return NextResponse.json({ error: 'Failed to delete file' }, { status: 500 })
  }
}
