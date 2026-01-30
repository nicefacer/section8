-- =============================================
-- SES Email Events Tracking Migration
-- =============================================
-- Tracks email delivery events from AWS SES via EventBridge
-- Bounces, complaints, deliveries, opens, clicks, etc.

-- =============================================
-- Table: EmailEvent
-- Records all SES email events
-- =============================================
CREATE TABLE IF NOT EXISTS "EmailEvent" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    
    -- Message identification
    "messageId" TEXT NOT NULL,           -- SES message ID
    "destination" TEXT NOT NULL,         -- Recipient email
    
    -- Event details
    "eventType" TEXT NOT NULL,           -- 'Send', 'Delivery', 'Bounce', 'Complaint', 'Reject', 'Open', 'Click', 'Rendering Failure', 'DeliveryDelay', 'Subscription'
    "subType" TEXT,                      -- For bounces: 'Permanent', 'Transient', 'Undetermined'
                                         -- For complaints: 'abuse', 'auth-failure', 'fraud', etc.
    
    -- Email metadata
    "subject" TEXT,
    "fromAddress" TEXT,
    "templateName" TEXT,                 -- If using SES templates
    "configurationSet" TEXT,
    
    -- Event-specific data
    "bounceType" TEXT,                   -- 'Permanent', 'Transient'
    "bounceSubType" TEXT,                -- 'General', 'NoEmail', 'Suppressed', etc.
    "complaintFeedbackType" TEXT,        -- 'abuse', 'auth-failure', 'fraud', etc.
    "clickedLink" TEXT,                  -- URL clicked (for Click events)
    "userAgent" TEXT,                    -- Browser/client info (for Open/Click)
    "ipAddress" TEXT,                    -- IP address of recipient
    
    -- Delivery delay specific
    "delayType" TEXT,                    -- 'MAILBOX_FULL', 'GENERAL', etc.
    "expirationTime" TIMESTAMP WITH TIME ZONE,  -- When message expires if not delivered
    
    -- Subscription specific (List-Unsubscribe events)
    "subscriptionTopic" TEXT,            -- Topic ARN for subscription events
    "newSubscriptionValue" TEXT,         -- 'OptOut' or 'OptIn'
    
    -- Diagnostic info
    "diagnosticCode" TEXT,               -- SMTP diagnostic code
    "action" TEXT,                       -- SMTP action taken
    "status" TEXT,                       -- SMTP status code
    
    -- Raw event data for debugging
    "rawEvent" JSONB,
    
    -- Timestamps
    "eventTimestamp" TIMESTAMP WITH TIME ZONE NOT NULL,  -- When SES recorded the event
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Table: EmailSuppressionList
-- Tracks emails that should not receive messages
-- =============================================
CREATE TABLE IF NOT EXISTS "EmailSuppressionList" (
    "id" TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    "email" TEXT NOT NULL UNIQUE,
    "reason" TEXT NOT NULL,              -- 'bounce', 'complaint', 'manual'
    "bounceType" TEXT,                   -- 'Permanent', 'Transient'
    "complaintType" TEXT,
    "suppressedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "expiresAt" TIMESTAMP WITH TIME ZONE, -- NULL = permanent, date = temporary suppression
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Table: DailyEmailStats
-- Aggregated daily email statistics
-- =============================================
CREATE TABLE IF NOT EXISTS "DailyEmailStats" (
    "id" TEXT PRIMARY KEY,
    "date" DATE NOT NULL UNIQUE,
    
    -- Send metrics
    "totalSent" INTEGER DEFAULT 0,
    "totalDelivered" INTEGER DEFAULT 0,
    "totalBounced" INTEGER DEFAULT 0,
    "totalComplaints" INTEGER DEFAULT 0,
    "totalRejected" INTEGER DEFAULT 0,
    
    -- Engagement metrics
    "totalOpens" INTEGER DEFAULT 0,
    "uniqueOpens" INTEGER DEFAULT 0,
    "totalClicks" INTEGER DEFAULT 0,
    "uniqueClicks" INTEGER DEFAULT 0,
    
    -- Bounce breakdown
    "permanentBounces" INTEGER DEFAULT 0,
    "transientBounces" INTEGER DEFAULT 0,
    
    -- Additional metrics
    "totalRenderingFailures" INTEGER DEFAULT 0,
    "totalDeliveryDelays" INTEGER DEFAULT 0,
    "totalSubscriptionChanges" INTEGER DEFAULT 0,
    
    -- Rates (calculated)
    "deliveryRate" DECIMAL(5,2) DEFAULT 0,    -- (delivered/sent)*100
    "bounceRate" DECIMAL(5,2) DEFAULT 0,      -- (bounced/sent)*100
    "complaintRate" DECIMAL(5,4) DEFAULT 0,   -- (complaints/delivered)*100 (usually very small)
    "openRate" DECIMAL(5,2) DEFAULT 0,        -- (uniqueOpens/delivered)*100
    "clickRate" DECIMAL(5,2) DEFAULT 0,       -- (uniqueClicks/delivered)*100
    
    -- By template/type breakdown
    "statsByTemplate" JSONB DEFAULT '{}',     -- {"welcome": {sent: 10, delivered: 9, ...}}
    "statsByEventType" JSONB DEFAULT '{}',    -- {"Send": 100, "Delivery": 95, ...}
    
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Indexes for performance
-- =============================================
CREATE INDEX IF NOT EXISTS "idx_email_event_message_id" ON "EmailEvent"("messageId");
CREATE INDEX IF NOT EXISTS "idx_email_event_destination" ON "EmailEvent"("destination");
CREATE INDEX IF NOT EXISTS "idx_email_event_type" ON "EmailEvent"("eventType");
CREATE INDEX IF NOT EXISTS "idx_email_event_timestamp" ON "EmailEvent"("eventTimestamp");
CREATE INDEX IF NOT EXISTS "idx_email_event_created" ON "EmailEvent"("createdAt");
CREATE INDEX IF NOT EXISTS "idx_email_event_type_timestamp" ON "EmailEvent"("eventType", "eventTimestamp");

CREATE INDEX IF NOT EXISTS "idx_suppression_email" ON "EmailSuppressionList"("email");
CREATE INDEX IF NOT EXISTS "idx_suppression_reason" ON "EmailSuppressionList"("reason");

CREATE INDEX IF NOT EXISTS "idx_daily_email_stats_date" ON "DailyEmailStats"("date");

-- =============================================
-- RLS Policies
-- =============================================
ALTER TABLE "EmailEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "EmailSuppressionList" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DailyEmailStats" ENABLE ROW LEVEL SECURITY;

-- =============================================
-- EmailEvent Policies
-- =============================================
-- Admins can view all email events
CREATE POLICY "admin_select_email_events" ON "EmailEvent"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::TEXT 
            AND "User"."role" IN ('INSTRUCTOR', 'ADMIN')
        )
    );

-- Service role can insert (used by webhook)
-- Note: service_role bypasses RLS but explicit policy prevents linter warnings
CREATE POLICY "service_insert_email_events" ON "EmailEvent"
    FOR INSERT TO service_role
    WITH CHECK (true);

-- Service role can update (for corrections)
CREATE POLICY "service_update_email_events" ON "EmailEvent"
    FOR UPDATE TO service_role
    USING (true)
    WITH CHECK (true);

-- No delete policy - events should never be deleted (audit trail)
-- If needed, add soft delete with "deletedAt" column instead

-- =============================================
-- EmailSuppressionList Policies
-- =============================================
-- Admins can view suppression list
CREATE POLICY "admin_select_suppression_list" ON "EmailSuppressionList"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::TEXT 
            AND "User"."role" IN ('INSTRUCTOR', 'ADMIN')
        )
    );

-- Service role can insert (auto-suppress bounces/complaints)
CREATE POLICY "service_insert_suppression_list" ON "EmailSuppressionList"
    FOR INSERT TO service_role
    WITH CHECK (true);

-- Service role can update (e.g., change expiration)
CREATE POLICY "service_update_suppression_list" ON "EmailSuppressionList"
    FOR UPDATE TO service_role
    USING (true)
    WITH CHECK (true);

-- Service role can delete (remove from suppression list)
CREATE POLICY "service_delete_suppression_list" ON "EmailSuppressionList"
    FOR DELETE TO service_role
    USING (true);

-- =============================================
-- DailyEmailStats Policies
-- =============================================
-- Admins can view daily stats
CREATE POLICY "admin_select_daily_email_stats" ON "DailyEmailStats"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::TEXT 
            AND "User"."role" IN ('INSTRUCTOR', 'ADMIN')
        )
    );

-- Service role can insert daily stats (from aggregation function)
CREATE POLICY "service_insert_daily_email_stats" ON "DailyEmailStats"
    FOR INSERT TO service_role
    WITH CHECK (true);

-- Service role can update daily stats (recalculation)
CREATE POLICY "service_update_daily_email_stats" ON "DailyEmailStats"
    FOR UPDATE TO service_role
    USING (true)
    WITH CHECK (true);

-- =============================================
-- Grant Permissions
-- =============================================
GRANT ALL ON "EmailEvent" TO service_role;
GRANT ALL ON "EmailSuppressionList" TO service_role;
GRANT ALL ON "DailyEmailStats" TO service_role;

GRANT SELECT ON "EmailEvent" TO authenticated;
GRANT SELECT ON "EmailSuppressionList" TO authenticated;
GRANT SELECT ON "DailyEmailStats" TO authenticated;

-- =============================================
-- Function to update daily email stats
-- =============================================
CREATE OR REPLACE FUNCTION update_daily_email_stats(target_date DATE DEFAULT CURRENT_DATE)
RETURNS VOID 
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    sent_count INTEGER;
    delivered_count INTEGER;
    bounced_count INTEGER;
    complaint_count INTEGER;
    rejected_count INTEGER;
    open_count INTEGER;
    unique_open_count INTEGER;
    click_count INTEGER;
    unique_click_count INTEGER;
    permanent_bounce_count INTEGER;
    transient_bounce_count INTEGER;
    rendering_failure_count INTEGER;
    delivery_delay_count INTEGER;
    subscription_change_count INTEGER;
BEGIN
    -- Count events for the target date
    SELECT COUNT(*) INTO sent_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Send';
    
    SELECT COUNT(*) INTO delivered_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Delivery';
    
    SELECT COUNT(*) INTO bounced_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Bounce';
    
    SELECT COUNT(*) INTO complaint_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Complaint';
    
    SELECT COUNT(*) INTO rejected_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Reject';
    
    SELECT COUNT(*) INTO open_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Open';
    
    SELECT COUNT(DISTINCT "destination") INTO unique_open_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Open';
    
    SELECT COUNT(*) INTO click_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Click';
    
    SELECT COUNT(DISTINCT "destination") INTO unique_click_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Click';
    
    SELECT COUNT(*) INTO permanent_bounce_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Bounce' AND "bounceType" = 'Permanent';
    
    SELECT COUNT(*) INTO transient_bounce_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Bounce' AND "bounceType" = 'Transient';
    
    SELECT COUNT(*) INTO rendering_failure_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Rendering Failure';
    
    SELECT COUNT(*) INTO delivery_delay_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'DeliveryDelay';
    
    SELECT COUNT(*) INTO subscription_change_count FROM "EmailEvent" 
    WHERE DATE("eventTimestamp") = target_date AND "eventType" = 'Subscription';

    INSERT INTO "DailyEmailStats" (
        "id",
        "date",
        "totalSent",
        "totalDelivered",
        "totalBounced",
        "totalComplaints",
        "totalRejected",
        "totalOpens",
        "uniqueOpens",
        "totalClicks",
        "uniqueClicks",
        "permanentBounces",
        "transientBounces",
        "totalRenderingFailures",
        "totalDeliveryDelays",
        "totalSubscriptionChanges",
        "deliveryRate",
        "bounceRate",
        "complaintRate",
        "openRate",
        "clickRate",
        "statsByEventType",
        "updatedAt"
    )
    VALUES (
        'email_stats_' || target_date::TEXT,
        target_date,
        sent_count,
        delivered_count,
        bounced_count,
        complaint_count,
        rejected_count,
        open_count,
        unique_open_count,
        click_count,
        unique_click_count,
        permanent_bounce_count,
        transient_bounce_count,
        rendering_failure_count,
        delivery_delay_count,
        subscription_change_count,
        CASE WHEN sent_count > 0 THEN ROUND((delivered_count::NUMERIC / sent_count::NUMERIC) * 100, 2) ELSE 0 END,
        CASE WHEN sent_count > 0 THEN ROUND((bounced_count::NUMERIC / sent_count::NUMERIC) * 100, 2) ELSE 0 END,
        CASE WHEN delivered_count > 0 THEN ROUND((complaint_count::NUMERIC / delivered_count::NUMERIC) * 100, 4) ELSE 0 END,
        CASE WHEN delivered_count > 0 THEN ROUND((unique_open_count::NUMERIC / delivered_count::NUMERIC) * 100, 2) ELSE 0 END,
        CASE WHEN delivered_count > 0 THEN ROUND((unique_click_count::NUMERIC / delivered_count::NUMERIC) * 100, 2) ELSE 0 END,
        jsonb_build_object(
            'Send', sent_count,
            'Delivery', delivered_count,
            'Bounce', bounced_count,
            'Complaint', complaint_count,
            'Reject', rejected_count,
            'Open', open_count,
            'Click', click_count,
            'Rendering Failure', rendering_failure_count,
            'DeliveryDelay', delivery_delay_count,
            'Subscription', subscription_change_count
        ),
        NOW()
    )
    ON CONFLICT ("date") DO UPDATE SET
        "totalSent" = EXCLUDED."totalSent",
        "totalDelivered" = EXCLUDED."totalDelivered",
        "totalBounced" = EXCLUDED."totalBounced",
        "totalComplaints" = EXCLUDED."totalComplaints",
        "totalRejected" = EXCLUDED."totalRejected",
        "totalOpens" = EXCLUDED."totalOpens",
        "uniqueOpens" = EXCLUDED."uniqueOpens",
        "totalClicks" = EXCLUDED."totalClicks",
        "uniqueClicks" = EXCLUDED."uniqueClicks",
        "permanentBounces" = EXCLUDED."permanentBounces",
        "transientBounces" = EXCLUDED."transientBounces",
        "totalRenderingFailures" = EXCLUDED."totalRenderingFailures",
        "totalDeliveryDelays" = EXCLUDED."totalDeliveryDelays",
        "totalSubscriptionChanges" = EXCLUDED."totalSubscriptionChanges",
        "deliveryRate" = EXCLUDED."deliveryRate",
        "bounceRate" = EXCLUDED."bounceRate",
        "complaintRate" = EXCLUDED."complaintRate",
        "openRate" = EXCLUDED."openRate",
        "clickRate" = EXCLUDED."clickRate",
        "statsByEventType" = EXCLUDED."statsByEventType",
        "updatedAt" = NOW();
END;
$$ LANGUAGE plpgsql;

GRANT EXECUTE ON FUNCTION update_daily_email_stats(DATE) TO service_role;

-- =============================================
-- SETUP INSTRUCTIONS FOR AWS
-- =============================================
-- 
-- 1. Create SES Configuration Set:
--    AWS Console → SES → Configuration Sets → Create
--    Name: "section8-course-emails"
--
-- 2. Add Event Destination to Configuration Set:
--    - Select the configuration set
--    - Add destination → EventBridge
--    - Select ALL events:
--      • Sends
--      • Rendering failures
--      • Rejects  
--      • Deliveries
--      • Hard bounces
--      • Complaints
--      • Delivery delays
--      • Subscriptions
--      • Opens
--      • Clicks
--    - Event bus: default
--
-- 3. Create EventBridge Rule:
--    AWS Console → EventBridge → Rules → Create rule
--    - Name: "ses-events-to-webhook"
--    - Event bus: default
--    - Rule type: Rule with an event pattern
--    - Event pattern:
--      {
--        "source": ["aws.ses"]
--      }
--    - Target: API destination (your webhook URL)
--
-- 4. Create API Destination in EventBridge:
--    - Name: "section8-ses-webhook"
--    - Endpoint: https://yourdomain.com/api/webhooks/ses
--    - HTTP method: POST
--    - Connection: Create new with API key authorization
--
-- 5. Update your .env with the webhook secret:
--    SES_WEBHOOK_SECRET=your-secret-key
