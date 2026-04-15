-- 90-Day Property Acquisition System Database Schema
-- This migration creates tables for tracking student progress through their 90-day journey

-- Student 90-Day Progress Table
CREATE TABLE IF NOT EXISTS "Student90DayProgress" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "startDate" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "endDate" TIMESTAMP WITH TIME ZONE, -- 90 days from start
  "currentWeek" INTEGER DEFAULT 1,
  "overallProgress" INTEGER DEFAULT 0, -- 0-100 percentage
  "daysActive" INTEGER DEFAULT 0,
  "lastActiveAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "isCompleted" BOOLEAN DEFAULT FALSE,
  "completedAt" TIMESTAMP WITH TIME ZONE,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE("userId")
);

-- Weekly Tasks Table - Defines what tasks exist for each week
CREATE TABLE IF NOT EXISTS "WeeklyTask" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  week INTEGER NOT NULL, -- 1-12
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- 'video', 'tool', 'action', 'milestone'
  "moduleId" TEXT REFERENCES "Module"(id), -- Optional link to course module
  "lessonId" TEXT REFERENCES "Lesson"(id), -- Optional link to specific lesson
  "toolName" TEXT, -- For tool-related tasks
  "estimatedMinutes" INTEGER, -- Time to complete
  "sortOrder" INTEGER DEFAULT 0,
  "isRequired" BOOLEAN DEFAULT TRUE,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Student Task Completions - Tracks what each student has completed
CREATE TABLE IF NOT EXISTS "StudentTaskCompletion" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "taskId" TEXT NOT NULL REFERENCES "WeeklyTask"(id) ON DELETE CASCADE,
  "week" INTEGER NOT NULL,
  "isCompleted" BOOLEAN DEFAULT FALSE,
  "completedAt" TIMESTAMP WITH TIME ZONE,
  "notes" TEXT, -- Student can add notes about completion
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE("userId", "taskId")
);

-- Badges/Achievements Table
CREATE TABLE IF NOT EXISTS "Badge" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon TEXT NOT NULL, -- Lucide icon name
  color TEXT DEFAULT 'blue', -- Badge color theme
  requirement TEXT NOT NULL, -- Description of how to earn
  "requirementType" TEXT NOT NULL, -- 'weeks_completed', 'tasks_count', 'milestone', 'streak'
  "requirementValue" INTEGER NOT NULL, -- Number needed
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Student Badges - Tracks earned badges
CREATE TABLE IF NOT EXISTS "StudentBadge" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "badgeId" TEXT NOT NULL REFERENCES "Badge"(id) ON DELETE CASCADE,
  "earnedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE("userId", "badgeId")
);

-- Reminder Settings - Student preferences for notifications
CREATE TABLE IF NOT EXISTS "StudentReminder" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "emailEnabled" BOOLEAN DEFAULT TRUE,
  "browserEnabled" BOOLEAN DEFAULT TRUE,
  "reminderFrequency" TEXT DEFAULT 'daily', -- 'daily', 'weekly', 'none'
  "lastReminderSent" TIMESTAMP WITH TIME ZONE,
  "nextReminderAt" TIMESTAMP WITH TIME ZONE,
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE("userId")
);

-- Activity Log - Tracks student actions for automatic progress detection
CREATE TABLE IF NOT EXISTS "StudentActivity" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "activityType" TEXT NOT NULL, -- 'video_watch', 'tool_download', 'quiz_complete', 'login', 'task_complete'
  "activityData" JSONB, -- Additional data about the activity
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_student_progress_user ON "Student90DayProgress"("userId");
CREATE INDEX IF NOT EXISTS idx_student_progress_active ON "Student90DayProgress"("lastActiveAt");
CREATE INDEX IF NOT EXISTS idx_task_completion_user ON "StudentTaskCompletion"("userId");
CREATE INDEX IF NOT EXISTS idx_task_completion_task ON "StudentTaskCompletion"("taskId");
CREATE INDEX IF NOT EXISTS idx_weekly_task_week ON "WeeklyTask"(week);
CREATE INDEX IF NOT EXISTS idx_student_badge_user ON "StudentBadge"("userId");
CREATE INDEX IF NOT EXISTS idx_student_activity_user ON "StudentActivity"("userId");
CREATE INDEX IF NOT EXISTS idx_student_activity_type ON "StudentActivity"("activityType");

-- Insert default weekly tasks based on course curriculum
-- Week 1: Foundation & Module 1
INSERT INTO "WeeklyTask" (week, title, description, category, "estimatedMinutes", "sortOrder") VALUES
(1, 'Watch: Section 8 Reality Check Intro', 'Complete Module 1, Lesson 1: Understanding Section 8 fundamentals', 'video', 30, 1),
(1, 'Download: Market Analysis Worksheet', 'Download and review the market analysis worksheet from tools', 'tool', 15, 2),
(1, 'Action: Research Your Local PHA', 'Find and bookmark your local Public Housing Authority website', 'action', 45, 3),
(1, 'Milestone: Complete Week 1 Checklist', 'Finish all Week 1 tasks to earn your first badge', 'milestone', 10, 4);

-- Week 2: Business Setup & Module 2
INSERT INTO "WeeklyTask" (week, title, description, category, "estimatedMinutes", "sortOrder") VALUES
(2, 'Watch: Building Your Business Foundation', 'Complete Module 2: Business entity setup and team building', 'video', 45, 1),
(2, 'Download: Business Plan Template', 'Download the Section 8 business plan template', 'tool', 20, 2),
(2, 'Action: Research 3 Potential Markets', 'Use the market analysis tool to research 3 target markets', 'action', 60, 3),
(2, 'Action: Set Up Business Entity', 'Start the process of creating your LLC or business entity', 'action', 30, 4);

-- Week 3: Market Selection Deep Dive
INSERT INTO "WeeklyTask" (week, title, description, category, "estimatedMinutes", "sortOrder") VALUES
(3, 'Watch: Market Selection Strategy', 'Complete Module 3: Data-driven market analysis', 'video', 40, 1),
(3, 'Download: FMR Comparison Tool', 'Download the Fair Market Rent comparison spreadsheet', 'tool', 15, 2),
(3, 'Action: Analyze 5 ZIP Codes', 'Use FMR data to analyze 5 potential ZIP codes in your target market', 'action', 90, 3),
(3, 'Milestone: Complete Market Selection', 'Finalize your top 2 target markets', 'milestone', 15, 4);

-- Week 4: Risk Management & Legal
INSERT INTO "WeeklyTask" (week, title, description, category, "estimatedMinutes", "sortOrder") VALUES
(4, 'Watch: Risk, Regulation & Failure Modes', 'Complete Module 4: Legal requirements and risk mitigation', 'video', 35, 1),
(4, 'Download: Compliance Checklist', 'Download the Section 8 compliance checklist', 'tool', 15, 2),
(4, 'Action: Review Local Regulations', 'Research landlord-tenant laws in your target state', 'action', 60, 3),
(4, 'Action: Identify Risk Factors', 'List potential risks in your market and mitigation strategies', 'action', 30, 4);

-- Week 5-6: Property Acquisition
INSERT INTO "WeeklyTask" (week, title, description, category, "estimatedMinutes", "sortOrder") VALUES
(5, 'Watch: Property Acquisition Fundamentals', 'Complete Module 5 Part 1: Finding properties below market value', 'video', 45, 1),
(5, 'Download: Property Analysis Calculator', 'Download the property ROI calculator', 'tool', 15, 2),
(5, 'Action: Set Up Property Alerts', 'Configure deal alerts on Zillow, Realtor.com, and Deal Engine', 'action', 45, 3),
(5, 'Action: Analyze 3 Sample Properties', 'Use the calculator to analyze 3 potential properties', 'action', 60, 4),

(6, 'Watch: Advanced Acquisition Strategies', 'Complete Module 5 Part 2: Negotiation and offer strategies', 'video', 50, 1),
(6, 'Download: Offer Letter Templates', 'Download the Section 8 offer letter templates', 'tool', 20, 2),
(6, 'Action: Contact 3 Property Owners', 'Reach out to 3 property owners or agents in your market', 'action', 90, 3),
(6, 'Milestone: Submit First Offer', 'Submit your first property offer or letter of intent', 'milestone', 30, 4);

-- Week 7-8: Inspection Preparation
INSERT INTO "WeeklyTask" (week, title, description, category, "estimatedMinutes", "sortOrder") VALUES
(7, 'Watch: The Inspection Process', 'Complete Module 6: HQS inspection requirements', 'video', 40, 1),
(7, 'Download: Inspection Checklist', 'Download the comprehensive HQS inspection checklist', 'tool', 15, 2),
(7, 'Action: Identify 3 Inspectors', 'Research and contact 3 certified HUD inspectors in your area', 'action', 60, 3),
(7, 'Action: Review Common Failures', 'Study common inspection failures and how to prevent them', 'action', 30, 4),

(8, 'Watch: Property Preparation', 'Complete property prep and renovation planning module', 'video', 35, 1),
(8, 'Download: Renovation Budget Template', 'Download the renovation cost estimator', 'tool', 20, 2),
(8, 'Action: Create Renovation Budget', 'Create a budget for a sample property in your market', 'action', 75, 3),
(8, 'Action: Find 3 Contractors', 'Research and contact 3 renovation contractors', 'action', 60, 4);

-- Week 9-10: Tenant Relations & Management
INSERT INTO "WeeklyTask" (week, title, description, category, "estimatedMinutes", "sortOrder") VALUES
(9, 'Watch: Tenant Screening & Relations', 'Complete tenant management module', 'video', 40, 1),
(9, 'Download: Tenant Screening Checklist', 'Download the comprehensive screening checklist', 'tool', 15, 2),
(9, 'Action: Research Property Management Options', 'Compare self-management vs property management companies', 'action', 60, 3),
(9, 'Action: Create Tenant Application', 'Draft your tenant application and screening criteria', 'action', 45, 4),

(10, 'Watch: Lease Up & Move-In', 'Complete the lease execution and move-in module', 'video', 35, 1),
(10, 'Download: Section 8 Lease Addendum', 'Download the Section 8 lease addendum template', 'tool', 15, 2),
(10, 'Action: Contact Local Housing Authority', 'Schedule a meeting with your PHA representative', 'action', 60, 3),
(10, 'Action: Review Payment Standards', 'Understand local payment standards and voucher amounts', 'action', 45, 4);

-- Week 11-12: Scaling & Final Steps
INSERT INTO "WeeklyTask" (week, title, description, category, "estimatedMinutes", "sortOrder") VALUES
(11, 'Watch: Portfolio Scaling', 'Complete the scaling and growth strategies module', 'video', 45, 1),
(11, 'Download: Portfolio Tracker', 'Download the multi-property portfolio tracking spreadsheet', 'tool', 20, 2),
(11, 'Action: Create 5-Year Plan', 'Draft your 5-year property acquisition plan', 'action', 90, 3),
(11, 'Action: Join Local Investor Network', 'Connect with local real estate investor groups', 'action', 45, 4),

(12, 'Watch: Advanced Strategies & Graduation', 'Complete final module and graduation requirements', 'video', 50, 1),
(12, 'Action: Complete Course Evaluation', 'Fill out the course feedback survey', 'action', 15, 2),
(12, 'Milestone: 90 Days Complete!', 'Celebrate your journey and claim your completion certificate', 'milestone', 30, 3),
(12, 'Action: Plan Your Next Property', 'Set goals for your second Section 8 property', 'action', 45, 4);

-- Insert default badges
INSERT INTO "Badge" (name, description, icon, color, requirement, "requirementType", "requirementValue") VALUES
('Week 1 Warrior', 'Completed your first week of the 90-day program', 'Zap', 'yellow', 'Complete all Week 1 tasks', 'weeks_completed', 1),
('First Steps', 'Completed your first task in the program', 'CheckCircle', 'green', 'Complete any 1 task', 'tasks_count', 1),
('Market Master', 'Finished Weeks 1-3 market analysis phase', 'MapPin', 'blue', 'Complete all Week 1-3 tasks', 'weeks_completed', 3),
('Property Hunter', 'Completed the property acquisition phase (Weeks 5-6)', 'Home', 'indigo', 'Complete all Week 5-6 tasks', 'weeks_completed', 2),
('Inspection Ready', 'Completed inspection preparation phase (Weeks 7-8)', 'CheckSquare', 'emerald', 'Complete all Week 7-8 tasks', 'weeks_completed', 2),
('Halfway Hero', 'Completed 6 weeks of the 90-day program', 'Trophy', 'purple', 'Complete all tasks through Week 6', 'weeks_completed', 6),
('Tenant Pro', 'Completed tenant relations training (Week 9-10)', 'Users', 'cyan', 'Complete all Week 9-10 tasks', 'weeks_completed', 2),
('Section 8 Graduate', 'Completed the full 90-day program', 'Award', 'gold', 'Complete all 12 weeks of tasks', 'weeks_completed', 12),
('Consistent Learner', 'Logged in 7 days in a row', 'Flame', 'orange', 'Maintain 7-day login streak', 'streak', 7),
('Tool Master', 'Downloaded all 12 course tools', 'Package', 'slate', 'Download all tools from the toolkit', 'tasks_count', 12);

-- Enable RLS policies
ALTER TABLE "Student90DayProgress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudentTaskCompletion" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudentBadge" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudentReminder" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudentActivity" ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own progress" ON "Student90DayProgress"
  FOR SELECT USING ("userId" = auth.uid()::text);

CREATE POLICY "Users can update own progress" ON "Student90DayProgress"
  FOR UPDATE USING ("userId" = auth.uid()::text);

CREATE POLICY "Users can insert own progress" ON "Student90DayProgress"
  FOR INSERT WITH CHECK ("userId" = auth.uid()::text);

CREATE POLICY "Users can view own completions" ON "StudentTaskCompletion"
  FOR SELECT USING ("userId" = auth.uid()::text);

CREATE POLICY "Users can update own completions" ON "StudentTaskCompletion"
  FOR ALL USING ("userId" = auth.uid()::text);

CREATE POLICY "Users can view own badges" ON "StudentBadge"
  FOR SELECT USING ("userId" = auth.uid()::text);

CREATE POLICY "Users can view own reminders" ON "StudentReminder"
  FOR SELECT USING ("userId" = auth.uid()::text);

CREATE POLICY "Users can update own reminders" ON "StudentReminder"
  FOR ALL USING ("userId" = auth.uid()::text);

CREATE POLICY "Users can view own activity" ON "StudentActivity"
  FOR SELECT USING ("userId" = auth.uid()::text);

-- Allow admins to view all data
CREATE POLICY "Admins can view all progress" ON "Student90DayProgress"
  FOR SELECT USING (auth.uid()::text IN (SELECT id FROM "User" WHERE role = 'ADMIN'));

CREATE POLICY "Admins can view all completions" ON "StudentTaskCompletion"
  FOR SELECT USING (auth.uid()::text IN (SELECT id FROM "User" WHERE role = 'ADMIN'));

COMMENT ON TABLE "Student90DayProgress" IS 'Tracks student progress through the 90-day property acquisition program';
COMMENT ON TABLE "WeeklyTask" IS 'Defines the tasks for each week of the 90-day program';
COMMENT ON TABLE "StudentTaskCompletion" IS 'Tracks which tasks each student has completed';
COMMENT ON TABLE "Badge" IS 'Available badges/achievements for the 90-day program';
COMMENT ON TABLE "StudentBadge" IS 'Tracks which badges each student has earned';
