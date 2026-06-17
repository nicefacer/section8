-- ============================================================
-- V2 Sprint 3 Migration: Deal Review Pipeline
-- Date: 2026-06-15
-- Roadmap: Phase 1.1 + 1.3 (Deal Review Associate + Auto-scoring)
-- ============================================================
--
-- Adds:
--   • UserRole.ASSOCIATE_REVIEWER  (dedicated deal-review staff)
--   • DealReviewStatus enum
--   • DealReviewDecision enum
--   • DealReviewCriterion enum
--   • DealReviewMediaSlot enum
--   • DealReviewEventType enum
--   • PropertyCondition enum (used as a normalized lookup)
--   • Table: PHAData                 — Public Housing Authority lookup data
--   • Table: DealReview              — main pipeline row
--   • Table: DealReviewMedia         — photos + videos uploaded by student
--   • Table: DealReviewEvent         — audit log
--   • Module.recommendsForCriterion  — admin-configurable course recommendations
--
-- All idempotent.
-- ============================================================

-- ============================================================
-- 1) Extend UserRole enum with ASSOCIATE_REVIEWER
-- ============================================================

DO $$ BEGIN
  ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'ASSOCIATE_REVIEWER';
EXCEPTION WHEN undefined_object THEN
  -- Fallback path: if UserRole was created as TEXT (legacy installs), no-op.
  NULL;
END $$;

-- ============================================================
-- 2) Enums
-- ============================================================

DO $$ BEGIN
  CREATE TYPE "DealReviewStatus" AS ENUM (
    'DRAFT',                -- student is still uploading media
    'SUBMITTED',            -- media complete, awaiting auto-score
    'AUTO_SCORED',           -- auto-score finished, awaiting routing
    'AUTO_APPROVED',         -- score >= 75, no human review needed
    'AUTO_REJECTED',         -- score <= 50
    'NEEDS_HUMAN',          -- 50 < score < 75, awaiting associate
    'CLAIMED',              -- associate claimed it
    'IN_REVIEW',            -- associate actively writing feedback
    'DECIDED',              -- associate submitted decision
    'NEEDS_REVISION',       -- bounced back to student to fix issues (no quota cost)
    'WITHDRAWN'             -- student cancelled
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "DealReviewDecision" AS ENUM (
    'PURSUE',
    'CAUTION',
    'REJECT',
    'REVISION_REQUESTED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "DealReviewCriterion" AS ENUM (
    'LOCATION',
    'CASH_FLOW',
    'CONDITION',
    'WAITLIST'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "DealReviewMediaSlot" AS ENUM (
    'EXTERIOR_FRONT',
    'EXTERIOR_BACK',
    'KITCHEN',
    'BATHROOM',
    'ELECTRICAL_PANEL',
    'WALKTHROUGH_VIDEO',
    'EXTRA_PHOTO'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "DealReviewEventType" AS ENUM (
    'CREATED',
    'MEDIA_UPLOADED',
    'AUTO_SCORED',
    'ROUTED_TO_HUMAN',
    'CLAIMED',
    'RELEASED',
    'DECISION_SUBMITTED',
    'REVISION_REQUESTED',
    'REVISION_RESUBMITTED',
    'WITHDRAWN',
    'SLA_WARN_36H',
    'SLA_BREACH_48H',
    'NOTE'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "PropertyConditionGrade" AS ENUM ('EXCELLENT', 'GOOD', 'FAIR', 'POOR');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 3) PHAData — Public Housing Authority lookup table
-- ============================================================

CREATE TABLE IF NOT EXISTS "PHAData" (
  "id"                      TEXT PRIMARY KEY,
  "phaName"                 TEXT NOT NULL,
  "phaCode"                 TEXT,                -- HUD PHA code (e.g. NJ002)
  "state"                   TEXT NOT NULL,
  "city"                    TEXT,
  "zipCodes"                TEXT[],              -- array of ZIPs this PHA covers
  "voucherDemandScore"      INTEGER NOT NULL DEFAULT 5,    -- 1-10, 10 = highest demand
  "waitlistMonths"          INTEGER,             -- average waitlist length in months
  "paymentStandardLowPct"   INTEGER NOT NULL DEFAULT 90,   -- e.g. 90% of FMR
  "paymentStandardHighPct"  INTEGER NOT NULL DEFAULT 110,  -- e.g. 110% of FMR
  "fmrYear"                 INTEGER,
  "notes"                   TEXT,
  "lastUpdated"             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "createdAt"               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt"               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_pha_data_state" ON "PHAData" ("state");
CREATE INDEX IF NOT EXISTS "idx_pha_data_city"  ON "PHAData" ("city");
CREATE INDEX IF NOT EXISTS "idx_pha_data_zips"  ON "PHAData" USING GIN ("zipCodes");

ALTER TABLE "PHAData" ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "service_role_pha_data" ON "PHAData" FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER "trg_pha_data_updated_at"
    BEFORE UPDATE ON "PHAData"
    FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 4) Module.recommendsForCriterion — admin-configurable rec mapping
-- A module can be recommended to students whose deal scored low on a specific criterion.
-- ============================================================

ALTER TABLE "Module"
  ADD COLUMN IF NOT EXISTS "recommendsForCriterion" "DealReviewCriterion";

CREATE INDEX IF NOT EXISTS "idx_module_recommends_for"
  ON "Module" ("recommendsForCriterion");

-- ============================================================
-- 5) DealReview — main pipeline row
-- ============================================================

CREATE TABLE IF NOT EXISTS "DealReview" (
  "id"                       TEXT PRIMARY KEY,
  "userId"                   TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "status"                   "DealReviewStatus" NOT NULL DEFAULT 'DRAFT',

  -- Property snapshot
  "propertyAddress"          TEXT NOT NULL,
  "city"                     TEXT NOT NULL,
  "state"                    TEXT NOT NULL,
  "zipCode"                  TEXT,
  "askingPrice"              NUMERIC(12, 2),
  "estimatedRehab"           NUMERIC(12, 2),
  "estimatedFmr"             NUMERIC(10, 2),     -- monthly
  "propertyType"             TEXT,
  "bedrooms"                 INTEGER,
  "bathrooms"                NUMERIC(4, 1),
  "squareFootage"            INTEGER,
  "yearBuilt"                INTEGER,
  "currentCondition"         "PropertyConditionGrade",
  "additionalNotes"          TEXT,

  -- 47-point HUD checklist (stored as jsonb of { itemId: boolean })
  "conditionChecklist"       JSONB,

  -- Auto-scoring
  "locationScore"            INTEGER,            -- 0-10 (weighted 30%)
  "cashFlowScore"            INTEGER,            -- 0-10 (weighted 40%)
  "conditionScore"           INTEGER,            -- 0-10 (weighted 20%)
  "waitlistScore"            INTEGER,            -- 0-10 (weighted 10%)
  "autoScore"                INTEGER,            -- 0-100 final
  "autoScoreReasons"         JSONB,              -- structured reasons per criterion
  "calculatedMetrics"        JSONB,              -- output of calculateProfitability()

  -- PHA snapshot at submission time (cached for fairness if data changes later)
  "phaDataId"                TEXT REFERENCES "PHAData"("id") ON DELETE SET NULL,
  "phaSnapshot"              JSONB,

  -- Human review
  "assigneeId"               TEXT REFERENCES "User"("id") ON DELETE SET NULL,
  "claimedAt"                TIMESTAMPTZ,
  "reviewStartedAt"          TIMESTAMPTZ,
  "decision"                 "DealReviewDecision",
  "decisionFeedback"         TEXT,
  "decisionRationale"        JSONB,              -- structured per-criterion comments
  "decisionSubmittedAt"      TIMESTAMPTZ,
  "humanScore"               INTEGER,            -- associate's override / refinement

  -- SLA timing
  "slaDeadline"              TIMESTAMPTZ,        -- now() + 48h on routed-to-human
  "slaWarnedAt"              TIMESTAMPTZ,        -- when 36h warn fired
  "slaBreachedAt"            TIMESTAMPTZ,        -- when 48h breach fired

  -- Quota accounting
  "billedQuotaPeriod"        TEXT,               -- 'YYYY-MM' that this submission was charged to (null = revision, no charge)
  "quotaConsumed"            BOOLEAN NOT NULL DEFAULT FALSE,

  -- Revisions
  "revisionParentId"         TEXT REFERENCES "DealReview"("id") ON DELETE SET NULL,
  "revisionDeadline"         TIMESTAMPTZ,        -- when student must resubmit by

  "createdAt"                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt"                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_deal_review_user"        ON "DealReview" ("userId");
CREATE INDEX IF NOT EXISTS "idx_deal_review_status"      ON "DealReview" ("status");
CREATE INDEX IF NOT EXISTS "idx_deal_review_assignee"    ON "DealReview" ("assigneeId");
CREATE INDEX IF NOT EXISTS "idx_deal_review_sla"         ON "DealReview" ("slaDeadline");
CREATE INDEX IF NOT EXISTS "idx_deal_review_quota_period" ON "DealReview" ("userId", "billedQuotaPeriod");
CREATE INDEX IF NOT EXISTS "idx_deal_review_created"     ON "DealReview" ("createdAt" DESC);

ALTER TABLE "DealReview" ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "service_role_deal_review" ON "DealReview" FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "deal_review_owner_read" ON "DealReview"
    FOR SELECT USING (auth.uid()::text = "userId");
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TRIGGER "trg_deal_review_updated_at"
    BEFORE UPDATE ON "DealReview"
    FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 6) DealReviewMedia — photos + videos
-- ============================================================

CREATE TABLE IF NOT EXISTS "DealReviewMedia" (
  "id"             TEXT PRIMARY KEY,
  "dealReviewId"   TEXT NOT NULL REFERENCES "DealReview"("id") ON DELETE CASCADE,
  "slot"           "DealReviewMediaSlot" NOT NULL,
  "fileUrl"        TEXT NOT NULL,
  "cloudKey"       TEXT,                       -- S3 key for deletion
  "fileName"       TEXT NOT NULL,
  "fileSize"       INTEGER NOT NULL,
  "mimeType"       TEXT NOT NULL,
  "width"          INTEGER,
  "height"         INTEGER,
  "durationSec"    INTEGER,                     -- video only
  "uploadedAt"     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_deal_review_media_review" ON "DealReviewMedia" ("dealReviewId");
CREATE INDEX IF NOT EXISTS "idx_deal_review_media_slot"   ON "DealReviewMedia" ("slot");

ALTER TABLE "DealReviewMedia" ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "service_role_deal_review_media" ON "DealReviewMedia" FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 7) DealReviewEvent — audit log
-- ============================================================

CREATE TABLE IF NOT EXISTS "DealReviewEvent" (
  "id"             TEXT PRIMARY KEY,
  "dealReviewId"   TEXT NOT NULL REFERENCES "DealReview"("id") ON DELETE CASCADE,
  "actorUserId"    TEXT REFERENCES "User"("id") ON DELETE SET NULL,
  "eventType"      "DealReviewEventType" NOT NULL,
  "fromStatus"     "DealReviewStatus",
  "toStatus"       "DealReviewStatus",
  "metadata"       JSONB,
  "createdAt"      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "idx_dr_event_review"   ON "DealReviewEvent" ("dealReviewId");
CREATE INDEX IF NOT EXISTS "idx_dr_event_created"  ON "DealReviewEvent" ("createdAt" DESC);
CREATE INDEX IF NOT EXISTS "idx_dr_event_type"     ON "DealReviewEvent" ("eventType");

ALTER TABLE "DealReviewEvent" ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "service_role_dr_event" ON "DealReviewEvent" FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ============================================================
-- 8) Seed Module.recommendsForCriterion (best-effort)
-- We don't know the user's exact module IDs, but if they follow the
-- common naming convention (Market Selection / Deal Analysis / Property
-- Condition / Working with PHAs), we can wire defaults. Admin can override
-- in the UI later.
-- ============================================================

UPDATE "Module"
SET "recommendsForCriterion" = 'LOCATION'
WHERE "recommendsForCriterion" IS NULL
  AND ("title" ILIKE '%market%' OR "title" ILIKE '%location%');

UPDATE "Module"
SET "recommendsForCriterion" = 'CASH_FLOW'
WHERE "recommendsForCriterion" IS NULL
  AND ("title" ILIKE '%deal analy%' OR "title" ILIKE '%cash flow%' OR "title" ILIKE '%calculator%');

UPDATE "Module"
SET "recommendsForCriterion" = 'CONDITION'
WHERE "recommendsForCriterion" IS NULL
  AND ("title" ILIKE '%condition%' OR "title" ILIKE '%inspection%' OR "title" ILIKE '%hqs%' OR "title" ILIKE '%hud inspection%');

UPDATE "Module"
SET "recommendsForCriterion" = 'WAITLIST'
WHERE "recommendsForCriterion" IS NULL
  AND ("title" ILIKE '%pha%' OR "title" ILIKE '%housing authority%' OR "title" ILIKE '%voucher%');

-- ============================================================
-- 9) Seed PHAData with top markets (illustrative — admin will refresh
-- via /admin/pha-data CSV import). Idempotent via ON CONFLICT.
-- ============================================================

INSERT INTO "PHAData" ("id", "phaName", "phaCode", "state", "city", "zipCodes", "voucherDemandScore", "waitlistMonths", "paymentStandardLowPct", "paymentStandardHighPct", "fmrYear")
VALUES
  ('pha_oh_cleveland',  'Cuyahoga Metropolitan Housing Authority', 'OH004', 'OH', 'Cleveland',     ARRAY['44101','44102','44103','44104','44105','44106','44109','44113','44114','44115','44119','44120','44128'], 9, 8,  100, 110, 2026),
  ('pha_oh_columbus',   'Columbus Metropolitan Housing Authority', 'OH001', 'OH', 'Columbus',      ARRAY['43201','43202','43203','43204','43205','43206','43211','43215','43219','43223','43227'], 8, 12, 95,  110, 2026),
  ('pha_oh_cincinnati', 'Cincinnati Metropolitan Housing Authority','OH003', 'OH', 'Cincinnati',    ARRAY['45202','45203','45204','45205','45206','45207','45208','45211','45213','45219','45225','45229'], 8, 14, 95,  105, 2026),
  ('pha_mi_detroit',    'Detroit Housing Commission',              'MI001', 'MI', 'Detroit',       ARRAY['48201','48202','48203','48204','48205','48206','48207','48208','48210','48211','48213','48214','48219','48223','48227','48235'], 9, 24, 100, 110, 2026),
  ('pha_pa_philadelphia','Philadelphia Housing Authority',         'PA002', 'PA', 'Philadelphia',  ARRAY['19101','19102','19103','19104','19121','19122','19123','19130','19131','19132','19133','19134','19139','19140','19141','19142','19143','19146','19151'], 9, 36, 100, 110, 2026),
  ('pha_pa_pittsburgh', 'Allegheny County Housing Authority',      'PA009', 'PA', 'Pittsburgh',    ARRAY['15201','15203','15204','15206','15207','15208','15210','15212','15213','15214','15216','15219','15221','15224','15226','15227','15235'], 7, 18, 90,  110, 2026),
  ('pha_md_baltimore',  'Housing Authority of Baltimore City',     'MD002', 'MD', 'Baltimore',     ARRAY['21201','21202','21205','21206','21207','21209','21211','21212','21213','21214','21215','21216','21217','21218','21223','21224','21225','21229','21230','21231','21239'], 8, 30, 95,  110, 2026),
  ('pha_tn_memphis',    'Memphis Housing Authority',               'TN006', 'TN', 'Memphis',       ARRAY['38103','38104','38105','38106','38107','38108','38109','38111','38112','38114','38115','38116','38117','38118','38122','38127','38128','38133','38134','38141'], 9, 12, 100, 110, 2026),
  ('pha_tn_nashville',  'Metropolitan Development & Housing Agency','TN001', 'TN', 'Nashville',    ARRAY['37201','37203','37204','37205','37206','37207','37208','37209','37210','37211','37212','37213','37214','37215','37216','37217','37218','37219','37221','37228'], 7, 20, 95,  105, 2026),
  ('pha_al_birmingham', 'Housing Authority of the Birmingham District','AL001', 'AL', 'Birmingham',ARRAY['35201','35203','35204','35205','35206','35207','35208','35209','35210','35211','35212','35213','35214','35215','35216','35217','35218','35221','35222','35224','35226','35228','35234','35235'], 8, 10, 100, 110, 2026),
  ('pha_ga_atlanta',    'Atlanta Housing Authority',               'GA006', 'GA', 'Atlanta',       ARRAY['30303','30305','30306','30307','30308','30309','30310','30311','30312','30313','30314','30315','30316','30317','30318','30319','30324','30326','30327','30331','30354'], 8, 20, 100, 110, 2026),
  ('pha_in_indianapolis','Indianapolis Housing Agency',            'IN003', 'IN', 'Indianapolis',  ARRAY['46201','46202','46203','46204','46205','46208','46214','46217','46218','46219','46220','46221','46222','46224','46225','46226','46227','46228','46229','46235','46236','46237','46239','46241','46254','46260'], 7, 14, 95,  110, 2026),
  ('pha_il_chicago',    'Chicago Housing Authority',               'IL002', 'IL', 'Chicago',       ARRAY['60601','60602','60605','60607','60608','60609','60610','60611','60612','60615','60616','60617','60619','60620','60621','60622','60623','60624','60625','60626','60628','60629','60631','60632','60634','60636','60637','60638','60639','60640','60641','60642','60643','60644','60645','60647','60649','60651','60652','60653','60655','60657','60659','60660','60661'], 9, 36, 100, 110, 2026),
  ('pha_ca_oakland',    'Oakland Housing Authority',               'CA011', 'CA', 'Oakland',       ARRAY['94601','94602','94603','94605','94606','94607','94608','94609','94610','94611','94612','94613','94618','94619','94621'], 9, 60, 100, 110, 2026),
  ('pha_tx_houston',    'Houston Housing Authority',               'TX005', 'TX', 'Houston',       ARRAY['77001','77002','77003','77004','77006','77007','77008','77009','77011','77012','77013','77015','77016','77017','77019','77020','77021','77022','77023','77026','77027','77029','77030','77033','77035','77036','77039','77040','77041','77042','77044','77045','77047','77048','77051','77053','77054','77056','77057','77063','77064','77065','77071','77072','77073','77074','77075','77076','77077','77078','77079','77080','77081','77082','77083','77084','77085','77086','77087','77088','77089','77090','77091','77092','77093','77094','77095','77096','77098','77099'], 7, 18, 95,  105, 2026),
  ('pha_tx_dallas',     'Dallas Housing Authority',                'TX002', 'TX', 'Dallas',        ARRAY['75201','75202','75203','75204','75205','75206','75207','75208','75209','75210','75211','75212','75214','75215','75216','75217','75218','75219','75220','75223','75224','75225','75226','75227','75228','75229','75230','75231','75232','75233','75234','75235','75236','75237','75238','75240','75241','75243','75244','75246','75247','75248','75249','75251','75252','75253','75254'], 7, 16, 95,  110, 2026),
  ('pha_mo_kansascity', 'Housing Authority of Kansas City',        'MO005', 'MO', 'Kansas City',   ARRAY['64101','64102','64105','64106','64108','64109','64110','64111','64112','64113','64114','64116','64117','64118','64119','64120','64123','64124','64125','64126','64127','64128','64129','64130','64131','64132','64133','64134','64136','64137','64138','64139','64141','64145','64146','64147','64149','64151','64152','64153','64154','64155','64156','64157','64158','64161','64164','64165','64166','64167','64168'], 7, 14, 95,  110, 2026),
  ('pha_mo_stlouis',    'St. Louis Housing Authority',             'MO007', 'MO', 'Saint Louis',   ARRAY['63101','63102','63103','63104','63106','63107','63108','63109','63110','63111','63112','63113','63115','63116','63118','63139','63147'], 8, 18, 100, 110, 2026),
  ('pha_va_richmond',   'Richmond Redevelopment & Housing Authority','VA002','VA','Richmond',      ARRAY['23219','23220','23221','23222','23223','23224','23225','23226','23227','23228','23229','23230','23231','23234','23235','23236','23238','23250'], 7, 12, 95,  110, 2026),
  ('pha_la_neworleans', 'Housing Authority of New Orleans',        'LA001', 'LA', 'New Orleans',   ARRAY['70112','70113','70114','70115','70116','70117','70118','70119','70122','70124','70125','70126','70127','70128','70129','70130','70131'], 8, 30, 100, 110, 2026),
  ('pha_fl_jacksonville','Jacksonville Housing Authority',         'FL004', 'FL', 'Jacksonville',  ARRAY['32202','32204','32205','32206','32207','32208','32209','32210','32211','32212','32214','32216','32217','32218','32219','32220','32221','32222','32223','32224','32225','32226','32227','32233','32244','32246','32250','32254','32256','32257','32258','32259','32266','32277'], 7, 16, 95,  110, 2026),
  ('pha_fl_miami',      'Miami-Dade Public Housing & Community Development','FL003','FL','Miami', ARRAY['33125','33126','33127','33128','33130','33131','33132','33133','33135','33136','33137','33138','33139','33140','33141','33142','33144','33145','33146','33147','33149','33150','33155','33156','33157','33158','33161','33162','33165','33166','33167','33168','33169','33170','33172','33173','33174','33175','33176','33177','33178','33179','33180','33181','33182','33183','33184','33185','33186','33187','33189','33193','33194','33196'], 8, 30, 100, 110, 2026),
  ('pha_az_phoenix',    'City of Phoenix Housing Department',      'AZ001', 'AZ', 'Phoenix',       ARRAY['85001','85003','85004','85006','85007','85008','85009','85013','85014','85015','85016','85017','85018','85019','85020','85021','85022','85023','85024','85027','85028','85029','85031','85032','85033','85034','85035','85037','85040','85041','85042','85043','85044','85045','85048','85050','85051','85053','85054','85083','85085','85086','85087'], 7, 24, 95,  110, 2026),
  ('pha_co_denver',     'Denver Housing Authority',                'CO001', 'CO', 'Denver',        ARRAY['80202','80203','80204','80205','80206','80207','80209','80210','80211','80212','80214','80216','80218','80219','80220','80221','80222','80223','80224','80226','80227','80229','80230','80231','80232','80235','80236','80237','80238','80239','80246','80247','80249','80264'], 8, 30, 100, 110, 2026),
  ('pha_or_portland',   'Home Forward (Portland)',                 'OR001', 'OR', 'Portland',      ARRAY['97201','97202','97203','97204','97205','97206','97208','97209','97210','97211','97212','97213','97214','97215','97216','97217','97218','97219','97220','97221','97222','97223','97225','97227','97229','97230','97231','97232','97233','97236','97239','97266'], 8, 36, 100, 110, 2026),
  ('pha_wa_seattle',    'Seattle Housing Authority',               'WA001', 'WA', 'Seattle',       ARRAY['98101','98102','98103','98104','98105','98106','98107','98108','98109','98112','98115','98116','98117','98118','98119','98121','98122','98125','98126','98133','98134','98136','98144','98146','98154','98164','98174','98177','98178','98195','98199'], 9, 48, 100, 110, 2026)
ON CONFLICT ("id") DO NOTHING;

-- ============================================================
-- Done.
-- ============================================================
