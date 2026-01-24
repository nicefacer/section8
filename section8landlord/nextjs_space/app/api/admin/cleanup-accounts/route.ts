import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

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

    const unauthorizedAccounts = await prisma.user.findMany({
      where: {
        hasPaid: false,
        createdByAdmin: false,
        role: 'STUDENT', // Only clean up student accounts
        createdAt: {
          lt: cutoffDate,
        },
      },
      select: {
        id: true,
        email: true,
        createdAt: true,
      },
    })

    if (unauthorizedAccounts.length === 0) {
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
    await prisma.activityLike.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.activityEvent.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.vote.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.discussionVote.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.discussionLike.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.comment.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.discussion.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.answer.deleteMany({ where: { attempt: { userId: { in: userIds } } } })
    await prisma.quizAttempt.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.progress.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.certificate.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.chatMessage.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.supportTicketReply.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.supportTicket.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.lessonDownload.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.peerReview.deleteMany({ where: { reviewerId: { in: userIds } } })
    await prisma.peerReviewSubmission.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.studyGroupPost.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.studyGroupMembership.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.studyGroup.deleteMany({ where: { createdById: { in: userIds } } })
    await prisma.userAchievement.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.physicalCertificateRequest.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.loginAttempt.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.activeSession.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.securityEvent.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.portfolioFile.deleteMany({ where: { submission: { userId: { in: userIds } } } })
    await prisma.portfolioSubmission.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.referralEarning.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.userReferralSettings.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.referral.deleteMany({ where: { referrerId: { in: userIds } } })
    await prisma.referral.deleteMany({ where: { referredUserId: { in: userIds } } })
    await prisma.session.deleteMany({ where: { userId: { in: userIds } } })
    await prisma.account.deleteMany({ where: { userId: { in: userIds } } })

    // Finally delete the users
    const result = await prisma.user.deleteMany({
      where: {
        id: { in: userIds },
      },
    })

    console.log(`✅ Deleted ${result.count} unauthorized accounts`)

    // Log deleted accounts for audit
    for (const account of unauthorizedAccounts) {
      console.log(`Deleted unauthorized account: ${account.email} (created: ${account.createdAt})`)
    }

    return NextResponse.json({
      success: true,
      message: `Deleted ${result.count} unauthorized accounts`,
      deletedCount: result.count,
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

    const pendingCleanup = await prisma.user.count({
      where: {
        hasPaid: false,
        createdByAdmin: false,
        role: 'STUDENT',
        createdAt: { lt: cutoffDate },
      },
    })

    const recentUnauthorized = await prisma.user.count({
      where: {
        hasPaid: false,
        createdByAdmin: false,
        role: 'STUDENT',
        createdAt: { gte: cutoffDate },
      },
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
