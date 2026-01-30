-- =============================================
-- Page Analytics System Migration
-- =============================================
-- Tracks visitor behavior on landing and sales pages
-- for funnel optimization and performance analysis

-- =============================================
-- Table: PageVisit
-- Records individual page visits with session data
-- =============================================
CREATE TABLE IF NOT EXISTS "PageVisit" (
    "id" TEXT PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "visitorId" TEXT NOT NULL,  -- Persistent visitor identifier from cookie
    "page" TEXT NOT NULL,       -- e.g., '/funnel/landing', '/funnel/sales'
    "pageType" TEXT NOT NULL,   -- 'landing', 'sales', 'thankyou'
    
    -- Visit timing
    "visitStartedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "visitEndedAt" TIMESTAMP WITH TIME ZONE,
    "timeOnPageSeconds" INTEGER,
    
    -- Engagement metrics
    "maxScrollPercent" INTEGER DEFAULT 0,
    "scrollMilestones" JSONB DEFAULT '[]',  -- [25, 50, 75, 100] reached
    "clickCount" INTEGER DEFAULT 0,
    
    -- Modal interactions
    "scrollPopupShown" BOOLEAN DEFAULT FALSE,
    "scrollPopupClosedAt" TIMESTAMP WITH TIME ZONE,
    "scrollPopupConverted" BOOLEAN DEFAULT FALSE,
    "exitPopupShown" BOOLEAN DEFAULT FALSE,
    "exitPopupClosedAt" TIMESTAMP WITH TIME ZONE,
    "exitPopupConverted" BOOLEAN DEFAULT FALSE,
    
    -- Visitor context
    "referrer" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmContent" TEXT,
    "utmTerm" TEXT,
    
    -- Device info
    "deviceType" TEXT,          -- 'desktop', 'mobile', 'tablet'
    "browser" TEXT,
    "os" TEXT,
    "screenWidth" INTEGER,
    "screenHeight" INTEGER,
    
    -- Location (approximate)
    "country" TEXT,
    "region" TEXT,
    "city" TEXT,
    
    -- Session context
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "isNewVisitor" BOOLEAN DEFAULT TRUE,
    "isBounce" BOOLEAN DEFAULT TRUE,  -- Updated when user engages
    
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Table: PageEvent
-- Tracks specific events during a visit
-- =============================================
CREATE TABLE IF NOT EXISTS "PageEvent" (
    "id" TEXT PRIMARY KEY,
    "visitId" TEXT NOT NULL REFERENCES "PageVisit"("id") ON DELETE CASCADE,
    "sessionId" TEXT NOT NULL,
    
    "eventType" TEXT NOT NULL,  -- 'scroll', 'click', 'popup_shown', 'popup_closed', 'form_submit', 'video_play', etc.
    "eventData" JSONB,          -- Additional event-specific data
    "timestamp" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- For scroll events
    "scrollPercent" INTEGER,
    
    -- For click events
    "elementId" TEXT,
    "elementClass" TEXT,
    "elementText" TEXT,
    
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Table: DailyPageStats
-- Aggregated daily statistics for quick dashboard queries
-- =============================================
CREATE TABLE IF NOT EXISTS "DailyPageStats" (
    "id" TEXT PRIMARY KEY,
    "date" DATE NOT NULL,
    "page" TEXT NOT NULL,
    "pageType" TEXT NOT NULL,
    
    -- Visitor metrics
    "totalVisits" INTEGER DEFAULT 0,
    "uniqueVisitors" INTEGER DEFAULT 0,
    "newVisitors" INTEGER DEFAULT 0,
    "returningVisitors" INTEGER DEFAULT 0,
    
    -- Engagement metrics
    "totalTimeOnPage" INTEGER DEFAULT 0,      -- Total seconds across all visits
    "avgTimeOnPage" DECIMAL(10,2) DEFAULT 0,  -- Average seconds
    "bounceCount" INTEGER DEFAULT 0,
    "bounceRate" DECIMAL(5,2) DEFAULT 0,
    
    -- Scroll metrics
    "avgMaxScroll" DECIMAL(5,2) DEFAULT 0,
    "reached25Percent" INTEGER DEFAULT 0,
    "reached50Percent" INTEGER DEFAULT 0,
    "reached75Percent" INTEGER DEFAULT 0,
    "reached100Percent" INTEGER DEFAULT 0,
    
    -- Popup metrics
    "scrollPopupShown" INTEGER DEFAULT 0,
    "scrollPopupClosed" INTEGER DEFAULT 0,
    "scrollPopupConversions" INTEGER DEFAULT 0,
    "scrollPopupConversionRate" DECIMAL(5,2) DEFAULT 0,
    
    "exitPopupShown" INTEGER DEFAULT 0,
    "exitPopupClosed" INTEGER DEFAULT 0,
    "exitPopupConversions" INTEGER DEFAULT 0,
    "exitPopupConversionRate" DECIMAL(5,2) DEFAULT 0,
    
    -- Traffic sources
    "directTraffic" INTEGER DEFAULT 0,
    "organicTraffic" INTEGER DEFAULT 0,
    "paidTraffic" INTEGER DEFAULT 0,
    "socialTraffic" INTEGER DEFAULT 0,
    "referralTraffic" INTEGER DEFAULT 0,
    "emailTraffic" INTEGER DEFAULT 0,
    
    -- Device breakdown
    "desktopVisits" INTEGER DEFAULT 0,
    "mobileVisits" INTEGER DEFAULT 0,
    "tabletVisits" INTEGER DEFAULT 0,
    
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE("date", "page")
);

-- =============================================
-- Table: FunnelConversion
-- Tracks conversion through the funnel stages
-- =============================================
CREATE TABLE IF NOT EXISTS "FunnelConversion" (
    "id" TEXT PRIMARY KEY,
    "visitorId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    
    -- Funnel stages with timestamps
    "landingPageVisit" TIMESTAMP WITH TIME ZONE,
    "scrollPopupSeen" TIMESTAMP WITH TIME ZONE,
    "scrollPopupClosed" TIMESTAMP WITH TIME ZONE,
    "exitPopupSeen" TIMESTAMP WITH TIME ZONE,
    "exitPopupClosed" TIMESTAMP WITH TIME ZONE,
    "leadCaptured" TIMESTAMP WITH TIME ZONE,
    "emailConfirmed" TIMESTAMP WITH TIME ZONE,
    "salesPageVisit" TIMESTAMP WITH TIME ZONE,
    "checkoutStarted" TIMESTAMP WITH TIME ZONE,
    "purchaseCompleted" TIMESTAMP WITH TIME ZONE,
    
    -- Attribution
    "leadSource" TEXT,          -- 'scroll_popup', 'exit_popup', 'inline_form'
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    
    -- Lead info (if captured)
    "leadId" TEXT,
    "leadEmail" TEXT,
    
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Indexes for Performance
-- =============================================

-- PageVisit indexes
CREATE INDEX IF NOT EXISTS "idx_pagevisit_session" ON "PageVisit"("sessionId");
CREATE INDEX IF NOT EXISTS "idx_pagevisit_visitor" ON "PageVisit"("visitorId");
CREATE INDEX IF NOT EXISTS "idx_pagevisit_page" ON "PageVisit"("page");
CREATE INDEX IF NOT EXISTS "idx_pagevisit_pagetype" ON "PageVisit"("pageType");
CREATE INDEX IF NOT EXISTS "idx_pagevisit_started" ON "PageVisit"("visitStartedAt");
-- Note: For date-based queries, use range queries on visitStartedAt instead of DATE() function

-- PageEvent indexes
CREATE INDEX IF NOT EXISTS "idx_pageevent_visit" ON "PageEvent"("visitId");
CREATE INDEX IF NOT EXISTS "idx_pageevent_session" ON "PageEvent"("sessionId");
CREATE INDEX IF NOT EXISTS "idx_pageevent_type" ON "PageEvent"("eventType");
CREATE INDEX IF NOT EXISTS "idx_pageevent_timestamp" ON "PageEvent"("timestamp");

-- DailyPageStats indexes
CREATE INDEX IF NOT EXISTS "idx_dailypagestats_date" ON "DailyPageStats"("date");
CREATE INDEX IF NOT EXISTS "idx_dailypagestats_page" ON "DailyPageStats"("page");
CREATE INDEX IF NOT EXISTS "idx_dailypagestats_date_page" ON "DailyPageStats"("date", "page");

-- FunnelConversion indexes
CREATE INDEX IF NOT EXISTS "idx_funnelconversion_visitor" ON "FunnelConversion"("visitorId");
CREATE INDEX IF NOT EXISTS "idx_funnelconversion_lead" ON "FunnelConversion"("leadId");
CREATE INDEX IF NOT EXISTS "idx_funnelconversion_created" ON "FunnelConversion"("createdAt");

-- =============================================
-- Function: Update daily stats (called by cron or trigger)
-- =============================================
CREATE OR REPLACE FUNCTION update_daily_page_stats(target_date DATE, target_page TEXT)
RETURNS VOID 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    stats_id TEXT;
    page_type TEXT;
BEGIN
    -- Determine page type
    page_type := CASE 
        WHEN target_page LIKE '%/landing%' THEN 'landing'
        WHEN target_page LIKE '%/sales%' THEN 'sales'
        WHEN target_page LIKE '%/thankyou%' THEN 'thankyou'
        ELSE 'other'
    END;
    
    -- Generate or get stats ID
    SELECT "id" INTO stats_id FROM "DailyPageStats" WHERE "date" = target_date AND "page" = target_page;
    
    IF stats_id IS NULL THEN
        stats_id := gen_random_uuid()::TEXT;
        INSERT INTO "DailyPageStats" ("id", "date", "page", "pageType") VALUES (stats_id, target_date, target_page, page_type);
    END IF;
    
    -- Update stats from PageVisit using range query for better performance
    UPDATE "DailyPageStats" SET
        "totalVisits" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page),
        "uniqueVisitors" = (SELECT COUNT(DISTINCT "visitorId") FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page),
        "newVisitors" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "isNewVisitor" = TRUE),
        "returningVisitors" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "isNewVisitor" = FALSE),
        "totalTimeOnPage" = COALESCE((SELECT SUM("timeOnPageSeconds") FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page), 0),
        "avgTimeOnPage" = COALESCE((SELECT AVG("timeOnPageSeconds") FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "timeOnPageSeconds" > 0), 0),
        "bounceCount" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "isBounce" = TRUE),
        "avgMaxScroll" = COALESCE((SELECT AVG("maxScrollPercent") FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page), 0),
        "scrollPopupShown" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "scrollPopupShown" = TRUE),
        "scrollPopupConversions" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "scrollPopupConverted" = TRUE),
        "exitPopupShown" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "exitPopupShown" = TRUE),
        "exitPopupConversions" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "exitPopupConverted" = TRUE),
        "desktopVisits" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "deviceType" = 'desktop'),
        "mobileVisits" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "deviceType" = 'mobile'),
        "tabletVisits" = (SELECT COUNT(*) FROM "PageVisit" WHERE "visitStartedAt" >= target_date AND "visitStartedAt" < target_date + 1 AND "page" = target_page AND "deviceType" = 'tablet'),
        "updatedAt" = NOW()
    WHERE "id" = stats_id;
    
    -- Calculate rates
    UPDATE "DailyPageStats" SET
        "bounceRate" = CASE WHEN "totalVisits" > 0 THEN ("bounceCount"::DECIMAL / "totalVisits" * 100) ELSE 0 END,
        "scrollPopupConversionRate" = CASE WHEN "scrollPopupShown" > 0 THEN ("scrollPopupConversions"::DECIMAL / "scrollPopupShown" * 100) ELSE 0 END,
        "exitPopupConversionRate" = CASE WHEN "exitPopupShown" > 0 THEN ("exitPopupConversions"::DECIMAL / "exitPopupShown" * 100) ELSE 0 END
    WHERE "id" = stats_id;
END;
$$;

-- =============================================
-- Helpful Views
-- =============================================

-- Real-time funnel overview (using SECURITY INVOKER to use caller's permissions)
CREATE OR REPLACE VIEW "FunnelOverview" 
WITH (security_invoker = true)
AS
SELECT 
    DATE("createdAt") as date,
    COUNT(*) as total_visitors,
    COUNT(CASE WHEN "landingPageVisit" IS NOT NULL THEN 1 END) as landing_visits,
    COUNT(CASE WHEN "scrollPopupSeen" IS NOT NULL THEN 1 END) as scroll_popup_shown,
    COUNT(CASE WHEN "exitPopupSeen" IS NOT NULL THEN 1 END) as exit_popup_shown,
    COUNT(CASE WHEN "leadCaptured" IS NOT NULL THEN 1 END) as leads_captured,
    COUNT(CASE WHEN "emailConfirmed" IS NOT NULL THEN 1 END) as emails_confirmed,
    COUNT(CASE WHEN "salesPageVisit" IS NOT NULL THEN 1 END) as sales_page_visits,
    COUNT(CASE WHEN "purchaseCompleted" IS NOT NULL THEN 1 END) as purchases,
    ROUND(COUNT(CASE WHEN "leadCaptured" IS NOT NULL THEN 1 END)::DECIMAL / NULLIF(COUNT(*), 0) * 100, 2) as lead_conversion_rate,
    ROUND(COUNT(CASE WHEN "purchaseCompleted" IS NOT NULL THEN 1 END)::DECIMAL / NULLIF(COUNT(CASE WHEN "leadCaptured" IS NOT NULL THEN 1 END), 0) * 100, 2) as sales_conversion_rate
FROM "FunnelConversion"
GROUP BY DATE("createdAt")
ORDER BY date DESC;

-- =============================================
-- Comments for documentation
-- =============================================
COMMENT ON TABLE "PageVisit" IS 'Individual page visit records with engagement metrics';
COMMENT ON TABLE "PageEvent" IS 'Granular event tracking during page visits';
COMMENT ON TABLE "DailyPageStats" IS 'Pre-aggregated daily statistics for fast dashboard queries';
COMMENT ON TABLE "FunnelConversion" IS 'Tracks visitor journey through the marketing funnel';

-- =============================================
-- Row Level Security (RLS) for Analytics Tables
-- =============================================

-- Enable RLS on all analytics tables
ALTER TABLE "PageVisit" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PageEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DailyPageStats" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FunnelConversion" ENABLE ROW LEVEL SECURITY;

-- =============================================
-- Analytics tables are written via API routes using service_role key
-- No direct anonymous access - all tracking goes through /api/analytics/track
-- This is more secure than allowing direct anonymous writes
-- =============================================

-- PageVisit policies
-- Service role full access (used by API routes)
CREATE POLICY "Service role full access to PageVisit" ON "PageVisit"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- Admin users can read analytics data
CREATE POLICY "Admin read access to PageVisit" ON "PageVisit"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );

-- PageEvent policies
-- Service role full access (used by API routes)
CREATE POLICY "Service role full access to PageEvent" ON "PageEvent"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- Admin users can read analytics data
CREATE POLICY "Admin read access to PageEvent" ON "PageEvent"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );

-- DailyPageStats policies
-- Service role full access (used by aggregation function)
CREATE POLICY "Service role full access to DailyPageStats" ON "DailyPageStats"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- Admin users can read analytics data
CREATE POLICY "Admin read access to DailyPageStats" ON "DailyPageStats"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );

-- FunnelConversion policies
-- Service role full access (used by API routes)
CREATE POLICY "Service role full access to FunnelConversion" ON "FunnelConversion"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- Admin users can read analytics data
CREATE POLICY "Admin read access to FunnelConversion" ON "FunnelConversion"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );

-- =============================================
-- Fix existing email table RLS policies (more restrictive)
-- =============================================

-- Drop overly permissive policies and recreate with proper restrictions
DO $$
BEGIN
    -- EmailLead
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Service role full access to EmailLead') THEN
        DROP POLICY "Service role full access to EmailLead" ON "EmailLead";
    END IF;
    
    -- EmailSequence
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Service role full access to EmailSequence') THEN
        DROP POLICY "Service role full access to EmailSequence" ON "EmailSequence";
    END IF;
    
    -- LeadSequenceProgress
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Service role full access to LeadSequenceProgress') THEN
        DROP POLICY "Service role full access to LeadSequenceProgress" ON "LeadSequenceProgress";
    END IF;
    
    -- SentEmailLog
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Service role full access to SentEmailLog') THEN
        DROP POLICY "Service role full access to SentEmailLog" ON "SentEmailLog";
    END IF;
    
    -- SequenceEmail
    IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Service role full access to SequenceEmail') THEN
        DROP POLICY "Service role full access to SequenceEmail" ON "SequenceEmail";
    END IF;
END $$;

-- Recreate policies with service_role only (not public)
CREATE POLICY "Service role access to EmailLead" ON "EmailLead"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role access to EmailSequence" ON "EmailSequence"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role access to LeadSequenceProgress" ON "LeadSequenceProgress"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role access to SentEmailLog" ON "SentEmailLog"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role access to SequenceEmail" ON "SequenceEmail"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- Add admin read access to email tables
CREATE POLICY "Admin read access to EmailLead" ON "EmailLead"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );

CREATE POLICY "Admin read access to EmailSequence" ON "EmailSequence"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );

CREATE POLICY "Admin read access to LeadSequenceProgress" ON "LeadSequenceProgress"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );

CREATE POLICY "Admin read access to SentEmailLog" ON "SentEmailLog"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );

CREATE POLICY "Admin read access to SequenceEmail" ON "SequenceEmail"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );
