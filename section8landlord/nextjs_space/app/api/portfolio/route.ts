import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// GET - Fetch user's portfolio submissions
export async function GET(req: NextRequest) {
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

    const { data: submissions, error: submissionsError } = await (supabaseAdmin.from('PortfolioSubmission') as any)
      .select('*, files:PortfolioFile(*)')
      .eq('userId', user.id)
      .order('createdAt', { ascending: false })

    if (submissionsError) {
      throw submissionsError
    }

    return NextResponse.json(submissions)
  } catch (error) {
    console.error('Error fetching portfolio:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create new portfolio submission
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

    const body = await req.json()
    const { title, description, propertyAddress, propertyType, dealValue, status } = body

    const { data: submission, error: createError } = await (supabaseAdmin.from('PortfolioSubmission') as any)
      .insert({
        id: generateId(),
        userId: user.id,
        title,
        description,
        propertyAddress,
        propertyType,
        dealValue: dealValue ? parseFloat(dealValue) : null,
        status: status || 'DRAFT',
        submittedAt: status === 'SUBMITTED' ? new Date().toISOString() : null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .select('*, files:PortfolioFile(*)')
      .single()

    if (createError) {
      throw createError
    }

    return NextResponse.json(submission, { status: 201 })
  } catch (error) {
    console.error('Error creating submission:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH - Update portfolio submission
export async function PATCH(req: NextRequest) {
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

    const body = await req.json()
    const { id, ...updateData } = body

    // Verify ownership
    const { data: existing, error: existingError } = await (supabaseAdmin.from('PortfolioSubmission') as any)
      .select('*')
      .eq('id', id)
      .single()

    if (existingError || !existing || existing.userId !== user.id) {
      return NextResponse.json({ error: 'Not found or unauthorized' }, { status: 404 })
    }

    const { data: submission, error: updateError } = await (supabaseAdmin.from('PortfolioSubmission') as any)
      .update({
        ...updateData,
        submittedAt: updateData.status === 'SUBMITTED' && !existing.submittedAt 
          ? new Date().toISOString() 
          : existing.submittedAt,
        updatedAt: new Date().toISOString(),
      })
      .eq('id', id)
      .select('*, files:PortfolioFile(*)')
      .single()

    if (updateError) {
      throw updateError
    }

    return NextResponse.json(submission)
  } catch (error) {
    console.error('Error updating submission:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
