import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'
import bcrypt from 'bcryptjs'

type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'TEACHING_ASSISTANT' | 'ADMIN'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, name, role } = body

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Normalize email to lowercase for consistency
    const normalizedEmail = email.toLowerCase().trim()

    // Check if user exists
    const { data: existingUser } = await (supabaseAdmin.from('User') as any)
      .select('id')
      .eq('email', normalizedEmail)
      .single()

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    // Validate and normalize role
    let userRole: UserRole = 'STUDENT'
    if (role) {
      const roleUpper = role.toUpperCase()
      if (roleUpper === 'STUDENT') {
        userRole = 'STUDENT'
      } else if (roleUpper === 'INSTRUCTOR') {
        userRole = 'INSTRUCTOR'
      } else if (roleUpper === 'TEACHING_ASSISTANT') {
        userRole = 'TEACHING_ASSISTANT'
      }
    }

    const now = new Date().toISOString()
    
    const { data: user, error } = await (supabaseAdmin.from('User') as any)
      .insert({
        id: generateId(),
        email: normalizedEmail,
        password: hashedPassword,
        name,
        role: userRole,
        createdAt: now,
        updatedAt: now,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating user:', error)
      return NextResponse.json(
        { error: 'Failed to create user' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
