-- =============================================
-- Add zipCode column to PageVisit for geo-targeting
-- =============================================
-- The country, region, city columns already exist.
-- We just need to add zipCode.

ALTER TABLE "PageVisit" ADD COLUMN IF NOT EXISTS "zipCode" TEXT;

-- Add index for geo queries
CREATE INDEX IF NOT EXISTS "idx_pagevisit_country" ON "PageVisit"("country");
CREATE INDEX IF NOT EXISTS "idx_pagevisit_region" ON "PageVisit"("region");
CREATE INDEX IF NOT EXISTS "idx_pagevisit_zipcode" ON "PageVisit"("zipCode");
