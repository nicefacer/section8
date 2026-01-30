import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { paymentMethod, amount, certificateType } = await req.json()

    // Verify all modules completed
    const { count: totalLessons } = await supabaseAdmin
      .from('Lesson')
      .select('*', { count: 'exact', head: true })
    
    const { count: completedLessons } = await supabaseAdmin
      .from('Progress')
      .select('*', { count: 'exact', head: true })
      .eq('userId', userId)
      .eq('completed', true)

    const { count: totalQuizzes } = await supabaseAdmin
      .from('Quiz')
      .select('*', { count: 'exact', head: true })
    
    const { data: passedQuizzesData } = await supabaseAdmin
      .from('QuizAttempt')
      .select('quizId')
      .eq('userId', userId)
      .eq('passed', true) as { data: { quizId: string }[] | null }
    
    // Get unique passed quiz IDs
    const passedQuizzes = [...new Set(passedQuizzesData?.map(q => q.quizId) || [])]

    // Check if user has completed all requirements
    if ((completedLessons || 0) < (totalLessons || 0) || passedQuizzes.length < (totalQuizzes || 0)) {
      return NextResponse.json(
        { 
          error: 'You must complete all modules and pass all quizzes before requesting a certificate',
          completionStats: {
            completedLessons: completedLessons || 0,
            totalLessons: totalLessons || 0,
            passedQuizzes: passedQuizzes.length,
            totalQuizzes: totalQuizzes || 0
          }
        },
        { status: 400 }
      )
    }

    // Check if certificate already exists
    const { data: existingCertificate } = await supabaseAdmin
      .from('Certificate')
      .select('*')
      .eq('userId', userId)
      .single() as { data: any; error?: any }

    const certificateId = `SECTION8-${Date.now()}-${userId.slice(0, 8).toUpperCase()}`

    let certificate

    if (existingCertificate) {
      // Update existing certificate with payment info
      const { data: updatedCertificate, error } = await (supabaseAdmin
        .from('Certificate') as any)
        .update({
          hasPaid: true,
          paymentDate: new Date().toISOString(),
          paymentAmount: amount,
          paymentMethod,
          // isActive remains false until admin activates it
        })
        .eq('id', existingCertificate.id)
        .select()
        .single()
      
      if (error) throw error
      certificate = updatedCertificate
    } else {
      // Create new certificate with payment info
      const { data: newCertificate, error } = await (supabaseAdmin
        .from('Certificate') as any)
        .insert({
          id: generateId(),
          userId,
          certificateId,
          studentName: session.user?.name || 'Student',
          hasPaid: true,
          paymentDate: new Date().toISOString(),
          paymentAmount: amount,
          paymentMethod,
          isActive: false, // Will be activated by admin
        })
        .select()
        .single()
      
      if (error) throw error
      certificate = newCertificate
    }

    // If requesting physical certificate, create request
    if (certificateType === 'physical') {
      const { error: requestError } = await (supabaseAdmin
        .from('PhysicalCertificateRequest') as any)
        .insert({
          id: generateId(),
          userId,
          certificateId: certificate.id,
          fullName: session.user?.name || 'Student',
          addressLine1: 'Pending',
          city: 'Pending',
          state: 'Pending',
          zipCode: 'Pending',
          status: 'PENDING',
        })
      
      if (requestError) throw requestError
    }

    return NextResponse.json({
      success: true,
      message: 'Payment received. Your certificate will be activated by admin within 24 hours.',
      certificate: {
        id: certificate.id,
        certificateId: certificate.certificateId,
        hasPaid: certificate.hasPaid,
        isActive: certificate.isActive,
      },
    })
  } catch (error) {
    console.error('Certificate payment error:', error)
    return NextResponse.json(
      { error: 'Failed to process payment' },
      { status: 500 }
    )
  }
}
