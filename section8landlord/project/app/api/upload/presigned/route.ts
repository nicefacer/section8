import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { generatePresignedUploadUrl } from '@/lib/s3'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'INSTRUCTOR' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { fileName, contentType, isPublic, uploadContext } = body

    if (!fileName || !contentType) {
      return NextResponse.json({ error: 'fileName and contentType are required' }, { status: 400 })
    }

    const sanitizedFileName = String(fileName)
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(-180)

    const isBlogHeroUpload = uploadContext === 'blog-hero'
    const targetBucketName = isBlogHeroUpload
      ? (process.env.AWS_BLOG_BUCKET_NAME || 'section8blogs')
      : (process.env.AWS_BUCKET_NAME || '')

    const targetKeyPrefix = isBlogHeroUpload ? 'blogimages' : undefined

    const { uploadUrl, cloudStoragePath, bucketName } = await generatePresignedUploadUrl(
      sanitizedFileName,
      contentType,
      isPublic || false,
      {
        bucketName: targetBucketName,
        keyPrefix: targetKeyPrefix,
      }
    )

    const s3BucketUrl = process.env.AWS_S3_BUCKET_URL || `https://${bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com`
    const publicUrl = isPublic ? `${s3BucketUrl}/${cloudStoragePath}` : null

    return NextResponse.json({ uploadUrl, cloudStoragePath, publicUrl, bucketName })
  } catch (error) {
    console.error('Error generating presigned URL:', error)
    return NextResponse.json(
      { error: 'Failed to generate upload URL' },
      { status: 500 }
    )
  }
}
