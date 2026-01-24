import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-db'

/**
 * Cleanup unauthorized accounts
 * 
 * This endpoint deletes accounts that:
 * - Were not created by payment (hasPaid = false)
 * - Were not created by admin (createdByAdmin = false)
 * - Are older than 24 hours (grace period)
 * 
 * Should be called by a cron job daily
 * 
 * POST /api/admin/cleanup-accounts
 */

// Secret key for cron job authentication
const CRON_SECRET = process.env.CRON_SECRET

export async function POST(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get('authorization')
    const cronSecret = request.headers.get('x-cron-secret')
    
    if (CRON_SECRET && cronSecret !== CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Find unauthorized accounts older than 24 hours
    const cutoffDate = new Date()
    cutoffDate.setHours(cutoffDate.getHours() - 24) // 24 hour grace period

    const { data: unauthorizedAccounts, error: fetchError } = await supabaseAdmin
      .from('User')
      .select('id, email, createdAt')
      .eq('hasPaid', false)
      .eq('createdByAdmin', false)
      .eq('role', 'STUDENT')
      .lt('createdAt', cutoffDate.toISOString())

    if (fetchError) throw fetchError

    if (!unauthorizedAccounts || unauthorizedAccounts.length === 0) {
      console.log('No unauthorized accounts to clean up')
      return NextResponse.json({
        success: true,
        message: 'No unauthorized accounts found',
        deletedCount: 0,
      })
    }

    console.log(`Found ${unauthorizedAccounts.length} unauthorized accounts to delete`)

    // Delete related records first (to avoid foreign key constraints)
    const userIds = unauthorizedAccounts.map((u) => u.id)

    // Delete in order of dependencies
    await supabaseAdmin.from('ActivityLike').delete().in('userId', userIds)
    await supabaseAdmin.from('ActivityEvent').delete().in('userId', userIds)
    await supabaseAdmin.from('Vote').delete().in('userId', userIds)
    await supabaseAdmin.from('DiscussionVote').delete().in('userId', userIds)
    await supabaseAdmin.from('DiscussionLike').delete().in('userId', userIds)
    await supabaseAdmin.from('Comment').delete().in('userId', userIds)
    await supabaseAdmin.from('Discussion').delete().in('userId', userIds)
    
    // Delete answers for quiz attempts by these users
    const { data: attempts } = await supabaseAdmin
      .from('QuizAttempt')
      .select('id')
      .in('userId', userIds)
    
    if (attempts && attempts.length > 0) {
      const attemptIds = attempts.map(a => a.id)
      await supabaseAdmin.from('Answer').delete().in('attemptId', attemptIds)
    }
    
    await supabaseAdmin.from('QuizAttempt').delete().in('userId', userIds)
    await supabaseAdmin.from('Progress').delete().in('userId', userIds)
    await supabaseAdmin.from('Certificate').delete().in('userId', userIds)
    await supabaseAdmin.from('ChatMessage').delete().in('userId', userIds)
    await supabaseAdmin.from('SupportTicketReply').delete().in('userId', userIds)
    await supabaseAdmin.from('SupportTicket').delete().in('userId', userIds)
    await supabaseAdmin.from('LessonDownload').delete().in('userId', userIds)
    await supabaseAdmin.from('PeerReview').delete().in('reviewerId', userIds)
    await supabaseAdmin.from('PeerReviewSubmission').delete().in('userId', userIds)
    await supabaseAdmin.from('StudyGroupPost').delete().in('userId', userIds)
    await supabaseAdmin.from('StudyGroupMembership').delete().in('userId', userIds)
    await supabaseAdmin.from('StudyGroup').delete().in('createdById', userIds)
    await supabaseAdmin.from('UserAchievement').delete().in('userId', userIds)
    await supabaseAdmin.from('PhysicalCertificateRequest').delete().in('userId', userIds)
    await supabaseAdmin.from('LoginAttempt').delete().in('userId', userIds)
    await supabaseAdmin.from('ActiveSession').delete().in('userId', userIds)
    await supabaseAdmin.from('SecurityEvent').delete().in('userId', userIds)
    
    // Delete portfolio files for submissions by these users
    const { data: submissions } = await supabaseAdmin
      .from('PortfolioSubmission')
      .select('id')
      .in('userId', userIds)
    
    if (submissions && submissions.length > 0) {
      const submissionIds = submissions.map(s => s.id)
      await supabaseAdmin.from('PortfolioFile').delete().in('submissionId', submissionIds)
    }
    
    await supabaseAdmin.from('PortfolioSubmission').delete().in('userId', userIds)
    await supabaseAdmin.from('ReferralEarning').delete().in('userId', userIds)
    await supabaseAdmin.from('UserReferralSettings').delete().in('userId', userIds)
    await supabaseAdmin.from('Referral').delete().in('referrerId', userIds)
    await supabaseAdmin.from('Referral').delete().in('referredUserId', userIds)
    await supabaseAdmin.from('Session').delete().in('userId', userIds)
    await supabaseAdmin.from('Account').delete().in('userId', userIds)

    // Finally delete the users
    const { error: deleteError } = await supabaseAdmin
      .from('User')
      .delete()
      .in('id', userIds)

    if (deleteError) throw deleteError

    console.log(`✅ Deleted ${unauthorizedAccounts.length} unauthorized accounts`)

    // Log deleted accounts for audit
    for (const account of unauthorizedAccounts) {
      console.log(`Deleted unauthorized account: ${account.email} (created: ${account.createdAt})`)
    }

    return NextResponse.json({
      success: true,
      message: `Deleted ${unauthorizedAccounts.length} unauthorized accounts`,
      deletedCount: unauthorizedAccounts.length,
      deletedEmails: unauthorizedAccounts.map((u) => u.email),
    })

  } catch (error) {
    console.error('Error cleaning up accounts:', error)
    return NextResponse.json(
      { error: 'Failed to cleanup accounts' },
      { status: 500 }
    )
  }
}

// GET endpoint to check cleanup status (admin only)
export async function GET(request: NextRequest) {
  try {
    const cutoffDate = new Date()
    cutoffDate.setHours(cutoffDate.getHours() - 24)

    const { count: pendingCleanup } = await supabaseAdmin
      .from('User')
      .select('id', { count: 'exact', head: true })
      .eq('hasPaid', false)
      .eq('createdByAdmin', false)
      .eq('role', 'STUDENT')
      .lt('createdAt', cutoffDate.toISOString())

    const { count: recentUnauthorized } = await supabaseAdmin
      .from('User')
      .select('id', { count: 'exact', head: true })
      .eq('hasPaid', false)
      .eq('createdByAdmin', false)
      .eq('role', 'STUDENT')
      .gte('createdAt', cutoffDate.toISOString())

    return NextResponse.json({
      pendingCleanup: pendingCleanup || 0,
      recentUnauthorized: recentUnauthorized || 0,
      gracePeriodHours: 24,
    })

  } catch (error) {
    return NextResponse.json({ error: 'Failed to get status' }, { status: 500 })
  }
}
    })

    return NextResponse.json({
      pendingCleanup,
      recentUnauthorized,
      gracePeriodHours: 24,
    })

  } catch (error) {
    return NextResponse.json({ error: 'Failed to get status' }, { status: 500 })
  }
}
