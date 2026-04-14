import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import bcrypt from 'bcryptjs'
import { sendEmail } from '@/lib/email-service'
import type { UserRole } from '@/lib/supabase/types'
import { generateAdminSerialId } from '@/lib/serial-id'

// Generate a secure random password
function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%'
  let password = ''
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

// GET - List all staff users (non-students)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (userRole !== 'ADMIN' && userRole !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const roleFilter = searchParams.get('role')

    let query = supabaseAdmin
      .from('User')
      .select('id, name, email, role, createdAt, lastLoginAt')
      .in('role', ['ADMIN', 'INSTRUCTOR', 'TEACHING_ASSISTANT'])
      .order('createdAt', { ascending: false })

    if (roleFilter && roleFilter !== 'all') {
      query = query.eq('role', roleFilter)
    }

    const { data: users, error } = await query

    if (error) throw error

    return NextResponse.json(users || [])
  } catch (error) {
    console.error('Error fetching staff users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}

// POST - Create a new staff user
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const currentUserRole = (session.user as any).role
    if (currentUserRole !== 'ADMIN' && currentUserRole !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { name, email, role } = body

    if (!name || !email || !role) {
      return NextResponse.json(
        { error: 'Name, email, and role are required' },
        { status: 400 }
      )
    }

    // Validate role
    const allowedRoles = ['INSTRUCTOR', 'TEACHING_ASSISTANT', 'ADMIN']
    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role' },
        { status: 400 }
      )
    }

    // Only ADMIN can create other ADMINs
    if (role === 'ADMIN' && currentUserRole !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only administrators can create admin accounts' },
        { status: 403 }
      )
    }

    // Check if email already exists
    const { data: existingUser } = await supabaseAdmin
      .from('User')
      .select('id')
      .eq('email', email.toLowerCase())
      .single()

    if (existingUser) {
      return NextResponse.json(
        { error: 'A user with this email already exists' },
        { status: 400 }
      )
    }

    // Generate temporary password
    const tempPassword = generateTempPassword()
    const hashedPassword = await bcrypt.hash(tempPassword, 12)
    const now = new Date().toISOString()

    // Generate admin serial ID (SLCA/AD/A26/001 format)
    const serialId = await generateAdminSerialId()

    // Create user
    const { data: newUser, error } = await supabaseAdmin
      .from('User')
      .insert({
        id: generateId(),
        name: name as string,
        email: (email as string).toLowerCase(),
        password: hashedPassword,
        role: role as UserRole,
        serialId,
        createdAt: now,
        updatedAt: now,
      } as any)
      .select('id, name, email, role, serialId')
      .single()

    if (error) throw error

    // Get the site URL for the login link
    const siteUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const loginUrl = `${siteUrl}/auth/signin`

    // Send welcome email with credentials
    try {
      await sendEmail({
        to: email,
        subject: 'Welcome to Section 8 Landlord Academy - Your Staff Account',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #2563eb;">Welcome to Section 8 Landlord Academy!</h1>
            <p>Hello ${name},</p>
            <p>Your staff account has been created. Here are your login credentials:</p>
            
            <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
              <p style="margin: 5px 0;"><strong>Temporary Password:</strong> ${tempPassword}</p>
              <p style="margin: 5px 0;"><strong>Role:</strong> ${role}</p>
            </div>
            
            <p><a href="${loginUrl}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Login to Your Account</a></p>
            
            <p style="color: #ef4444; font-weight: bold;">⚠️ Please change your password after your first login!</p>
            
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="color: #6b7280; font-size: 12px;">
              This email was sent by Section 8 Landlord Cashflow Academy.
              If you did not expect this email, please contact support.
            </p>
          </div>
        `,
      })
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError)
      // Don't fail the request if email fails
    }

    return NextResponse.json({
      user: newUser,
      tempPassword, // Return for display in UI (one-time view)
      loginUrl,
      message: 'User created successfully. Welcome email sent.',
    })
  } catch (error) {
    console.error('Error creating staff user:', error)
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    )
  }
}

// PATCH - Update user role
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const currentUserId = (session.user as any).id
    const currentUserRole = (session.user as any).role
    
    if (currentUserRole !== 'ADMIN' && currentUserRole !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { userId, role } = body

    if (!userId || !role) {
      return NextResponse.json(
        { error: 'User ID and role are required' },
        { status: 400 }
      )
    }

    // Prevent self-demotion
    if (userId === currentUserId) {
      return NextResponse.json(
        { error: 'You cannot change your own role' },
        { status: 400 }
      )
    }

    // Only ADMIN can assign ADMIN role
    if (role === 'ADMIN' && currentUserRole !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only administrators can assign admin role' },
        { status: 403 }
      )
    }

    const { data: updatedUser, error } = await (supabaseAdmin
      .from('User') as any)
      .update({ role: role as UserRole, updatedAt: new Date().toISOString() })
      .eq('id', userId)
      .select('id, name, email, role')
      .single()

    if (error) throw error

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('Error updating user role:', error)
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    )
  }
}

// DELETE - Remove staff user (demote to student)
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const currentUserId = (session.user as any).id
    const currentUserRole = (session.user as any).role
    
    if (currentUserRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Only admins can remove users' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 })
    }

    // Prevent self-deletion
    if (userId === currentUserId) {
      return NextResponse.json(
        { error: 'You cannot remove your own account' },
        { status: 400 }
      )
    }

    // Demote to STUDENT instead of deleting
    const { error } = await (supabaseAdmin
      .from('User') as any)
      .update({ role: 'STUDENT', updatedAt: new Date().toISOString() })
      .eq('id', userId)

    if (error) throw error

    return NextResponse.json({ message: 'User demoted to student' })
  } catch (error) {
    console.error('Error removing user:', error)
    return NextResponse.json(
      { error: 'Failed to remove user' },
      { status: 500 }
    )
  }
}
