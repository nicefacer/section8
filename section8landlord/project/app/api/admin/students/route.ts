import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import bcrypt from 'bcryptjs'
import { sendWelcomeEmail } from '@/lib/email-service'
import { generateStudentSerialId } from '@/lib/serial-id'

// Generate a secure random password
function generateTempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%'
  let password = ''
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

// POST - Create a new student account (Admin only)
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
    const { name, email, hasPaid = true, sendEmail: shouldSendEmail = true } = body

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      )
    }

    // Validate and normalize email
    const normalizedEmail = email.toLowerCase().trim()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Check if email already exists
    const { data: existingUser } = await supabaseAdmin
      .from('User')
      .select('id')
      .eq('email', normalizedEmail)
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

    // Generate serial student ID (SLCA/A26/00100 format)
    const serialId = await generateStudentSerialId()

    // Create student user
    const { data: newUser, error } = await supabaseAdmin
      .from('User')
      .insert({
        id: generateId(),
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: 'STUDENT',
        serialId,
        hasPaid: hasPaid,
        mustChangePassword: true,
        createdAt: now,
        updatedAt: now,
      } as any)
      .select('id, name, email, role, hasPaid, serialId')
      .single()

    if (error) {
      console.error('Error creating student:', error)
      throw error
    }

    // Get the site URL for the login link
    const siteUrl = process.env.NEXTAUTH_URL?.replace(/["']/g, '') || 'https://section8landlordcourse.online'
    const loginUrl = `${siteUrl}/auth/student-login`
    const courseUrl = `${siteUrl}/course`
    const dashboardUrl = currentUserRole === 'ADMIN' || currentUserRole === 'INSTRUCTOR' || currentUserRole === 'TEACHING_ASSISTANT' ? `${siteUrl}/admin` : `${siteUrl}/dashboard`

    // Send welcome email with credentials
    let emailSent = false
    if (shouldSendEmail) {
      try {
        await sendWelcomeEmail({
          email: normalizedEmail,
          name: name.trim(),
          password: tempPassword,
          loginUrl,
          coursePortalUrl: courseUrl,
        })
        emailSent = true
      } catch (emailError) {
        console.error('Failed to send welcome email:', emailError)
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({
      user: newUser,
      tempPassword, // Return for display in UI (one-time view)
      loginUrl,
      emailSent,
      message: emailSent 
        ? 'Student account created successfully. Welcome email sent.'
        : 'Student account created successfully. Email sending skipped or failed.',
    })
  } catch (error) {
    console.error('Error creating student account:', error)
    return NextResponse.json(
      { error: 'Failed to create student account' },
      { status: 500 }
    )
  }
}
