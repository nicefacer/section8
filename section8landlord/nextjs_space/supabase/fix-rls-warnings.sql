-- ============================================================
-- FIX RLS POLICY WARNINGS - Section 8 Landlord Academy
-- ============================================================
-- Run this in Supabase SQL Editor to fix the "RLS Policy Always True" warnings
--
-- ARCHITECTURE EXPLANATION:
-- - Your app uses NextAuth (not Supabase Auth) for authentication
-- - All API routes use the service_role key which BYPASSES RLS
-- - These policies protect against direct database access via anon key
-- - The service role continues to work unrestricted (by design)
-- ============================================================

-- Step 1: Drop all the permissive "service_role_all_*" policies
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (
        SELECT policyname, tablename 
        FROM pg_policies 
        WHERE schemaname = 'public' 
        AND policyname LIKE 'service_role_all_%'
    )
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
        RAISE NOTICE 'Dropped policy: % on table %', r.policyname, r.tablename;
    END LOOP;
END $$;

-- Step 2: Ensure RLS is enabled on all tables
ALTER TABLE IF EXISTS "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "VerificationToken" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Module" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Lesson" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Progress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Quiz" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Question" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "QuizAttempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Answer" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Discussion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "DiscussionVote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "DiscussionLike" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Comment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Vote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Certificate" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "ChatMessage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "SupportTicket" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "SupportTicketReply" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "GlobalSettings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "LessonDownload" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "PeerReviewAssignment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "PeerReviewSubmission" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "PeerReview" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "StudyGroup" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "StudyGroupMembership" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "StudyGroupPost" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "UserAchievement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "ActivityEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "ActivityLike" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "PhysicalCertificateRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "LoginAttempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "ActiveSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "SecurityEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "PortfolioSubmission" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "PortfolioFile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "Referral" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "ReferralEarning" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "UserReferralSettings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "CommentVote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "QuizAnswer" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "QuizQuestion" ENABLE ROW LEVEL SECURITY;

-- Step 3: Create DENY ALL policies for anon role (blocks direct access)
-- Since you use service_role in your API, these don't affect your app
-- They only block someone trying to access your DB directly with the anon key

-- User table - no direct access
CREATE POLICY "deny_anon_user" ON "User"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- Account table - no direct access  
CREATE POLICY "deny_anon_account" ON "Account"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- Session table - no direct access
CREATE POLICY "deny_anon_session" ON "Session"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- VerificationToken - no direct access
CREATE POLICY "deny_anon_verification_token" ON "VerificationToken"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- Progress - no direct access (user data)
CREATE POLICY "deny_anon_progress" ON "Progress"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- QuizAttempt - no direct access
CREATE POLICY "deny_anon_quiz_attempt" ON "QuizAttempt"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- Answer - no direct access
CREATE POLICY "deny_anon_answer" ON "Answer"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- Certificate - no direct access
CREATE POLICY "deny_anon_certificate" ON "Certificate"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- ChatMessage - no direct access
CREATE POLICY "deny_anon_chat_message" ON "ChatMessage"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- SupportTicket - no direct access
CREATE POLICY "deny_anon_support_ticket" ON "SupportTicket"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- SupportTicketReply - no direct access
CREATE POLICY "deny_anon_support_ticket_reply" ON "SupportTicketReply"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- LoginAttempt - no direct access (security sensitive)
CREATE POLICY "deny_anon_login_attempt" ON "LoginAttempt"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- ActiveSession - no direct access (security sensitive)
CREATE POLICY "deny_anon_active_session" ON "ActiveSession"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- SecurityEvent - no direct access (security sensitive)
CREATE POLICY "deny_anon_security_event" ON "SecurityEvent"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- PortfolioSubmission - no direct access
CREATE POLICY "deny_anon_portfolio_submission" ON "PortfolioSubmission"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- PortfolioFile - no direct access
CREATE POLICY "deny_anon_portfolio_file" ON "PortfolioFile"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- Referral - no direct access
CREATE POLICY "deny_anon_referral" ON "Referral"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- ReferralEarning - no direct access
CREATE POLICY "deny_anon_referral_earning" ON "ReferralEarning"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- UserReferralSettings - no direct access
CREATE POLICY "deny_anon_user_referral_settings" ON "UserReferralSettings"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- PhysicalCertificateRequest - no direct access
CREATE POLICY "deny_anon_physical_cert_request" ON "PhysicalCertificateRequest"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- LessonDownload - no direct access
CREATE POLICY "deny_anon_lesson_download" ON "LessonDownload"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- PeerReviewSubmission - no direct access
CREATE POLICY "deny_anon_peer_review_submission" ON "PeerReviewSubmission"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- PeerReview - no direct access
CREATE POLICY "deny_anon_peer_review" ON "PeerReview"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- UserAchievement - no direct access
CREATE POLICY "deny_anon_user_achievement" ON "UserAchievement"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- ActivityLike - no direct access
CREATE POLICY "deny_anon_activity_like" ON "ActivityLike"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- Vote - no direct access
CREATE POLICY "deny_anon_vote" ON "Vote"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- DiscussionVote - no direct access
CREATE POLICY "deny_anon_discussion_vote" ON "DiscussionVote"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- DiscussionLike - no direct access
CREATE POLICY "deny_anon_discussion_like" ON "DiscussionLike"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- StudyGroupMembership - no direct access
CREATE POLICY "deny_anon_study_group_membership" ON "StudyGroupMembership"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- StudyGroupPost - no direct access
CREATE POLICY "deny_anon_study_group_post" ON "StudyGroupPost"
    AS RESTRICTIVE FOR ALL TO anon
    USING (false);

-- Step 4: Allow READ-ONLY access to public content tables via anon key
-- This is safe - course content is meant to be public

-- Module - public read only
CREATE POLICY "anon_read_module" ON "Module"
    FOR SELECT TO anon
    USING (true);

-- Lesson - public read only
CREATE POLICY "anon_read_lesson" ON "Lesson"
    FOR SELECT TO anon
    USING (true);

-- Quiz - public read only
CREATE POLICY "anon_read_quiz" ON "Quiz"
    FOR SELECT TO anon
    USING (true);

-- Question - public read only
CREATE POLICY "anon_read_question" ON "Question"
    FOR SELECT TO anon
    USING (true);

-- Discussion - public read (non-hidden only)
CREATE POLICY "anon_read_discussion" ON "Discussion"
    FOR SELECT TO anon
    USING ("isHidden" = false);

-- Comment - public read only
CREATE POLICY "anon_read_comment" ON "Comment"
    FOR SELECT TO anon
    USING (true);

-- StudyGroup - public read only (public groups)
CREATE POLICY "anon_read_study_group" ON "StudyGroup"
    FOR SELECT TO anon
    USING ("isPublic" = true);

-- ActivityEvent - public read only (for activity feed)
CREATE POLICY "anon_read_activity_event" ON "ActivityEvent"
    FOR SELECT TO anon
    USING (true);

-- Product - public read only (active products)
CREATE POLICY "anon_read_product" ON "Product"
    FOR SELECT TO anon
    USING ("isActive" = true);

-- GlobalSettings - public read only
CREATE POLICY "anon_read_global_settings" ON "GlobalSettings"
    FOR SELECT TO anon
    USING (true);

-- PeerReviewAssignment - public read only
CREATE POLICY "anon_read_peer_review_assignment" ON "PeerReviewAssignment"
    FOR SELECT TO anon
    USING (true);

-- Step 5: Block write operations on public tables from anon
CREATE POLICY "deny_anon_write_module" ON "Module"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_module" ON "Module"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_module" ON "Module"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_lesson" ON "Lesson"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_lesson" ON "Lesson"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_lesson" ON "Lesson"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_quiz" ON "Quiz"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_quiz" ON "Quiz"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_quiz" ON "Quiz"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_question" ON "Question"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_question" ON "Question"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_question" ON "Question"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_discussion" ON "Discussion"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_discussion" ON "Discussion"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_discussion" ON "Discussion"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_comment" ON "Comment"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_comment" ON "Comment"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_comment" ON "Comment"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_study_group" ON "StudyGroup"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_study_group" ON "StudyGroup"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_study_group" ON "StudyGroup"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_activity_event" ON "ActivityEvent"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_activity_event" ON "ActivityEvent"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_activity_event" ON "ActivityEvent"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_product" ON "Product"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_product" ON "Product"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_product" ON "Product"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_global_settings" ON "GlobalSettings"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_global_settings" ON "GlobalSettings"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_global_settings" ON "GlobalSettings"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

CREATE POLICY "deny_anon_write_peer_review_assignment" ON "PeerReviewAssignment"
    AS RESTRICTIVE FOR INSERT TO anon
    WITH CHECK (false);
CREATE POLICY "deny_anon_update_peer_review_assignment" ON "PeerReviewAssignment"
    AS RESTRICTIVE FOR UPDATE TO anon
    USING (false);
CREATE POLICY "deny_anon_delete_peer_review_assignment" ON "PeerReviewAssignment"
    AS RESTRICTIVE FOR DELETE TO anon
    USING (false);

-- ============================================================
-- DONE! 
-- ============================================================
-- After running this script:
-- 1. The permissive "service_role_all_*" policies are removed
-- 2. RLS is enabled on all tables
-- 3. Anonymous users (using anon key) are blocked from sensitive data
-- 4. Public content (modules, lessons, quizzes) is read-only for anon
-- 5. Your server (using service_role key) continues to work normally
-- ============================================================
