import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { generatePresignedUploadUrl } from '@/lib/s3'

// POST - Generate presigned URL for avatar upload
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { fileName, contentType } = body

    if (!fileName || !contentType) {
      return NextResponse.json(
        { error: 'fileName and contentType are required' },
        { status: 400 }
      )
    }

    // Validate content type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(contentType)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.' },
        { status: 400 }
      )
    }

    // Generate unique filename with user ID prefix
    const ext = fileName.split('.').pop()
    const uniqueFileName = `avatars/${userId}/${Date.now()}.${ext}`

    const { uploadUrl, cloudStoragePath } = await generatePresignedUploadUrl(
      uniqueFileName,
      contentType,
      true // Make avatar publicly accessible
    )

    // Construct the public URL for the avatar
    const s3BucketUrl = process.env.AWS_S3_BUCKET_URL || `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com`
    const publicUrl = `${s3BucketUrl}/${cloudStoragePath}`

    return NextResponse.json({
      uploadUrl,
      cloudStoragePath,
      publicUrl,
    })
  } catch (error) {
    console.error('Error generating avatar upload URL:', error)
    return NextResponse.json(
      { error: 'Failed to generate upload URL' },
      { status: 500 }
    )
  }
}
