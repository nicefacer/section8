-- ============================================================
-- V2 Sprint 2 Migration: Free signup, tier-aware sequences, OfflineTask
-- Date: 2026-06-15
-- Roadmap: Phases 0.2 (Free tier), 1 (offline tasks), 2 (recurring revenue)
-- ============================================================
--
-- Adds:
--   • EmailLead.targetPlan         — which paid plan we are nurturing them toward
--   • EmailLead.userId             — link to the User row created on confirm
--   • OfflineTaskStatus enum
--   • OfflineTaskPhase enum
--   • OfflineTask table            — admin checklist of offline work
--   • Seeds the EmailSequence catalog with new tier-aware sequences:
--       - seq_free_to_paid          (free → paid nurture, no discounts)
--       - seq_standard_onboarding   (Standard new student)
--       - seq_pro_onboarding        (Pro/Elite new student)
--       - seq_pro_monthly_update    (cron-scheduled monthly market update)
--       - seq_renewal_reminder      (Elite annual: 30/14/3 days out)
--       - seq_dunning               (failed-payment recovery)
--   • Seeds OfflineTask with ~25 roadmap items
--
-- Idempotent: safe to re-run.
-- ============================================================

-- ============================================================
-- 1) EmailLead extensions
-- ============================================================

ALTER TABLE "EmailLead"
  ADD COLUMN IF NOT EXISTS "targetPlan"   "PlanSlug",
  ADD COLUMN IF NOT EXISTS "userId"       TEXT REFERENCES "User"("id") ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS "EmailLead_targetPlan_idx" ON "EmailLead"("targetPlan");
CREATE INDEX IF NOT EXISTS "EmailLead_userId_idx"     ON "EmailLead"("userId");

-- ============================================================
-- 2) Offline task tracker (Epic C)
-- ============================================================

DO $$ BEGIN
  CREATE TYPE "OfflineTaskStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'BLOCKED', 'DONE', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "OfflineTaskPhase" AS ENUM (
    'PHASE_0_FOUNDATION',
    'PHASE_1_FOUNDER_INDEPENDENCE',
    'PHASE_2_RECURRING_REVENUE',
    'PHASE_3_INTEGRATIONS',
    'PHASE_4_TAM_EXPANSION',
    'PHASE_5_EXIT_DOCS',
    'PHASE_6_OUTREACH',
    'CROSS_CUTTING'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS "OfflineTask" (
  "id"          TEXT PRIMARY KEY,
  "phase"       "OfflineTaskPhase"  NOT NULL,
  "title"       TEXT                NOT NULL,
  "description" TEXT,
  "status"      "OfflineTaskStatus" NOT NULL DEFAULT 'NOT_STARTED',
  "owner"       TEXT,
  "dueDate"     DATE,
  "notes"       TEXT,
  "orderIndex"  INTEGER             NOT NULL DEFAULT 0,
  "createdAt"   TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
  "updatedAt"   TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_offline_task_phase"  ON "OfflineTask" ("phase");
CREATE INDEX IF NOT EXISTS "idx_offline_task_status" ON "OfflineTask" ("status");
CREATE INDEX IF NOT EXISTS "idx_offline_task_order"  ON "OfflineTask" ("orderIndex");

ALTER TABLE "OfflineTask" ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "service_role_offline_task" ON "OfflineTask" FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER "trg_offline_task_updated_at"
    BEFORE UPDATE ON "OfflineTask"
    FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 3) EmailSequence catalog seed (tier-aware)
-- The actual subject + html bodies live in lib/email-sequences.ts
-- (SEQUENCE_EMAILS map). These rows just reference them by key.
-- ============================================================

INSERT INTO "EmailSequence" ("id", "name", "description", "trigger", "isActive")
VALUES
  ('seq_nurture_main',         'Free Lead → Sales Nurture (legacy)',  'Original 7-email checklist nurture',                'lead_confirmed', TRUE),
  ('seq_free_to_paid',         'Free Plan → Upgrade Nudges',          'Sent to confirmed FREE-plan users to drive upgrade. No discounts — value-only.', 'free_signup_confirmed', TRUE),
  ('seq_standard_onboarding',  'Standard Plan Onboarding',            '30/60/90-day check-ins for one-time Standard buyers, plus Pro upgrade pitch at day 60.', 'standard_purchase', TRUE),
  ('seq_pro_onboarding',       'Pro / Elite Onboarding',              'Welcome + day-3 deal review walkthrough + day-7 community + day-14 first-deal coaching.', 'pro_purchase', TRUE),
  ('seq_pro_monthly_update',   'Pro: Monthly Market Update',          'Recurring monthly newsletter with HUD policy + voucher waitlist deltas.', 'monthly_cron', TRUE),
  ('seq_renewal_reminder',     'Elite Annual Renewal Reminder',       'Sent 30/14/3 days before Elite anniversary.',        'elite_anniversary', TRUE),
  ('seq_dunning',              'Failed Payment Dunning',              '3 attempts over 7 days when subscription PAYMENT_FAILED.',  'subscription_payment_failed', TRUE)
ON CONFLICT ("id") DO UPDATE
  SET "name"        = EXCLUDED."name",
      "description" = EXCLUDED."description",
      "trigger"     = EXCLUDED."trigger",
      "isActive"    = EXCLUDED."isActive",
      "updatedAt"   = NOW();

-- SequenceEmail rows — map sequence positions to template keys in lib/email-sequences.ts
-- delayHours is relative to the previous email (or to the trigger event for position=1).

-- seq_free_to_paid: 5 emails over 14 days, value-only, no discounts
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "isActive")
VALUES
  ('free_d0_welcome',   'seq_free_to_paid', 1, 0,    'Welcome to Section 8 Landlord Mastery — Module 1 access inside', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('free_d2_what_next', 'seq_free_to_paid', 2, 48,   'What "Module 2" unlocks (and why your free preview stops at Module 1)', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('free_d5_case',      'seq_free_to_paid', 3, 72,   'How a Standard-plan student found a $650/mo cash-flow deal in 30 days', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('free_d9_compare',   'seq_free_to_paid', 4, 96,   'Standard vs Pro vs Elite — which one matches your portfolio goals?', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('free_d14_decide',   'seq_free_to_paid', 5, 120,  'Last call: choose your plan and start your first deal review', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE)
ON CONFLICT ("id") DO UPDATE SET "position" = EXCLUDED."position", "delayHours" = EXCLUDED."delayHours", "subject" = EXCLUDED."subject", "updatedAt" = NOW();

-- seq_standard_onboarding: welcome + 30/60/90 + Pro upgrade pitch
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "isActive")
VALUES
  ('std_d0_welcome',     'seq_standard_onboarding', 1, 0,    'You''re in — your Standard plan login + 90-day game plan', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('std_d7_first_step',  'seq_standard_onboarding', 2, 168,  'Week 1 check-in: complete Module 2 + run your first deal in the calculator', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('std_d30_progress',   'seq_standard_onboarding', 3, 552,  '30-day check-in: are you on track for your first deal?', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('std_d60_pro_pitch',  'seq_standard_onboarding', 4, 720,  'Why Standard students upgrade to Pro by month 2', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('std_d90_review',     'seq_standard_onboarding', 5, 720,  '90 days in — how the Pro deal review queue would have changed your last deal', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE)
ON CONFLICT ("id") DO UPDATE SET "position" = EXCLUDED."position", "delayHours" = EXCLUDED."delayHours", "subject" = EXCLUDED."subject", "updatedAt" = NOW();

-- seq_pro_onboarding: welcome + deal review walkthrough + community + first-deal coaching
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "isActive")
VALUES
  ('pro_d0_welcome',     'seq_pro_onboarding', 1, 0,    'Welcome to Pro — here''s what to do in your first 24 hours', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('pro_d3_review_demo', 'seq_pro_onboarding', 2, 72,   'How to submit your first deal review (and what associates look for)', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('pro_d7_community',   'seq_pro_onboarding', 3, 96,   'Inside the Pro community: the 5 conversations happening this week', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('pro_d14_extension',  'seq_pro_onboarding', 4, 168,  'Activate your browser extension (Hemlane + Zillow + Redfin)', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('pro_d30_first_deal', 'seq_pro_onboarding', 5, 384,  '30-day check-in: have you submitted your first 3 deals?', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE)
ON CONFLICT ("id") DO UPDATE SET "position" = EXCLUDED."position", "delayHours" = EXCLUDED."delayHours", "subject" = EXCLUDED."subject", "updatedAt" = NOW();

-- seq_renewal_reminder: 30/14/3 days before anniversary (Elite annual)
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "isActive")
VALUES
  ('elite_renew_d_minus_30', 'seq_renewal_reminder', 1, 0,   'Your Elite Annual renews in 30 days — here''s what changed this year', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('elite_renew_d_minus_14', 'seq_renewal_reminder', 2, 384, 'Elite renewal in 14 days — locked-in price reminder', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('elite_renew_d_minus_3',  'seq_renewal_reminder', 3, 264, 'Elite renews in 3 days — anything you want to flag with us first?', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE)
ON CONFLICT ("id") DO UPDATE SET "position" = EXCLUDED."position", "delayHours" = EXCLUDED."delayHours", "subject" = EXCLUDED."subject", "updatedAt" = NOW();

-- seq_dunning: 3 retries over 7 days
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "isActive")
VALUES
  ('dun_d1_retry', 'seq_dunning', 1, 0,    'Heads up — your last payment didn''t go through', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('dun_d3_retry', 'seq_dunning', 2, 48,   'Update your card to keep your Pro features active', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE),
  ('dun_d7_final', 'seq_dunning', 3, 96,   'Final notice: your Pro access pauses today unless you update your card', '__SEE_LIB_EMAIL_SEQUENCES_TS__', TRUE)
ON CONFLICT ("id") DO UPDATE SET "position" = EXCLUDED."position", "delayHours" = EXCLUDED."delayHours", "subject" = EXCLUDED."subject", "updatedAt" = NOW();

-- ============================================================
-- 4) Seed OfflineTask with V2 roadmap items
-- Idempotent via ON CONFLICT (id).
-- ============================================================

INSERT INTO "OfflineTask" ("id", "phase", "title", "description", "status", "owner", "orderIndex")
VALUES
  -- Phase 0: Foundation
  ('off_create_whop_standard',     'PHASE_0_FOUNDATION', 'Create Whop product: Standard one-time $1,997',          'Set up the Whop checkout link for the one-time $1,997 Standard plan. Copy product ID to WHOP_PRODUCT_ID_STANDARD.', 'NOT_STARTED', 'You', 10),
  ('off_create_whop_standard_3x',  'PHASE_0_FOUNDATION', 'Create Whop product: Standard 3 × $697',                  'Set up the 3-installment Whop link. Copy product ID to WHOP_PRODUCT_ID_STANDARD_3X.', 'NOT_STARTED', 'You', 20),
  ('off_create_whop_pro',          'PHASE_0_FOUNDATION', 'Create Whop product: Pro $97/month recurring',           'Set up the recurring monthly Whop subscription. Copy product ID to WHOP_PRODUCT_ID_PRO.', 'NOT_STARTED', 'You', 30),
  ('off_create_whop_elite',        'PHASE_0_FOUNDATION', 'Create Whop product: Elite $997/year recurring',         'Set up the annual Whop subscription. Copy product ID to WHOP_PRODUCT_ID_ELITE.', 'NOT_STARTED', 'You', 40),
  ('off_run_v2_migrations',        'PHASE_0_FOUNDATION', 'Run V2 SQL migrations in Supabase',                       'Execute 20260615_v2_plans_and_subscriptions.sql and 20260615_v2_sprint2_free_dashboards_offline.sql in the Supabase SQL editor.', 'NOT_STARTED', 'You', 50),
  ('off_set_env_whop_ids',         'PHASE_0_FOUNDATION', 'Set Whop product ID env vars in production',             'WHOP_PRODUCT_ID_STANDARD/STANDARD_3X/PRO/ELITE plus NEXT_PUBLIC_WHOP_CHECKOUT_URL_* values.', 'NOT_STARTED', 'You', 60),

  -- Phase 1: Founder independence
  ('off_hire_deal_review_assoc',   'PHASE_1_FOUNDER_INDEPENDENCE', 'Hire Deal Review Associate',                    'Post JD on Upwork/LinkedIn, screen candidates, hire, train against the rubric. Target: $2-3k/month.', 'NOT_STARTED', 'You', 10),
  ('off_record_50_qa_videos',      'PHASE_1_FOUNDER_INDEPENDENCE', 'Pre-record top 50 student Q&As',                'Film evergreen answers to repeat questions. Aim for 10 hours of footage. Target completion: month 3.', 'NOT_STARTED', 'You', 20),
  ('off_setup_evergreen_webinar',  'PHASE_1_FOUNDER_INDEPENDENCE', 'Set up StealthSeminar / EverWebinar for "live" airings', 'Schedule the recorded Q&As to air on a recurring weekly cadence so they appear live to students.', 'NOT_STARTED', 'You', 30),

  -- Phase 2: Recurring revenue (this one is mostly code — these are the ops items)
  ('off_announce_pro_launch',      'PHASE_2_RECURRING_REVENUE', 'Email announcement: Pro & Elite plans now live',   'Send launch email to existing newsletter list when Sprint 1+2 ship. Do NOT email existing $997 students (per your decision).', 'NOT_STARTED', 'You', 10),
  ('off_create_pro_community',     'PHASE_2_RECURRING_REVENUE', 'Create Circle (or Slack) community for Pro/Elite', 'Set up the private community space and add the URL to PRO_COMMUNITY_URL env var.', 'NOT_STARTED', 'You', 20),
  ('off_record_first_market_update', 'PHASE_2_RECURRING_REVENUE', 'Record first monthly market update video',         '5-10 min video covering recent HUD policy changes + 3 markets to watch this month. This gets emailed to Pro/Elite via seq_pro_monthly_update.', 'NOT_STARTED', 'You', 30),

  -- Phase 3: Integrations & data
  ('off_source_pha_waitlist_data', 'PHASE_3_INTEGRATIONS', 'Source PHA voucher waitlist data',                       'Compile waitlist length data for top 50 markets. This powers the Deal Review auto-scoring (Epic D) and the browser extension (Epic E).', 'NOT_STARTED', 'You', 10),
  ('off_apply_hemlane_partner',    'PHASE_3_INTEGRATIONS', 'Apply to Hemlane developer/partner program',             'Submit application. Mention your Section 8 specialty. Required before Epic E browser extension launch.', 'NOT_STARTED', 'You', 20),
  ('off_demo_to_hemlane',          'PHASE_3_INTEGRATIONS', 'Demo extension MVP to Hemlane partnership team',         'After Epic E ships. Goal: signed MOU.', 'NOT_STARTED', 'You', 30),

  -- Phase 4: TAM expansion
  ('off_record_lihtc_module',      'PHASE_4_TAM_EXPANSION', 'Record LIHTC content (1 module + 3 case studies)',     'Source content, record videos, write case studies. I''ll wire the LMS module containers.', 'NOT_STARTED', 'You', 10),
  ('off_record_workforce_module',  'PHASE_4_TAM_EXPANSION', 'Record Workforce Housing content (1 module)',          'Same as LIHTC. Module + market data spreadsheet.', 'NOT_STARTED', 'You', 20),
  ('off_record_rent_control_mini', 'PHASE_4_TAM_EXPANSION', 'Record Rent Control Strategies mini-course',           '2 hours of video + templates. Sold as $197 one-time upsell at checkout.', 'NOT_STARTED', 'You', 30),

  -- Phase 5: Exit-ready docs
  ('off_open_business_bank',       'PHASE_5_EXIT_DOCS', 'Open business bank account separate from personal',         'Required for clean financials at exit. Do this BEFORE launching Pro/Elite if possible.', 'NOT_STARTED', 'You', 10),
  ('off_route_stripe_to_llc',      'PHASE_5_EXIT_DOCS', 'Route Stripe / Whop payouts to LLC EIN (not personal SSN)', 'Update payout settings. Required for clean financials at exit.', 'NOT_STARTED', 'You', 20),
  ('off_hire_bookkeeper',          'PHASE_5_EXIT_DOCS', 'Hire bookkeeper for monthly P&L',                            '~$200/mo for monthly P&L statements. Buyers diligence this.', 'NOT_STARTED', 'You', 30),
  ('off_hire_cpa',                 'PHASE_5_EXIT_DOCS', 'Hire CPA for tax filings',                                  '$500-1,000 for first business return.', 'NOT_STARTED', 'You', 40),
  ('off_attorney_ip_agreement',    'PHASE_5_EXIT_DOCS', 'Engage attorney to draft Student IP Agreement',             '$500-1,500 one-time. Allows you to use student testimonials/results in marketing without legal risk.', 'NOT_STARTED', 'You', 50),
  ('off_move_community_circle',    'PHASE_5_EXIT_DOCS', 'Move community from Telegram to Circle',                    'Telegram is fine for v1 but Circle/Slack is more sellable. Do this before exit conversations.', 'NOT_STARTED', 'You', 60),

  -- Phase 6: Outreach
  ('off_record_heygen_video',      'PHASE_6_OUTREACH', 'Record actual HeyGen sales video and upload to Vimeo',      'Replace the placeholder embed on the sales page (per fixs.md GAP 5).', 'NOT_STARTED', 'You', 10),
  ('off_outreach_appfolio',        'PHASE_6_OUTREACH', 'Begin partnership outreach: AppFolio + Buildium + Yardi',  'Month 9-12 of roadmap. Pitch the compliance layer / extension.', 'NOT_STARTED', 'You', 20),
  ('off_pitch_deck',               'PHASE_6_OUTREACH', 'Build exit pitch deck + data room',                          'Required by Month 12 of roadmap. I can scaffold the data room template when you''re ready.', 'NOT_STARTED', 'You', 30)
ON CONFLICT ("id") DO NOTHING;

-- ============================================================
-- Done.
-- ============================================================
