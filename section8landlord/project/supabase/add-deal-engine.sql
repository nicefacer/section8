-- Deal Engine Tables for Section 8 Deal Discovery System

-- Properties table - stores aggregated property listings
CREATE TABLE IF NOT EXISTS "DealEngineProperty" (
    "id" TEXT PRIMARY KEY,
    "address" JSONB NOT NULL, -- {street, city, state, zip, county, latitude, longitude}
    "listPrice" DECIMAL(12,2) NOT NULL,
    "estimatedValue" DECIMAL(12,2),
    "pricePerSqft" DECIMAL(10,2),
    "beds" INTEGER,
    "baths" REAL,
    "sqft" INTEGER,
    "lotSize" INTEGER,
    "yearBuilt" INTEGER,
    "propertyType" TEXT DEFAULT 'single_family', -- single_family, multi_family, condo, townhouse
    "condition" TEXT DEFAULT 'unknown', -- excellent, good, fair, poor, unknown
    "section8Status" TEXT DEFAULT 'unknown', -- eligible, approved, active_vouchers, unknown
    "fairMarketRent" JSONB, -- {studio, one_bed, two_bed, three_bed, four_bed}
    "hudPaymentStandard" DECIMAL(10,2),
    "daysOnMarket" INTEGER,
    "listingDate" DATE,
    "status" TEXT DEFAULT 'active', -- active, pending, sold, off_market
    "listingAgent" JSONB, -- {name, company, phone, email}
    "sellerType" TEXT, -- owner, wholesaler, bank_owned, auction
    "imageUrl" TEXT,
    "images" JSONB DEFAULT '[]',
    "sourceUrl" TEXT,
    "dataSources" JSONB DEFAULT '[]',
    "calculatedMetrics" JSONB, -- {capRate, cashOnCash, monthlyCashFlow, dealGrade}
    "lastUpdated" TIMESTAMP DEFAULT NOW(),
    "createdAt" TIMESTAMP DEFAULT NOW()
);

-- Price history tracking
CREATE TABLE IF NOT EXISTS "DealEnginePriceHistory" (
    "id" TEXT PRIMARY KEY,
    "propertyId" TEXT NOT NULL REFERENCES "DealEngineProperty"("id") ON DELETE CASCADE,
    "eventType" TEXT NOT NULL, -- listed, reduced, pending, sold
    "price" DECIMAL(12,2) NOT NULL,
    "eventDate" DATE NOT NULL,
    "source" TEXT,
    "createdAt" TIMESTAMP DEFAULT NOW()
);

-- User saved deals
CREATE TABLE IF NOT EXISTS "DealEngineSavedDeal" (
    "id" TEXT PRIMARY KEY,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "propertyId" TEXT NOT NULL REFERENCES "DealEngineProperty"("id") ON DELETE CASCADE,
    "calculatorInputs" JSONB, -- user's custom assumptions
    "calculatedMetrics" JSONB, -- stored results from their analysis
    "notes" TEXT,
    "status" TEXT DEFAULT 'watching', -- watching, analyzing, offered, rejected, purchased
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW(),
    UNIQUE("userId", "propertyId")
);

-- User search alerts
CREATE TABLE IF NOT EXISTS "DealEngineSearchAlert" (
    "id" TEXT PRIMARY KEY,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "name" TEXT,
    "criteria" JSONB NOT NULL, -- saved filter set
    "frequency" TEXT DEFAULT 'daily', -- daily, weekly, realtime
    "lastSent" TIMESTAMP,
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP DEFAULT NOW()
);

-- Search/activity log for admin analytics
CREATE TABLE IF NOT EXISTS "DealEngineSearchLog" (
    "id" TEXT PRIMARY KEY,
    "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "searchCriteria" JSONB NOT NULL,
    "resultsCount" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_deal_property_status ON "DealEngineProperty"("status");
CREATE INDEX IF NOT EXISTS idx_deal_property_state ON "DealEngineProperty"(("address"->>'state'));
CREATE INDEX IF NOT EXISTS idx_deal_property_price ON "DealEngineProperty"("listPrice");
CREATE INDEX IF NOT EXISTS idx_deal_property_section8 ON "DealEngineProperty"("section8Status");
CREATE INDEX IF NOT EXISTS idx_deal_property_type ON "DealEngineProperty"("propertyType");
CREATE INDEX IF NOT EXISTS idx_deal_saved_user ON "DealEngineSavedDeal"("userId");
CREATE INDEX IF NOT EXISTS idx_deal_saved_property ON "DealEngineSavedDeal"("propertyId");
CREATE INDEX IF NOT EXISTS idx_deal_price_history ON "DealEnginePriceHistory"("propertyId");
CREATE INDEX IF NOT EXISTS idx_deal_search_log_user ON "DealEngineSearchLog"("userId");
CREATE INDEX IF NOT EXISTS idx_deal_search_alert_user ON "DealEngineSearchAlert"("userId");

-- RLS Policies
ALTER TABLE "DealEngineProperty" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DealEnginePriceHistory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DealEngineSavedDeal" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DealEngineSearchAlert" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DealEngineSearchLog" ENABLE ROW LEVEL SECURITY;

-- Properties are readable by all authenticated users
CREATE POLICY "deal_properties_select" ON "DealEngineProperty"
    FOR SELECT USING (true);

-- Price history readable by all
CREATE POLICY "deal_price_history_select" ON "DealEnginePriceHistory"
    FOR SELECT USING (true);

-- Saved deals: users can only see their own
CREATE POLICY "deal_saved_select" ON "DealEngineSavedDeal"
    FOR SELECT USING (auth.uid()::text = "userId");

CREATE POLICY "deal_saved_insert" ON "DealEngineSavedDeal"
    FOR INSERT WITH CHECK (auth.uid()::text = "userId");

CREATE POLICY "deal_saved_update" ON "DealEngineSavedDeal"
    FOR UPDATE USING (auth.uid()::text = "userId");

CREATE POLICY "deal_saved_delete" ON "DealEngineSavedDeal"
    FOR DELETE USING (auth.uid()::text = "userId");

-- Search alerts: users can only manage their own
CREATE POLICY "deal_alerts_select" ON "DealEngineSearchAlert"
    FOR SELECT USING (auth.uid()::text = "userId");

CREATE POLICY "deal_alerts_insert" ON "DealEngineSearchAlert"
    FOR INSERT WITH CHECK (auth.uid()::text = "userId");

CREATE POLICY "deal_alerts_update" ON "DealEngineSearchAlert"
    FOR UPDATE USING (auth.uid()::text = "userId");

CREATE POLICY "deal_alerts_delete" ON "DealEngineSearchAlert"
    FOR DELETE USING (auth.uid()::text = "userId");

-- Search logs
CREATE POLICY "deal_search_log_insert" ON "DealEngineSearchLog"
    FOR INSERT WITH CHECK (auth.uid()::text = "userId");

CREATE POLICY "deal_search_log_select" ON "DealEngineSearchLog"
    FOR SELECT USING (auth.uid()::text = "userId");
