-- =============================================
-- Google Ads Attribution Tracking Migration
-- Stores gclid to visitor mapping for conversion tracking
-- =============================================

-- Table: AttributionMap
-- Maps gclid and UTM data to visitor sessions for Google Ads conversion tracking
CREATE TABLE IF NOT EXISTS "AttributionMap" (
    "id" TEXT PRIMARY KEY,
    "visitorId" TEXT NOT NULL,
    "sessionId" TEXT,
    
    -- Google Ads tracking
    "gclid" TEXT,
    "gbraid" TEXT,
    "wbraid" TEXT,
    
    -- UTM parameters
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmContent" TEXT,
    "utmTerm" TEXT,
    
    -- Whop order matching
    "whopOrderId" TEXT,
    "customerEmail" TEXT,
    
    -- Conversion status
    "converted" BOOLEAN DEFAULT FALSE,
    "conversionValue" DECIMAL(10,2),
    "convertedAt" TIMESTAMP WITH TIME ZONE,
    
    -- Funnel timestamps
    "landingPageVisit" TIMESTAMP WITH TIME ZONE,
    "salesPageVisit" TIMESTAMP WITH TIME ZONE,
    "checkoutClick" TIMESTAMP WITH TIME ZONE,
    
    -- Device/location info
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "country" TEXT,
    "region" TEXT,
    "city" TEXT,
    
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS "idx_attribution_gclid" ON "AttributionMap"("gclid");
CREATE INDEX IF NOT EXISTS "idx_attribution_visitor" ON "AttributionMap"("visitorId");
CREATE INDEX IF NOT EXISTS "idx_attribution_whop_order" ON "AttributionMap"("whopOrderId");
CREATE INDEX IF NOT EXISTS "idx_attribution_email" ON "AttributionMap"("customerEmail");
CREATE INDEX IF NOT EXISTS "idx_attribution_converted" ON "AttributionMap"("converted");
CREATE INDEX IF NOT EXISTS "idx_attribution_created" ON "AttributionMap"("createdAt");

-- Row Level Security
ALTER TABLE "AttributionMap" ENABLE ROW LEVEL SECURITY;

-- Service role full access (used by API routes)
CREATE POLICY "Service role full access to AttributionMap" ON "AttributionMap"
    FOR ALL TO service_role
    USING (true)
    WITH CHECK (true);

-- Admin users can read attribution data
CREATE POLICY "Admin read access to AttributionMap" ON "AttributionMap"
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM "User" 
            WHERE "User"."id" = auth.uid()::text 
            AND "User"."role" = 'ADMIN'
        )
    );

-- =============================================
-- Comments for documentation
-- =============================================
COMMENT ON TABLE "AttributionMap" IS 'Maps Google Ads gclid to visitor sessions for conversion tracking';
