import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin } from '@/lib/supabase-db'

// GET - Get current user profile
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id

    const { data: user, error } = await supabaseAdmin
      .from('User')
      .select('id, name, email, image, role, createdAt, phone, address, zipCode')
      .eq('id', userId)
      .single()

    if (error) throw error

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error fetching profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    )
  }
}

// PATCH - Update user profile
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const body = await request.json()
    const { name, image, phone, address, zipCode } = body

    const updates: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    }

    if (name !== undefined) {
      updates.name = name
    }

    if (image !== undefined) {
      updates.image = image
    }

    if (phone !== undefined) {
      updates.phone = phone
    }

    if (address !== undefined) {
      updates.address = address
    }

    if (zipCode !== undefined) {
      updates.zipCode = zipCode
    }

    const { data: updatedUser, error } = await (supabaseAdmin
      .from('User') as any)
      .update(updates)
      .eq('id', userId)
      .select('id, name, email, image, role, phone, address, zipCode')
      .single()

    if (error) throw error

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('Error updating profile:', error)
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    )
  }
}
