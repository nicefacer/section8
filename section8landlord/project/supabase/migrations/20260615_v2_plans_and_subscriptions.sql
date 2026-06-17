-- ============================================================
-- V2 Migration: Plans & Subscriptions
-- Roadmap: Phase 0.2 (Recurring Revenue Tiers)
-- Date: 2026-06-15
-- ============================================================
--
-- Adds:
--   • PlanSlug enum (FREE, STANDARD, STANDARD_3X, PRO, ELITE)
--   • SubscriptionStatus enum
--   • Plan table (catalog of available plans)
--   • Subscription table (one active per user)
--   • SubscriptionEvent table (audit log)
--   • User.activePlan, User.activeSubscriptionId
--   • Reconciliation: ensure User columns the code already writes exist
--     (hasPaid, paidAt, paymentAmount, paymentReference, serialId,
--      mustChangePassword) — idempotent ADD COLUMN IF NOT EXISTS.
--
-- This migration is safe to run multiple times.
-- ============================================================

-- ============================================================
-- 1) Enums
-- ============================================================

DO $$ BEGIN
  CREATE TYPE "PlanSlug" AS ENUM ('FREE', 'STANDARD', 'STANDARD_3X', 'PRO', 'ELITE');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "BillingCadence" AS ENUM ('free', 'one_time', 'installment_3x', 'monthly', 'annual');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "SubscriptionStatus" AS ENUM (
    'TRIALING',
    'ACTIVE',
    'PAST_DUE',
    'CANCELLED',
    'EXPIRED',
    'PENDING'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "SubscriptionEventType" AS ENUM (
    'CREATED',
    'ACTIVATED',
    'RENEWED',
    'PAYMENT_FAILED',
    'CANCELLED',
    'REACTIVATED',
    'EXPIRED',
    'UPGRADED',
    'DOWNGRADED',
    'GRANT_MANUAL'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- 2) User column reconciliation (idempotent)
-- These columns are referenced by code (webhooks, dashboard,
-- auth-options) but were never committed in SQL migrations.
-- ============================================================

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "hasPaid"             BOOLEAN     NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS "paidAt"              TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "paymentAmount"       NUMERIC(10, 2),
  ADD COLUMN IF NOT EXISTS "paymentReference"    TEXT,
  ADD COLUMN IF NOT EXISTS "serialId"            TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS "mustChangePassword"  BOOLEAN     NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS "activePlan"          "PlanSlug",
  ADD COLUMN IF NOT EXISTS "activeSubscriptionId" TEXT;

-- ============================================================
-- 3) Plan table (static catalog)
-- ============================================================

CREATE TABLE IF NOT EXISTS "Plan" (
  "id"           TEXT PRIMARY KEY,
  "slug"         "PlanSlug" UNIQUE NOT NULL,
  "name"         TEXT NOT NULL,
  "description"  TEXT,
  "priceCents"   INTEGER NOT NULL,             -- store in cents
  "cadence"      "BillingCadence" NOT NULL,
  "isActive"     BOOLEAN NOT NULL DEFAULT TRUE,
  "whopProductId" TEXT,                        -- nullable for FREE
  "createdAt"    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt"    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_plan_slug" ON "Plan" ("slug");
CREATE INDEX IF NOT EXISTS "idx_plan_whop_product" ON "Plan" ("whopProductId");

-- Seed default plan rows (idempotent via ON CONFLICT)
INSERT INTO "Plan" ("id", "slug", "name", "description", "priceCents", "cadence")
VALUES
  ('plan_free',         'FREE',         'Free',                  'Module 1 + Deal Calculator preview',                         0,      'free'),
  ('plan_standard',     'STANDARD',     'Standard',              'Full course + all tools (one-time payment)',                 199700, 'one_time'),
  ('plan_standard_3x',  'STANDARD_3X',  'Standard (3 Payments)', 'Standard split into 3 monthly payments of $697',             69700,  'installment_3x'),
  ('plan_pro',          'PRO',          'Pro Monthly',           'Standard + deal reviews + community + monthly market updates', 9700,  'monthly'),
  ('plan_elite',        'ELITE',        'Elite Annual',          'Pro features prepaid annually (save $167/yr)',               99700,  'annual')
ON CONFLICT ("slug") DO UPDATE
  SET "name" = EXCLUDED."name",
      "description" = EXCLUDED."description",
      "priceCents" = EXCLUDED."priceCents",
      "cadence" = EXCLUDED."cadence",
      "updatedAt" = NOW();

-- ============================================================
-- 4) Subscription table (one row per user-plan)
-- Note: a user can have multiple historical Subscription rows
-- but only one is "active" (referenced via User.activeSubscriptionId).
-- ============================================================

CREATE TABLE IF NOT EXISTS "Subscription" (
  "id"                    TEXT PRIMARY KEY,
  "userId"                TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "planSlug"              "PlanSlug" NOT NULL,
  "status"                "SubscriptionStatus" NOT NULL DEFAULT 'PENDING',
  "whopMembershipId"      TEXT,                  -- Whop membership / payment ID
  "whopProductId"         TEXT,
  "lastPaymentReference"  TEXT,
  "lastPaymentAmountCents" INTEGER,
  "currentPeriodStart"    TIMESTAMPTZ,
  "currentPeriodEnd"      TIMESTAMPTZ,           -- when access expires (or next bill date)
  "cancelAt"              TIMESTAMPTZ,           -- scheduled cancellation
  "cancelledAt"           TIMESTAMPTZ,
  "trialEndsAt"           TIMESTAMPTZ,
  "installmentNumber"     INTEGER,               -- for STANDARD_3X (1, 2, or 3)
  "installmentTotal"      INTEGER,               -- 3 for STANDARD_3X
  "metadata"              JSONB,
  "createdAt"             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt"             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_subscription_user"      ON "Subscription" ("userId");
CREATE INDEX IF NOT EXISTS "idx_subscription_status"    ON "Subscription" ("status");
CREATE INDEX IF NOT EXISTS "idx_subscription_plan"      ON "Subscription" ("planSlug");
CREATE INDEX IF NOT EXISTS "idx_subscription_whop_mem"  ON "Subscription" ("whopMembershipId");
CREATE INDEX IF NOT EXISTS "idx_subscription_period_end" ON "Subscription" ("currentPeriodEnd");

-- ============================================================
-- 5) SubscriptionEvent table (audit log)
-- ============================================================

CREATE TABLE IF NOT EXISTS "SubscriptionEvent" (
  "id"             TEXT PRIMARY KEY,
  "subscriptionId" TEXT NOT NULL REFERENCES "Subscription"("id") ON DELETE CASCADE,
  "userId"         TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "eventType"      "SubscriptionEventType" NOT NULL,
  "fromPlanSlug"   "PlanSlug",
  "toPlanSlug"     "PlanSlug",
  "amountCents"    INTEGER,
  "source"         TEXT,        -- 'whop' | 'admin' | 'system' | 'cron'
  "notes"          TEXT,
  "metadata"       JSONB,
  "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_subevent_user"  ON "SubscriptionEvent" ("userId");
CREATE INDEX IF NOT EXISTS "idx_subevent_sub"   ON "SubscriptionEvent" ("subscriptionId");
CREATE INDEX IF NOT EXISTS "idx_subevent_type"  ON "SubscriptionEvent" ("eventType");
CREATE INDEX IF NOT EXISTS "idx_subevent_created" ON "SubscriptionEvent" ("createdAt" DESC);

-- ============================================================
-- 6) Foreign key from User.activeSubscriptionId → Subscription.id
-- Added separately so the column-add above is order-independent.
-- ============================================================

DO $$ BEGIN
  ALTER TABLE "User"
    ADD CONSTRAINT "fk_user_active_subscription"
    FOREIGN KEY ("activeSubscriptionId")
    REFERENCES "Subscription"("id")
    ON DELETE SET NULL;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN invalid_foreign_key THEN NULL;
END $$;

-- ============================================================
-- 7) Backfill: existing paying users → STANDARD plan, no subscription row
-- Per business decision (2026-06-15): existing $997 students are
-- grandfathered as-is. We tag them with activePlan='STANDARD' so the
-- new dashboard router knows which experience to serve them.
-- ============================================================

UPDATE "User"
SET "activePlan" = 'STANDARD'
WHERE "hasPaid" = TRUE
  AND "activePlan" IS NULL;

-- Users without payment → FREE
UPDATE "User"
SET "activePlan" = 'FREE'
WHERE "activePlan" IS NULL;

-- ============================================================
-- 8) RLS hygiene (mirror existing patterns)
-- ============================================================

ALTER TABLE "Plan"               ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Subscription"       ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SubscriptionEvent"  ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS automatically; these policies cover
-- the (rare) case where the anon key reads these tables.
DO $$ BEGIN
  CREATE POLICY "plans_readable_by_anon" ON "Plan"
    FOR SELECT USING ("isActive" = TRUE);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "subscription_owner_read" ON "Subscription"
    FOR SELECT USING (auth.uid()::text = "userId");
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "subevent_owner_read" ON "SubscriptionEvent"
    FOR SELECT USING (auth.uid()::text = "userId");
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 9) updatedAt trigger (consistent with other tables)
-- ============================================================

CREATE OR REPLACE FUNCTION "set_updated_at"() RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  CREATE TRIGGER "trg_plan_updated_at"
    BEFORE UPDATE ON "Plan"
    FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER "trg_subscription_updated_at"
    BEFORE UPDATE ON "Subscription"
    FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- Done.
-- ============================================================
