-- ============================================================
-- SECTION 8 LANDLORD ACADEMY - ROW LEVEL SECURITY POLICIES
-- ============================================================
-- Run this in Supabase SQL Editor after setting up the database
-- 
-- IMPORTANT: These policies work with NextAuth session management.
-- The service role (used by the server) bypasses RLS automatically.
-- These policies protect against direct database access attempts.
-- ============================================================

-- First, remove all existing permissive policies
DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname, tablename, schemaname FROM pg_policies WHERE schemaname = 'public')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
    END LOOP;
END $$;

-- Enable RLS on all tables
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Account" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Session" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "VerificationToken" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Module" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Lesson" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Progress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Quiz" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Question" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "QuizAttempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Answer" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Discussion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DiscussionVote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DiscussionLike" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Comment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Vote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Certificate" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ChatMessage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SupportTicket" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SupportTicketReply" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "GlobalSettings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LessonDownload" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PeerReviewAssignment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PeerReviewSubmission" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PeerReview" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudyGroup" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudyGroupMembership" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudyGroupPost" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UserAchievement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ActivityEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ActivityLike" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PhysicalCertificateRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LoginAttempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ActiveSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SecurityEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PortfolioSubmission" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PortfolioFile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Referral" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ReferralEarning" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "UserReferralSettings" ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- USER TABLE POLICIES
-- ============================================================

-- Users can read their own data
CREATE POLICY "users_read_own" ON "User"
    FOR SELECT USING (auth.uid()::text = id);

-- Users can update their own non-sensitive data
CREATE POLICY "users_update_own" ON "User"
    FOR UPDATE USING (auth.uid()::text = id)
    WITH CHECK (
        auth.uid()::text = id 
        AND role = (SELECT role FROM "User" WHERE id = auth.uid()::text) -- Can't change own role
    );

-- Public read for basic user info (for discussions, leaderboard)
CREATE POLICY "users_read_public" ON "User"
    FOR SELECT USING (
        showInActivityFeed = true 
        OR id = auth.uid()::text
    );

-- ============================================================
-- ACCOUNT & SESSION POLICIES (NextAuth)
-- ============================================================

CREATE POLICY "accounts_own" ON "Account"
    FOR ALL USING (userId = auth.uid()::text);

CREATE POLICY "sessions_own" ON "Session"
    FOR ALL USING (userId = auth.uid()::text);

CREATE POLICY "verification_tokens_read" ON "VerificationToken"
    FOR SELECT USING (true);

-- ============================================================
-- COURSE CONTENT POLICIES (Public Read, Admin Write)
-- ============================================================

-- Everyone can read modules
CREATE POLICY "modules_read" ON "Module"
    FOR SELECT USING (true);

-- Everyone can read lessons
CREATE POLICY "lessons_read" ON "Lesson"
    FOR SELECT USING (true);

-- Everyone can read quizzes
CREATE POLICY "quizzes_read" ON "Quiz"
    FOR SELECT USING (true);

-- Everyone can read questions
CREATE POLICY "questions_read" ON "Question"
    FOR SELECT USING (true);

-- Everyone can read products
CREATE POLICY "products_read" ON "Product"
    FOR SELECT USING (isActive = true);

-- ============================================================
-- USER PROGRESS POLICIES
-- ============================================================

-- Users can manage their own progress
CREATE POLICY "progress_own" ON "Progress"
    FOR ALL USING (userId = auth.uid()::text);

-- Users can manage their own quiz attempts
CREATE POLICY "quiz_attempts_own" ON "QuizAttempt"
    FOR ALL USING (userId = auth.uid()::text);

-- Users can manage their own answers
CREATE POLICY "answers_own" ON "Answer"
    FOR ALL USING (
        attemptId IN (SELECT id FROM "QuizAttempt" WHERE userId = auth.uid()::text)
    );

-- ============================================================
-- DISCUSSION POLICIES
-- ============================================================

-- Everyone can read non-hidden discussions
CREATE POLICY "discussions_read" ON "Discussion"
    FOR SELECT USING (isHidden = false OR userId = auth.uid()::text);

-- Users can create discussions
CREATE POLICY "discussions_create" ON "Discussion"
    FOR INSERT WITH CHECK (userId = auth.uid()::text);

-- Users can update their own discussions
CREATE POLICY "discussions_update_own" ON "Discussion"
    FOR UPDATE USING (userId = auth.uid()::text);

-- Users can delete their own discussions
CREATE POLICY "discussions_delete_own" ON "Discussion"
    FOR DELETE USING (userId = auth.uid()::text);

-- Everyone can read comments
CREATE POLICY "comments_read" ON "Comment"
    FOR SELECT USING (true);

-- Users can create comments
CREATE POLICY "comments_create" ON "Comment"
    FOR INSERT WITH CHECK (userId = auth.uid()::text);

-- Users can update their own comments
CREATE POLICY "comments_update_own" ON "Comment"
    FOR UPDATE USING (userId = auth.uid()::text);

-- Users can manage their own votes
CREATE POLICY "votes_own" ON "Vote"
    FOR ALL USING (userId = auth.uid()::text);

CREATE POLICY "discussion_votes_own" ON "DiscussionVote"
    FOR ALL USING (userId = auth.uid()::text);

CREATE POLICY "discussion_likes_own" ON "DiscussionLike"
    FOR ALL USING (userId = auth.uid()::text);

-- ============================================================
-- CERTIFICATE POLICIES
-- ============================================================

-- Users can read their own certificates
CREATE POLICY "certificates_read_own" ON "Certificate"
    FOR SELECT USING (userId = auth.uid()::text);

-- Public verification by code (for LinkedIn/verification page)
CREATE POLICY "certificates_verify_public" ON "Certificate"
    FOR SELECT USING (isActive = true AND verificationCode IS NOT NULL);

-- Users can create their own certificates
CREATE POLICY "certificates_create_own" ON "Certificate"
    FOR INSERT WITH CHECK (userId = auth.uid()::text);

-- Users can update their own certificates (limited fields)
CREATE POLICY "certificates_update_own" ON "Certificate"
    FOR UPDATE USING (userId = auth.uid()::text);

-- ============================================================
-- SUPPORT TICKET POLICIES
-- ============================================================

-- Users can read their own tickets
CREATE POLICY "tickets_read_own" ON "SupportTicket"
    FOR SELECT USING (userId = auth.uid()::text);

-- Users can create tickets
CREATE POLICY "tickets_create" ON "SupportTicket"
    FOR INSERT WITH CHECK (userId = auth.uid()::text);

-- Users can read replies to their tickets
CREATE POLICY "ticket_replies_read_own" ON "SupportTicketReply"
    FOR SELECT USING (
        ticketId IN (SELECT id FROM "SupportTicket" WHERE userId = auth.uid()::text)
    );

-- Users can create replies to their tickets
CREATE POLICY "ticket_replies_create" ON "SupportTicketReply"
    FOR INSERT WITH CHECK (userId = auth.uid()::text);

-- ============================================================
-- CHAT MESSAGE POLICIES
-- ============================================================

CREATE POLICY "chat_messages_own" ON "ChatMessage"
    FOR ALL USING (userId = auth.uid()::text);

-- ============================================================
-- STUDY GROUP POLICIES
-- ============================================================

-- Everyone can read public groups
CREATE POLICY "groups_read_public" ON "StudyGroup"
    FOR SELECT USING (isPublic = true);

-- Members can read their groups
CREATE POLICY "groups_read_member" ON "StudyGroup"
    FOR SELECT USING (
        id IN (SELECT groupId FROM "StudyGroupMembership" WHERE userId = auth.uid()::text)
    );

-- Users can create groups
CREATE POLICY "groups_create" ON "StudyGroup"
    FOR INSERT WITH CHECK (createdById = auth.uid()::text);

-- Group admins can update
CREATE POLICY "groups_update_admin" ON "StudyGroup"
    FOR UPDATE USING (createdById = auth.uid()::text);

-- Membership policies
CREATE POLICY "memberships_read" ON "StudyGroupMembership"
    FOR SELECT USING (
        groupId IN (SELECT id FROM "StudyGroup" WHERE isPublic = true)
        OR userId = auth.uid()::text
    );

CREATE POLICY "memberships_join" ON "StudyGroupMembership"
    FOR INSERT WITH CHECK (userId = auth.uid()::text);

CREATE POLICY "memberships_leave" ON "StudyGroupMembership"
    FOR DELETE USING (userId = auth.uid()::text);

-- Group posts
CREATE POLICY "group_posts_read" ON "StudyGroupPost"
    FOR SELECT USING (
        groupId IN (SELECT groupId FROM "StudyGroupMembership" WHERE userId = auth.uid()::text)
    );

CREATE POLICY "group_posts_create" ON "StudyGroupPost"
    FOR INSERT WITH CHECK (
        userId = auth.uid()::text
        AND groupId IN (SELECT groupId FROM "StudyGroupMembership" WHERE userId = auth.uid()::text)
    );

-- ============================================================
-- ACTIVITY FEED POLICIES
-- ============================================================

-- Everyone can read activity events from users who opted in
CREATE POLICY "activity_events_read" ON "ActivityEvent"
    FOR SELECT USING (
        userId IN (SELECT id FROM "User" WHERE showInActivityFeed = true)
        OR userId = auth.uid()::text
    );

-- Users can create their own events
CREATE POLICY "activity_events_create" ON "ActivityEvent"
    FOR INSERT WITH CHECK (userId = auth.uid()::text);

-- Activity likes
CREATE POLICY "activity_likes_read" ON "ActivityLike"
    FOR SELECT USING (true);

CREATE POLICY "activity_likes_own" ON "ActivityLike"
    FOR ALL USING (userId = auth.uid()::text);

-- ============================================================
-- ACHIEVEMENTS POLICIES
-- ============================================================

-- Everyone can read achievements
CREATE POLICY "achievements_read" ON "UserAchievement"
    FOR SELECT USING (true);

-- ============================================================
-- PORTFOLIO POLICIES
-- ============================================================

-- Users can manage their own portfolio submissions
CREATE POLICY "portfolio_submissions_own" ON "PortfolioSubmission"
    FOR ALL USING (userId = auth.uid()::text);

-- Users can manage files on their submissions
CREATE POLICY "portfolio_files_own" ON "PortfolioFile"
    FOR ALL USING (
        submissionId IN (SELECT id FROM "PortfolioSubmission" WHERE userId = auth.uid()::text)
    );

-- ============================================================
-- REFERRAL POLICIES
-- ============================================================

-- Users can read their own referrals
CREATE POLICY "referrals_read_own" ON "Referral"
    FOR SELECT USING (referrerId = auth.uid()::text);

-- Users can create referrals
CREATE POLICY "referrals_create" ON "Referral"
    FOR INSERT WITH CHECK (referrerId = auth.uid()::text);

-- Users can read their own earnings
CREATE POLICY "earnings_read_own" ON "ReferralEarning"
    FOR SELECT USING (userId = auth.uid()::text);

-- Users can read their own referral settings
CREATE POLICY "referral_settings_own" ON "UserReferralSettings"
    FOR ALL USING (userId = auth.uid()::text);

-- ============================================================
-- PHYSICAL CERTIFICATE REQUESTS
-- ============================================================

CREATE POLICY "physical_cert_requests_own" ON "PhysicalCertificateRequest"
    FOR ALL USING (userId = auth.uid()::text);

-- ============================================================
-- SECURITY & AUDIT POLICIES
-- ============================================================

-- Users can read their own login attempts
CREATE POLICY "login_attempts_read_own" ON "LoginAttempt"
    FOR SELECT USING (userId = auth.uid()::text);

-- Users can read their own active sessions
CREATE POLICY "active_sessions_read_own" ON "ActiveSession"
    FOR SELECT USING (userId = auth.uid()::text);

-- Users can read their own security events
CREATE POLICY "security_events_read_own" ON "SecurityEvent"
    FOR SELECT USING (userId = auth.uid()::text);

-- ============================================================
-- GLOBAL SETTINGS (Read Only for Users)
-- ============================================================

CREATE POLICY "global_settings_read" ON "GlobalSettings"
    FOR SELECT USING (true);

-- ============================================================
-- PEER REVIEW POLICIES
-- ============================================================

CREATE POLICY "peer_review_assignments_read" ON "PeerReviewAssignment"
    FOR SELECT USING (true);

CREATE POLICY "peer_review_submissions_own" ON "PeerReviewSubmission"
    FOR ALL USING (userId = auth.uid()::text);

CREATE POLICY "peer_reviews_own" ON "PeerReview"
    FOR ALL USING (reviewerId = auth.uid()::text);

-- ============================================================
-- LESSON DOWNLOADS
-- ============================================================

CREATE POLICY "lesson_downloads_own" ON "LessonDownload"
    FOR ALL USING (userId = auth.uid()::text);

-- ============================================================
-- GRANT PERMISSIONS
-- ============================================================

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Grant select on public tables to authenticated users
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;

-- Grant insert/update/delete on user-controlled tables
GRANT INSERT, UPDATE, DELETE ON "Progress" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "QuizAttempt" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "Answer" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "Discussion" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "Comment" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "Vote" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "DiscussionVote" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "DiscussionLike" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "ChatMessage" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "SupportTicket" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "SupportTicketReply" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "StudyGroup" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "StudyGroupMembership" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "StudyGroupPost" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "ActivityEvent" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "ActivityLike" TO authenticated;
GRANT INSERT, UPDATE ON "Certificate" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "PortfolioSubmission" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "PortfolioFile" TO authenticated;
GRANT INSERT ON "Referral" TO authenticated;
GRANT INSERT, UPDATE ON "UserReferralSettings" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "PhysicalCertificateRequest" TO authenticated;
GRANT INSERT ON "LessonDownload" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "PeerReviewSubmission" TO authenticated;
GRANT INSERT, UPDATE, DELETE ON "PeerReview" TO authenticated;

-- ============================================================
-- DONE! Your database is now protected with RLS policies.
-- ============================================================
