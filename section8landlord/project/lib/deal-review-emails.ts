/**
 * Transactional emails for the Deal Review pipeline.
 *
 * Each helper sends ONE email and is fail-soft (returns false on error so the
 * caller can decide whether to throw). Templates intentionally avoid any
 * discount language and keep tone direct + professional.
 */

import { sendMailtrapEmail } from './mailtrap-client'
import { supabaseAdmin } from './supabase-db'
import type {
  DealReview,
  DealReviewDecision,
  DealReviewMediaSlot,
} from './supabase/types'
import { MEDIA_SLOT_LABEL } from './deal-review-scoring'

const FROM_EMAIL = process.env.FROM_EMAIL || 'non-reply@mail.section8landlordcourse.online'
const FROM_NAME = process.env.FROM_NAME || 'Section 8 Landlord Mastery'
const SITE_URL = process.env.NEXTAUTH_URL || 'https://section8landlordcourse.online'
const ENABLE_EMAIL_SENDING = process.env.ENABLE_EMAIL_SENDING === 'true'
const ADMIN_NOTIFY_EMAIL = process.env.ADMIN_NOTIFY_EMAIL || ''

// ──────────────────────────────────────────────────────────────────────────
// Wrapper
// ──────────────────────────────────────────────────────────────────────────

function wrap(content: string, ctaUrl?: string, ctaLabel?: string): string {
  const cta = ctaUrl
    ? `<center><a href="${ctaUrl}" style="display:inline-block;background:#fbbf24;color:#0f172a;padding:12px 28px;border-radius:8px;font-weight:bold;text-decoration:none;font-size:15px;margin:18px 0;">${ctaLabel || 'View Submission'}</a></center>`
    : ''
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
  <body style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;line-height:1.6;color:#334155;background:#f1f5f9;margin:0;padding:24px;">
    <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
      <div style="background:#0f172a;padding:20px 28px;color:#fbbf24;font-weight:bold;font-size:16px;">🏠 Section 8 Landlord Mastery — Deal Review</div>
      <div style="padding:28px;">${content}${cta}</div>
      <div style="background:#f8fafc;padding:16px 28px;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;">© ${new Date().getFullYear()} Section 8 Landlord Mastery. You're receiving this because you submitted a property for review on the Pro plan.</div>
    </div>
  </body></html>`
}

async function send(to: string, subject: string, html: string, category: string = 'deal-review'): Promise<boolean> {
  if (!ENABLE_EMAIL_SENDING) {
    console.log(`📧 [DEV MODE] Deal review email to ${to}: ${subject}`)
    return true
  }
  const result = await sendMailtrapEmail({
    to,
    subject,
    html,
    text: html.replace(/<[^>]*>/g, ''),
    category,
  })
  if (!result.success) {
    console.error(`❌ Deal review email failed [${subject}]:`, result.error)
  }
  return result.success
}

// ──────────────────────────────────────────────────────────────────────────
// Helpers to fetch student info
// ──────────────────────────────────────────────────────────────────────────

async function fetchStudent(userId: string): Promise<{ email: string; name: string | null } | null> {
  const { data } = await (supabaseAdmin.from('User') as any)
    .select('email, name')
    .eq('id', userId)
    .single()
  if (!data?.email) return null
  return { email: data.email, name: data.name }
}

function reviewUrl(reviewId: string): string {
  return `${SITE_URL}/deal-review/${reviewId}`
}

function adminReviewUrl(reviewId: string): string {
  return `${SITE_URL}/admin/deal-reviews/${reviewId}`
}

// ──────────────────────────────────────────────────────────────────────────
// 1) Submitted (auto-approve / auto-reject / routed to human)
// ──────────────────────────────────────────────────────────────────────────

export async function sendSubmittedEmail(review: DealReview): Promise<void> {
  const student = await fetchStudent(review.userId)
  if (!student) return

  const isAuto = review.status === 'AUTO_APPROVED' || review.status === 'AUTO_REJECTED'
  const subject = isAuto
    ? review.status === 'AUTO_APPROVED'
      ? `Auto-approved: ${review.propertyAddress}`
      : `Auto-rejected: ${review.propertyAddress}`
    : `In review: ${review.propertyAddress} — decision in 48 hours`

  const verdict =
    review.status === 'AUTO_APPROVED'
      ? `<p><strong>Strong deal.</strong> Auto-score: <strong>${review.autoScore}/100</strong>. Section 8 fundamentals are solid. Use the breakdown on the review page as your due-diligence checklist before making an offer.</p>`
      : review.status === 'AUTO_REJECTED'
        ? `<p><strong>Auto-rejected.</strong> Auto-score: <strong>${review.autoScore}/100</strong>. The breakdown shows where the deal fell short. We've recommended specific course modules to revisit before you keep looking.</p>`
        : `<p>Your submission is in our review queue. A reviewer will analyze it and email you their decision <strong>within 48 hours</strong>. Auto-score so far: <strong>${review.autoScore}/100</strong>.</p>`

  const content = `
    <h2 style="margin-top:0;color:#0f172a;">${subject}</h2>
    <p>Hey ${student.name?.split(' ')[0] || 'there'},</p>
    ${verdict}
    <p style="font-size:13px;color:#64748b;">Property: <strong>${review.propertyAddress}</strong>, ${review.city}, ${review.state}</p>
  `
  await send(student.email, subject, wrap(content, reviewUrl(review.id), 'Open My Review'))
}

// ──────────────────────────────────────────────────────────────────────────
// 2) Needs revision (missing media or reviewer-requested)
// ──────────────────────────────────────────────────────────────────────────

export async function sendNeedsRevisionEmail(review: DealReview, missing: DealReviewMediaSlot[] | null = null): Promise<void> {
  const student = await fetchStudent(review.userId)
  if (!student) return

  const isMissingMedia = !!(missing && missing.length > 0)
  const subject = `Needs revision: ${review.propertyAddress}`

  const missingList = isMissingMedia
    ? `<ul>${missing!.map((s) => `<li>${MEDIA_SLOT_LABEL[s]}</li>`).join('')}</ul>`
    : ''

  const reasonBlock = isMissingMedia
    ? `<p>Your submission is missing required media:</p>${missingList}<p>Upload them on the review page and click "Submit for review" again — <strong>this doesn't burn a quota slot</strong>.</p>`
    : `<p>Your reviewer needs more from you before deciding. Their feedback is on the review page. You have <strong>14 days</strong> to address it and resubmit.</p>`

  const content = `
    <h2 style="margin-top:0;color:#0f172a;">${subject}</h2>
    <p>Hey ${student.name?.split(' ')[0] || 'there'},</p>
    ${reasonBlock}
    ${review.revisionDeadline ? `<p style="font-size:13px;color:#64748b;">Deadline: <strong>${new Date(review.revisionDeadline).toLocaleDateString()}</strong></p>` : ''}
  `
  await send(student.email, subject, wrap(content, reviewUrl(review.id), 'Open & Resubmit'))
}

// ──────────────────────────────────────────────────────────────────────────
// 3) Claimed (reviewer started)
// ──────────────────────────────────────────────────────────────────────────

export async function sendClaimedEmail(review: DealReview): Promise<void> {
  const student = await fetchStudent(review.userId)
  if (!student) return

  const subject = `Your reviewer is on it: ${review.propertyAddress}`
  const content = `
    <h2 style="margin-top:0;color:#0f172a;">A reviewer just claimed your deal</h2>
    <p>Hey ${student.name?.split(' ')[0] || 'there'},</p>
    <p>One of our review associates is now working on <strong>${review.propertyAddress}</strong>. Decision lands in your inbox <strong>within 48 hours</strong> of submission.</p>
  `
  await send(student.email, subject, wrap(content, reviewUrl(review.id), 'View Status'))
}

// ──────────────────────────────────────────────────────────────────────────
// 4) Decision delivered
// ──────────────────────────────────────────────────────────────────────────

const DECISION_LABEL: Record<DealReviewDecision, string> = {
  PURSUE: '✅ PURSUE — strong deal',
  CAUTION: '⚠️ CAUTION — viable with conditions',
  REJECT: '❌ REJECT — do not pursue',
  REVISION_REQUESTED: '↻ Revision Requested',
}

export async function sendDecisionEmail(review: DealReview): Promise<void> {
  const student = await fetchStudent(review.userId)
  if (!student) return
  if (!review.decision) return

  const subject = `Decision: ${DECISION_LABEL[review.decision]} — ${review.propertyAddress}`
  const content = `
    <h2 style="margin-top:0;color:#0f172a;">Your deal review is ready</h2>
    <p>Hey ${student.name?.split(' ')[0] || 'there'},</p>
    <p><strong>${DECISION_LABEL[review.decision]}</strong></p>
    <p>Final score: <strong>${review.humanScore ?? review.autoScore ?? '—'} / 100</strong></p>
    ${
      review.decisionFeedback
        ? `<div style="background:#f1f5f9;border-left:4px solid #fbbf24;padding:12px 16px;margin:14px 0;font-size:14px;white-space:pre-wrap;">${escapeHtml(review.decisionFeedback)}</div>`
        : ''
    }
    <p>Open the review page for the full breakdown and recommended next learning.</p>
  `
  await send(student.email, subject, wrap(content, reviewUrl(review.id), 'See Full Review'))
}

// ──────────────────────────────────────────────────────────────────────────
// 5) SLA warn (36h) + breach (48h) — admin-facing
// ──────────────────────────────────────────────────────────────────────────

export async function sendSlaWarnEmail(review: DealReview): Promise<void> {
  if (!ADMIN_NOTIFY_EMAIL) return
  const subject = `⏰ SLA warning (36h): ${review.propertyAddress}`
  const content = `
    <h2 style="margin-top:0;color:#0f172a;">A review is approaching its 48-hour SLA</h2>
    <p>This deal has been in the queue for 36 hours and has 12 hours before SLA breach.</p>
    <p><strong>${review.propertyAddress}</strong>, ${review.city}, ${review.state}</p>
    <p>Auto-score: ${review.autoScore ?? '—'} / 100</p>
    ${review.assigneeId ? `<p>Currently claimed by reviewer ${review.assigneeId}.</p>` : `<p>Currently <strong>unclaimed</strong>.</p>`}
  `
  await send(ADMIN_NOTIFY_EMAIL, subject, wrap(content, adminReviewUrl(review.id), 'Open in Admin Queue'), 'deal-review-admin')
}

export async function sendSlaBreachEmail(review: DealReview): Promise<void> {
  if (!ADMIN_NOTIFY_EMAIL) return
  const subject = `🚨 SLA BREACHED: ${review.propertyAddress}`
  const content = `
    <h2 style="margin-top:0;color:#dc2626;">SLA breached — 48 hours elapsed without delivery</h2>
    <p>The student is still waiting. This is a soft SLA so no auto-credit was issued, but please action this immediately.</p>
    <p><strong>${review.propertyAddress}</strong>, ${review.city}, ${review.state}</p>
    ${review.assigneeId ? `<p>Currently claimed by reviewer ${review.assigneeId}.</p>` : `<p>Currently <strong>unclaimed</strong>.</p>`}
  `
  await send(ADMIN_NOTIFY_EMAIL, subject, wrap(content, adminReviewUrl(review.id), 'Resolve Now'), 'deal-review-admin')
}

// ──────────────────────────────────────────────────────────────────────────
// utils
// ──────────────────────────────────────────────────────────────────────────

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    } as any)[c]
  )
}
