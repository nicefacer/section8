-- =============================================
-- Sales Tracking System Migration
-- =============================================
-- Tracks sales funnel: button clicks, cart abandonment, payments
-- for retargeting and conversion optimization

-- =============================================
-- Table: Sale
-- Records completed payments from Dodo webhook
-- =============================================
CREATE TABLE IF NOT EXISTS "Sale" (
    "id" TEXT PRIMARY KEY,
    "userId" TEXT REFERENCES "User"("id") ON DELETE SET NULL,
    
    -- Customer info (may not have user account yet)
    "customerEmail" TEXT NOT NULL,
    "customerName" TEXT,
    
    -- Payment details
    "amount" DECIMAL(10,2) NOT NULL,
    "currency" TEXT DEFAULT 'USD',
    "paymentId" TEXT UNIQUE,  -- Dodo payment reference
    "paymentMethod" TEXT,      -- e.g., 'card', 'paypal'
    "paymentStatus" TEXT DEFAULT 'completed',  -- 'completed', 'refunded', 'disputed'
    
    -- Product info
    "productType" TEXT DEFAULT 'course',  -- 'course', 'toolkit', 'coaching'
    "priceType" TEXT,  -- 'special', 'standard', 'cohort'
    
    -- Attribution
    "referralCode" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmContent" TEXT,
    "utmTerm" TEXT,
    
    -- Visitor tracking (if available)
    "visitorId" TEXT,
    "sessionId" TEXT,
    
    -- Timestamps
    "paidAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Table: PaymentButtonClick
-- Tracks every click on payment/enroll buttons
-- =============================================
CREATE TABLE IF NOT EXISTS "PaymentButtonClick" (
    "id" TEXT PRIMARY KEY,
    
    -- Visitor tracking
    "visitorId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    
    -- Button identification
    "buttonId" TEXT NOT NULL,           -- Unique button identifier
    "buttonLabel" TEXT,                 -- Display text (e.g., "Enroll Now - $497")
    "buttonPosition" TEXT,              -- Position on page (e.g., "hero", "pricing", "final-cta")
    "priceType" TEXT,                   -- 'special', 'standard', etc.
    
    -- Page context
    "page" TEXT DEFAULT '/funnel/sales',
    "scrollPercent" INTEGER,            -- How far they scrolled before clicking
    "timeOnPageSeconds" INTEGER,        -- Time on page before clicking
    
    -- Device/source info
    "deviceType" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    
    -- Conversion tracking
    "converted" BOOLEAN DEFAULT FALSE,  -- Did they complete payment?
    "convertedAt" TIMESTAMP WITH TIME ZONE,
    
    -- Timestamp
    "clickedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Table: CartAbandonment
-- Tracks visitors who clicked but didn't complete purchase
-- =============================================
CREATE TABLE IF NOT EXISTS "CartAbandonment" (
    "id" TEXT PRIMARY KEY,
    
    -- Visitor info
    "visitorId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "email" TEXT,  -- If captured via exit intent or lead form
    
    -- Last button clicked
    "lastButtonClicked" TEXT,
    "lastButtonPosition" TEXT,
    "lastClickedAt" TIMESTAMP WITH TIME ZONE,
    
    -- Engagement metrics
    "totalButtonClicks" INTEGER DEFAULT 0,
    "maxScrollPercent" INTEGER,
    "totalTimeOnPageSeconds" INTEGER,
    "visitCount" INTEGER DEFAULT 1,  -- How many times they visited
    
    -- Device/source
    "deviceType" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    
    -- Status
    "status" TEXT DEFAULT 'abandoned',  -- 'abandoned', 'recovered', 'purchased'
    "recoveredAt" TIMESTAMP WITH TIME ZONE,
    
    -- First and last seen
    "firstSeenAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "lastSeenAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Table: DailySalesStats
-- Aggregated daily statistics for quick queries
-- =============================================
CREATE TABLE IF NOT EXISTS "DailySalesStats" (
    "id" TEXT PRIMARY KEY,
    "date" DATE NOT NULL UNIQUE,
    
    -- Sales metrics
    "totalSales" INTEGER DEFAULT 0,
    "totalRevenue" DECIMAL(10,2) DEFAULT 0,
    "averageOrderValue" DECIMAL(10,2) DEFAULT 0,
    
    -- Button click metrics
    "totalButtonClicks" INTEGER DEFAULT 0,
    "uniqueButtonClickers" INTEGER DEFAULT 0,
    "buttonClicksByPosition" JSONB DEFAULT '{}',  -- {"hero": 50, "pricing": 30, ...}
    
    -- Conversion metrics
    "conversions" INTEGER DEFAULT 0,
    "conversionRate" DECIMAL(5,2) DEFAULT 0,  -- Percentage
    
    -- Abandonment metrics
    "newAbandoned" INTEGER DEFAULT 0,
    "totalAbandoned" INTEGER DEFAULT 0,
    "recovered" INTEGER DEFAULT 0,
    
    -- Source breakdown
    "salesBySource" JSONB DEFAULT '{}',      -- {"google": 5, "facebook": 3, ...}
    "salesByPriceType" JSONB DEFAULT '{}',   -- {"special": 10, "standard": 5}
    
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- Indexes for performance
-- =============================================
CREATE INDEX IF NOT EXISTS "idx_sale_paid_at" ON "Sale"("paidAt");
CREATE INDEX IF NOT EXISTS "idx_sale_customer_email" ON "Sale"("customerEmail");
CREATE INDEX IF NOT EXISTS "idx_sale_visitor_id" ON "Sale"("visitorId");
CREATE INDEX IF NOT EXISTS "idx_sale_utm_source" ON "Sale"("utmSource");

CREATE INDEX IF NOT EXISTS "idx_button_click_visitor" ON "PaymentButtonClick"("visitorId");
CREATE INDEX IF NOT EXISTS "idx_button_click_session" ON "PaymentButtonClick"("sessionId");
CREATE INDEX IF NOT EXISTS "idx_button_click_button_id" ON "PaymentButtonClick"("buttonId");
CREATE INDEX IF NOT EXISTS "idx_button_click_clicked_at" ON "PaymentButtonClick"("clickedAt");
CREATE INDEX IF NOT EXISTS "idx_button_click_position" ON "PaymentButtonClick"("buttonPosition");

CREATE INDEX IF NOT EXISTS "idx_cart_abandonment_visitor" ON "CartAbandonment"("visitorId");
CREATE INDEX IF NOT EXISTS "idx_cart_abandonment_status" ON "CartAbandonment"("status");
CREATE INDEX IF NOT EXISTS "idx_cart_abandonment_last_seen" ON "CartAbandonment"("lastSeenAt");

CREATE INDEX IF NOT EXISTS "idx_daily_sales_stats_date" ON "DailySalesStats"("date");

-- =============================================
-- RLS Policies
-- =============================================
-- IMPORTANT: For SSR with Supabase, the service_role key bypasses RLS entirely.
-- Server-side API routes should use createClient with service_role key.
-- These policies protect client-side access only.

ALTER TABLE "Sale" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PaymentButtonClick" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CartAbandonment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DailySalesStats" ENABLE ROW LEVEL SECURITY;

-- =============================================
-- Sale Table Policies
-- =============================================
-- Admin can read all sales
CREATE POLICY "admin_select_sales" ON "Sale"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::TEXT 
            AND "User"."role" IN ('INSTRUCTOR', 'ADMIN')
        )
    );

-- Users can see their own sales
CREATE POLICY "users_own_sales" ON "Sale"
    FOR SELECT TO authenticated
    USING ("userId" = auth.uid()::TEXT);

-- =============================================
-- PaymentButtonClick Table Policies
-- =============================================
-- Admin can read all button clicks
CREATE POLICY "admin_select_button_clicks" ON "PaymentButtonClick"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::TEXT 
            AND "User"."role" IN ('INSTRUCTOR', 'ADMIN')
        )
    );

-- Anonymous users can insert button clicks (for tracking)
-- Prevent clients from marking conversions (only server can do that)
CREATE POLICY "anon_insert_button_clicks" ON "PaymentButtonClick"
    FOR INSERT TO anon
    WITH CHECK (
        "converted" IS NOT TRUE
        AND "convertedAt" IS NULL
    );

-- Authenticated users can also insert (if logged in on sales page)
CREATE POLICY "auth_insert_button_clicks" ON "PaymentButtonClick"
    FOR INSERT TO authenticated
    WITH CHECK (
        "converted" IS NOT TRUE
        AND "convertedAt" IS NULL
    );

-- =============================================
-- CartAbandonment Table Policies
-- =============================================
-- Admin can read and manage all abandonment data
CREATE POLICY "admin_select_cart_abandonment" ON "CartAbandonment"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::TEXT 
            AND "User"."role" IN ('INSTRUCTOR', 'ADMIN')
        )
    );

CREATE POLICY "admin_update_cart_abandonment" ON "CartAbandonment"
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::TEXT 
            AND "User"."role" IN ('INSTRUCTOR', 'ADMIN')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::TEXT 
            AND "User"."role" IN ('INSTRUCTOR', 'ADMIN')
        )
    );

-- Anonymous users can insert/update their own abandonment records
-- Prevent clients from marking as 'purchased' (only server can do that)
CREATE POLICY "anon_insert_cart_abandonment" ON "CartAbandonment"
    FOR INSERT TO anon
    WITH CHECK (
        "status" IS DISTINCT FROM 'purchased'
        AND "recoveredAt" IS NULL
    );

-- Anon can update abandonment records but cannot mark as purchased
CREATE POLICY "anon_update_own_cart_abandonment" ON "CartAbandonment"
    FOR UPDATE TO anon
    USING (true)
    WITH CHECK (
        "status" IS DISTINCT FROM 'purchased'
        AND "recoveredAt" IS NULL
    );

-- Authenticated users can also insert/update
CREATE POLICY "auth_insert_cart_abandonment" ON "CartAbandonment"
    FOR INSERT TO authenticated
    WITH CHECK (
        "status" IS DISTINCT FROM 'purchased'
        AND "recoveredAt" IS NULL
    );

-- Auth users can update abandonment records but cannot mark as purchased
CREATE POLICY "auth_update_own_cart_abandonment" ON "CartAbandonment"
    FOR UPDATE TO authenticated
    USING (true)
    WITH CHECK (
        "status" IS DISTINCT FROM 'purchased'
        AND "recoveredAt" IS NULL
    );

-- =============================================
-- DailySalesStats Table Policies
-- =============================================
-- Admin can read all stats
CREATE POLICY "admin_select_daily_sales_stats" ON "DailySalesStats"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::TEXT 
            AND "User"."role" IN ('INSTRUCTOR', 'ADMIN')
        )
    );

-- NOTE: service_role bypasses ALL RLS policies.
-- Server-side operations (webhooks, API routes) use service_role
-- and automatically have full access to all tables.

-- =============================================
-- Functions for aggregation
-- =============================================

-- Function to update daily sales stats
-- SECURITY DEFINER runs with owner privileges for admin operations
CREATE OR REPLACE FUNCTION update_daily_sales_stats()
RETURNS VOID 
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    target_date DATE := CURRENT_DATE;
BEGIN
    INSERT INTO "DailySalesStats" (
        "id",
        "date",
        "totalSales",
        "totalRevenue",
        "averageOrderValue",
        "totalButtonClicks",
        "uniqueButtonClickers",
        "buttonClicksByPosition",
        "conversions",
        "conversionRate",
        "salesBySource",
        "salesByPriceType",
        "updatedAt"
    )
    SELECT
        'daily_' || target_date::TEXT,
        target_date,
        COALESCE((SELECT COUNT(*) FROM "Sale" WHERE DATE("paidAt") = target_date), 0),
        COALESCE((SELECT SUM("amount") FROM "Sale" WHERE DATE("paidAt") = target_date), 0),
        COALESCE((SELECT AVG("amount") FROM "Sale" WHERE DATE("paidAt") = target_date), 0),
        COALESCE((SELECT COUNT(*) FROM "PaymentButtonClick" WHERE DATE("clickedAt") = target_date), 0),
        COALESCE((SELECT COUNT(DISTINCT "visitorId") FROM "PaymentButtonClick" WHERE DATE("clickedAt") = target_date), 0),
        COALESCE((
            SELECT jsonb_object_agg("buttonPosition", cnt) 
            FROM (
                SELECT "buttonPosition", COUNT(*) as cnt 
                FROM "PaymentButtonClick" 
                WHERE DATE("clickedAt") = target_date AND "buttonPosition" IS NOT NULL
                GROUP BY "buttonPosition"
            ) sub
        ), '{}'),
        COALESCE((SELECT COUNT(*) FROM "PaymentButtonClick" WHERE DATE("clickedAt") = target_date AND "converted" = true), 0),
        CASE 
            WHEN (SELECT COUNT(DISTINCT "visitorId") FROM "PaymentButtonClick" WHERE DATE("clickedAt") = target_date) > 0 
            THEN ROUND(
                (SELECT COUNT(*) FROM "Sale" WHERE DATE("paidAt") = target_date)::NUMERIC / 
                (SELECT COUNT(DISTINCT "visitorId") FROM "PaymentButtonClick" WHERE DATE("clickedAt") = target_date)::NUMERIC * 100, 2
            )
            ELSE 0
        END,
        COALESCE((
            SELECT jsonb_object_agg(COALESCE("utmSource", 'direct'), cnt) 
            FROM (
                SELECT COALESCE("utmSource", 'direct') as "utmSource", COUNT(*) as cnt 
                FROM "Sale" 
                WHERE DATE("paidAt") = target_date
                GROUP BY COALESCE("utmSource", 'direct')
            ) sub
        ), '{}'),
        COALESCE((
            SELECT jsonb_object_agg(COALESCE("priceType", 'standard'), cnt) 
            FROM (
                SELECT COALESCE("priceType", 'standard') as "priceType", COUNT(*) as cnt 
                FROM "Sale" 
                WHERE DATE("paidAt") = target_date
                GROUP BY COALESCE("priceType", 'standard')
            ) sub
        ), '{}'),
        NOW()
    ON CONFLICT ("date") DO UPDATE SET
        "totalSales" = EXCLUDED."totalSales",
        "totalRevenue" = EXCLUDED."totalRevenue",
        "averageOrderValue" = EXCLUDED."averageOrderValue",
        "totalButtonClicks" = EXCLUDED."totalButtonClicks",
        "uniqueButtonClickers" = EXCLUDED."uniqueButtonClickers",
        "buttonClicksByPosition" = EXCLUDED."buttonClicksByPosition",
        "conversions" = EXCLUDED."conversions",
        "conversionRate" = EXCLUDED."conversionRate",
        "salesBySource" = EXCLUDED."salesBySource",
        "salesByPriceType" = EXCLUDED."salesByPriceType",
        "updatedAt" = NOW();
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- Grant Permissions
-- =============================================
-- Service role has full access (used by server-side API routes)
GRANT ALL ON "Sale" TO service_role;
GRANT ALL ON "PaymentButtonClick" TO service_role;
GRANT ALL ON "CartAbandonment" TO service_role;
GRANT ALL ON "DailySalesStats" TO service_role;

-- Authenticated users get SELECT (RLS will filter access)
GRANT SELECT ON "Sale" TO authenticated;
GRANT SELECT, INSERT ON "PaymentButtonClick" TO authenticated;
GRANT SELECT, INSERT, UPDATE ON "CartAbandonment" TO authenticated;
GRANT SELECT ON "DailySalesStats" TO authenticated;

-- Anonymous users can track button clicks and cart abandonment
GRANT INSERT ON "PaymentButtonClick" TO anon;
GRANT INSERT, UPDATE, SELECT ON "CartAbandonment" TO anon;

-- Grant execute on functions
GRANT EXECUTE ON FUNCTION update_daily_sales_stats() TO service_role;

-- =============================================
-- Additional Security Functions
-- =============================================

-- Function to check if current user is admin (for use in policies)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM "User"
        WHERE "id" = auth.uid()::TEXT
        AND "role" IN ('INSTRUCTOR', 'ADMIN')
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- Grant execute on helper function
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;

-- =============================================
-- Optional: Trigger for auto-updating daily stats on new sale
-- Uncomment if you want automatic updates
-- =============================================
/*
CREATE OR REPLACE FUNCTION trigger_update_daily_stats()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    PERFORM update_daily_sales_stats();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sale_stats_update
    AFTER INSERT ON "Sale"
    FOR EACH STATEMENT
    EXECUTE FUNCTION trigger_update_daily_stats();
*/

-- =============================================
-- IMPORTANT NOTES FOR SSR SECURITY
-- =============================================
-- 1. All API routes that write to these tables MUST use:
--    import { createClient } from '@/lib/supabase-db'
--    which uses SUPABASE_SERVICE_ROLE_KEY
--
-- 2. Client-side code should use the anon key and will be
--    restricted by RLS policies above
--
-- 3. Never expose the service_role key to the client
--
-- 4. The service_role bypasses RLS entirely - this is intentional
--    for server-side operations like webhooks
