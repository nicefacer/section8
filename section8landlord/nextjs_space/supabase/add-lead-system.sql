-- =============================================
-- Lead Capture & Email Sequence System
-- =============================================

-- Email Leads Table (stores captured leads)
CREATE TABLE IF NOT EXISTS "EmailLead" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL UNIQUE,
    "name" TEXT,
    "source" TEXT DEFAULT 'landing_page',
    "leadMagnet" TEXT DEFAULT 'inspection_checklist',
    "status" TEXT DEFAULT 'pending_confirmation',
    "isConfirmed" BOOLEAN DEFAULT FALSE,
    "confirmationToken" TEXT UNIQUE,
    "confirmedAt" TIMESTAMP(3),
    "unsubscribed" BOOLEAN DEFAULT FALSE,
    "unsubscribedAt" TIMESTAMP(3),
    "convertedToCustomer" BOOLEAN DEFAULT FALSE,
    "convertedAt" TIMESTAMP(3),
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmContent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Email Sequences Table (defines email sequence templates)
CREATE TABLE IF NOT EXISTS "EmailSequence" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "trigger" TEXT NOT NULL DEFAULT 'lead_confirmed',
    "isActive" BOOLEAN DEFAULT TRUE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Sequence Emails Table (individual emails in a sequence)
CREATE TABLE IF NOT EXISTS "SequenceEmail" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sequenceId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "delayHours" INTEGER NOT NULL DEFAULT 0,
    "subject" TEXT NOT NULL,
    "htmlContent" TEXT NOT NULL,
    "textContent" TEXT,
    "isActive" BOOLEAN DEFAULT TRUE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SequenceEmail_sequenceId_fkey" FOREIGN KEY ("sequenceId")
        REFERENCES "EmailSequence"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Lead Sequence Progress (tracks where each lead is in sequences)
CREATE TABLE IF NOT EXISTS "LeadSequenceProgress" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL,
    "sequenceId" TEXT NOT NULL,
    "currentPosition" INTEGER DEFAULT 0,
    "status" TEXT DEFAULT 'active',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "pausedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LeadSequenceProgress_leadId_fkey" FOREIGN KEY ("leadId")
        REFERENCES "EmailLead"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "LeadSequenceProgress_sequenceId_fkey" FOREIGN KEY ("sequenceId")
        REFERENCES "EmailSequence"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    UNIQUE("leadId", "sequenceId")
);

-- Sent Emails Log (tracks all sent emails)
CREATE TABLE IF NOT EXISTS "SentEmailLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leadId" TEXT NOT NULL,
    "sequenceEmailId" TEXT,
    "emailType" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "status" TEXT DEFAULT 'sent',
    "messageId" TEXT,
    "openedAt" TIMESTAMP(3),
    "clickedAt" TIMESTAMP(3),
    "bouncedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SentEmailLog_leadId_fkey" FOREIGN KEY ("leadId")
        REFERENCES "EmailLead"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "SentEmailLog_sequenceEmailId_fkey" FOREIGN KEY ("sequenceEmailId")
        REFERENCES "SequenceEmail"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS "EmailLead_email_idx" ON "EmailLead"("email");
CREATE INDEX IF NOT EXISTS "EmailLead_status_idx" ON "EmailLead"("status");
CREATE INDEX IF NOT EXISTS "EmailLead_isConfirmed_idx" ON "EmailLead"("isConfirmed");
CREATE INDEX IF NOT EXISTS "EmailLead_confirmationToken_idx" ON "EmailLead"("confirmationToken");
CREATE INDEX IF NOT EXISTS "SequenceEmail_sequenceId_idx" ON "SequenceEmail"("sequenceId");
CREATE INDEX IF NOT EXISTS "LeadSequenceProgress_leadId_idx" ON "LeadSequenceProgress"("leadId");
CREATE INDEX IF NOT EXISTS "LeadSequenceProgress_status_idx" ON "LeadSequenceProgress"("status");
CREATE INDEX IF NOT EXISTS "SentEmailLog_leadId_idx" ON "SentEmailLog"("leadId");

-- Enable Row Level Security
ALTER TABLE "EmailLead" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EmailSequence" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SequenceEmail" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LeadSequenceProgress" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SentEmailLog" ENABLE ROW LEVEL SECURITY;

-- RLS Policies (admin only for lead data)
CREATE POLICY "Service role full access to EmailLead" ON "EmailLead"
    FOR ALL USING (true);

CREATE POLICY "Service role full access to EmailSequence" ON "EmailSequence"
    FOR ALL USING (true);

CREATE POLICY "Service role full access to SequenceEmail" ON "SequenceEmail"
    FOR ALL USING (true);

CREATE POLICY "Service role full access to LeadSequenceProgress" ON "LeadSequenceProgress"
    FOR ALL USING (true);

CREATE POLICY "Service role full access to SentEmailLog" ON "SentEmailLog"
    FOR ALL USING (true);

-- =============================================
-- Seed Default Email Sequence
-- =============================================

-- Insert main nurture sequence
INSERT INTO "EmailSequence" ("id", "name", "description", "trigger", "isActive")
VALUES (
    'seq_nurture_main',
    'Lead Magnet Nurture Sequence',
    '7-day email sequence for leads who download the free checklist',
    'lead_confirmed',
    true
) ON CONFLICT DO NOTHING;

-- Email 1: Immediate - Confirmation + Download Link
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "textContent", "isActive")
VALUES (
    'email_1_download',
    'seq_nurture_main',
    1,
    0,
    '✅ Confirmed! Here''s Your Free HQS Inspection Checklist',
    '',
    '',
    true
) ON CONFLICT DO NOTHING;

-- Email 2: Day 1 - Value Email
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "textContent", "isActive")
VALUES (
    'email_2_value',
    'seq_nurture_main',
    2,
    24,
    'The #1 reason investors FAIL Section 8 inspections (avoid this)',
    '',
    '',
    true
) ON CONFLICT DO NOTHING;

-- Email 3: Day 2 - Case Study
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "textContent", "isActive")
VALUES (
    'email_3_case_study',
    'seq_nurture_main',
    3,
    48,
    'How Marcus turned $40K into $6,200/month in Section 8 cash flow',
    '',
    '',
    true
) ON CONFLICT DO NOTHING;

-- Email 4: Day 3 - Problem Agitation
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "textContent", "isActive")
VALUES (
    'email_4_problem',
    'seq_nurture_main',
    4,
    72,
    'Why most real estate investors are leaving $50K+ on the table',
    '',
    '',
    true
) ON CONFLICT DO NOTHING;

-- Email 5: Day 4 - Social Proof
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "textContent", "isActive")
VALUES (
    'email_5_proof',
    'seq_nurture_main',
    5,
    96,
    '800+ investors can''t be wrong (student results inside)',
    '',
    '',
    true
) ON CONFLICT DO NOTHING;

-- Email 6: Day 5 - Soft Pitch
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "textContent", "isActive")
VALUES (
    'email_6_soft_pitch',
    'seq_nurture_main',
    6,
    120,
    'Ready to get serious about Section 8? (special offer inside)',
    '',
    '',
    true
) ON CONFLICT DO NOTHING;

-- Email 7: Day 7 - Urgency/Deadline
INSERT INTO "SequenceEmail" ("id", "sequenceId", "position", "delayHours", "subject", "htmlContent", "textContent", "isActive")
VALUES (
    'email_7_urgency',
    'seq_nurture_main',
    7,
    168,
    '⏰ Last chance: Price increases at midnight',
    '',
    '',
    true
) ON CONFLICT DO NOTHING;
