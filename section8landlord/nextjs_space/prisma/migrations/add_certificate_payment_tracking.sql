-- Migration to update Certificate model with payment and activation tracking
-- Run this migration after updating the Prisma schema

-- Add new columns to Certificate table
ALTER TABLE "Certificate" 
ADD COLUMN IF NOT EXISTS "hasPaid" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "paymentDate" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "paymentAmount" DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS "paymentMethod" TEXT,
ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "activatedBy" TEXT,
ADD COLUMN IF NOT EXISTS "activatedAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "verificationCode" TEXT,
ADD COLUMN IF NOT EXISTS "downloadCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS "lastDownloaded" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Create unique index on verificationCode
CREATE UNIQUE INDEX IF NOT EXISTS "Certificate_verificationCode_key" ON "Certificate"("verificationCode");

-- Update existing certificates with verification codes
UPDATE "Certificate" 
SET "verificationCode" = gen_random_uuid()::text
WHERE "verificationCode" IS NULL;

-- Make verificationCode NOT NULL after populating
ALTER TABLE "Certificate" 
ALTER COLUMN "verificationCode" SET NOT NULL;
