import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { logDealReviewEvent } from '@/lib/deal-review'
import type { DealReview, DealReviewMediaSlot } from '@/lib/supabase/types'
import { ALL_REQUIRED_SLOTS } from '@/lib/deal-review-scoring'

/**
 * /api/deal-review/[id]/media
 *
 *   POST   — multipart/form-data { file, slot }
 *   DELETE — ?mediaId=<id>
 *
 * Validation:
 *   • Owner-only
 *   • Status must be DRAFT or NEEDS_REVISION
 *   • slot must be a valid DealReviewMediaSlot
 *   • WALKTHROUGH_VIDEO accepts video/* (max 200MB), photos accept image/* (max 10MB)
 *   • One media per required slot, except EXTRA_PHOTO which allows up to 10
 */

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const VALID_SLOTS: ReadonlyArray<DealReviewMediaSlot> = [
  'EXTERIOR_FRONT',
  'EXTERIOR_BACK',
  'KITCHEN',
  'BATHROOM',
  'ELECTRICAL_PANEL',
  'WALKTHROUGH_VIDEO',
  'EXTRA_PHOTO',
]

const PHOTO_MAX_BYTES = 10 * 1024 * 1024 // 10 MB
const VIDEO_MAX_BYTES = 200 * 1024 * 1024 // 200 MB
const MAX_EXTRA_PHOTOS = 10

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
})

export async function POST(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as any).id
  const { id } = await ctx.params

  // Verify ownership + editable status
  const { data: reviewRow } = await (supabaseAdmin.from('DealReview') as any)
    .select('id, userId, status')
    .eq('id', id)
    .single()
  const review = reviewRow as Pick<DealReview, 'id' | 'userId' | 'status'> | null
  if (!review || review.userId !== userId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  if (review.status !== 'DRAFT' && review.status !== 'NEEDS_REVISION') {
    return NextResponse.json(
      { error: `Cannot add media in status ${review.status}` },
      { status: 400 }
    )
  }

  const formData = await request.formData()
  const file = formData.get('file') as File | null
  const slotRaw = formData.get('slot') as string | null
  const slot = (slotRaw || '').toUpperCase() as DealReviewMediaSlot

  if (!file || !slot) {
    return NextResponse.json({ error: 'file and slot required' }, { status: 400 })
  }
  if (!VALID_SLOTS.includes(slot)) {
    return NextResponse.json({ error: 'Invalid slot' }, { status: 400 })
  }

  // Type validation
  const isVideoSlot = slot === 'WALKTHROUGH_VIDEO'
  if (isVideoSlot) {
    if (!file.type.startsWith('video/')) {
      return NextResponse.json({ error: 'Walkthrough must be a video file' }, { status: 400 })
    }
    if (file.size > VIDEO_MAX_BYTES) {
      return NextResponse.json({ error: 'Video too large (max 200MB)' }, { status: 400 })
    }
  } else {
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Photo slot requires an image file' }, { status: 400 })
    }
    if (file.size > PHOTO_MAX_BYTES) {
      return NextResponse.json({ error: 'Image too large (max 10MB)' }, { status: 400 })
    }
  }

  // Slot uniqueness: required slots must have only one row each;
  // EXTRA_PHOTO allows up to MAX_EXTRA_PHOTOS.
  if (slot === 'EXTRA_PHOTO') {
    const { count } = await (supabaseAdmin.from('DealReviewMedia') as any)
      .select('id', { count: 'exact', head: true })
      .eq('dealReviewId', id)
      .eq('slot', 'EXTRA_PHOTO')
    if ((count || 0) >= MAX_EXTRA_PHOTOS) {
      return NextResponse.json(
        { error: `Maximum ${MAX_EXTRA_PHOTOS} extra photos reached` },
        { status: 400 }
      )
    }
  } else if (ALL_REQUIRED_SLOTS.includes(slot)) {
    // Replace any existing item for this slot
    const { data: existing } = await (supabaseAdmin.from('DealReviewMedia') as any)
      .select('id, cloudKey')
      .eq('dealReviewId', id)
      .eq('slot', slot)
    if (existing && existing.length > 0) {
      // Delete each in S3 + DB
      for (const e of existing) {
        if (e.cloudKey) {
          try {
            await s3Client.send(
              new DeleteObjectCommand({
                Bucket: process.env.AWS_S3_BUCKET_NAME || '',
                Key: e.cloudKey,
              })
            )
          } catch {
            /* swallow — DB cleanup still proceeds */
          }
        }
        await (supabaseAdmin.from('DealReviewMedia') as any).delete().eq('id', e.id)
      }
    }
  }

  // Upload to S3
  const buffer = Buffer.from(await file.arrayBuffer())
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const cloudKey = `deal-review/${userId}/${id}/${slot}-${Date.now()}-${safeName}`

  await s3Client.send(
    new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME || '',
      Key: cloudKey,
      Body: buffer,
      ContentType: file.type,
    })
  )

  const fileUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${cloudKey}`

  const { data: media, error } = await (supabaseAdmin.from('DealReviewMedia') as any)
    .insert({
      id: generateId(),
      dealReviewId: id,
      slot,
      fileUrl,
      cloudKey,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      uploadedAt: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  await logDealReviewEvent({
    dealReviewId: id,
    actorUserId: userId,
    eventType: 'MEDIA_UPLOADED',
    metadata: { slot, fileName: file.name, fileSize: file.size },
  })

  return NextResponse.json({ media }, { status: 201 })
}

export async function DELETE(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const userId = (session.user as any).id
  const { id } = await ctx.params
  const { searchParams } = new URL(request.url)
  const mediaId = searchParams.get('mediaId')

  if (!mediaId) {
    return NextResponse.json({ error: 'mediaId required' }, { status: 400 })
  }

  // Verify ownership of parent + editable status
  const { data: reviewRow } = await (supabaseAdmin.from('DealReview') as any)
    .select('userId, status')
    .eq('id', id)
    .single()
  const review = reviewRow as Pick<DealReview, 'userId' | 'status'> | null
  if (!review || review.userId !== userId) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  if (review.status !== 'DRAFT' && review.status !== 'NEEDS_REVISION') {
    return NextResponse.json(
      { error: `Cannot remove media in status ${review.status}` },
      { status: 400 }
    )
  }

  const { data: media } = await (supabaseAdmin.from('DealReviewMedia') as any)
    .select('id, cloudKey, dealReviewId')
    .eq('id', mediaId)
    .single()

  if (!media || media.dealReviewId !== id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  if (media.cloudKey) {
    try {
      await s3Client.send(
        new DeleteObjectCommand({
          Bucket: process.env.AWS_S3_BUCKET_NAME || '',
          Key: media.cloudKey,
        })
      )
    } catch {
      /* swallow */
    }
  }

  await (supabaseAdmin.from('DealReviewMedia') as any).delete().eq('id', mediaId)
  return NextResponse.json({ ok: true })
}
