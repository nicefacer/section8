-- =============================================
-- Bulletproof Attribution Migration
-- Adds `tid` (server-generated tracking token) for deterministic gclid→purchase mapping
-- that survives Whop URL stripping, incognito, and internal navigation.
--
-- Safe to run multiple times.
-- =============================================

-- 1. Add `tid` column (server-generated token set in httpOnly cookie)
ALTER TABLE "AttributionMap"
    ADD COLUMN IF NOT EXISTS "tid" TEXT;

-- 2. Unique index for O(1) lookup from webhook (primary attribution key)
CREATE UNIQUE INDEX IF NOT EXISTS "idx_attribution_tid_unique"
    ON "AttributionMap"("tid")
    WHERE "tid" IS NOT NULL;

-- 3. Add `landingPageVisit` timestamp if not already present
--    (already in add-attribution-tracking.sql but IF NOT EXISTS guard)
ALTER TABLE "AttributionMap"
    ADD COLUMN IF NOT EXISTS "landingPageVisit" TIMESTAMP WITH TIME ZONE;

-- 4. Add `whopOrderId` column for storing the canonical Whop payment/order ID
--    (used as transaction_id for Google Ads deduplication)
ALTER TABLE "AttributionMap"
    ADD COLUMN IF NOT EXISTS "whopOrderId" TEXT;

CREATE INDEX IF NOT EXISTS "idx_attribution_whop_order_id"
    ON "AttributionMap"("whopOrderId")
    WHERE "whopOrderId" IS NOT NULL;

-- 5. Document the column purposes
COMMENT ON COLUMN "AttributionMap"."tid" IS
    'Server-generated tracking token (httpOnly cookie s8_tid). Primary key for matching Whop webhook to gclid.';

COMMENT ON COLUMN "AttributionMap"."whopOrderId" IS
    'Whop payment/order ID set by webhook after successful purchase. Used as transaction_id for Google Ads conversion deduplication between server-side Measurement Protocol and client-side gtag.';
