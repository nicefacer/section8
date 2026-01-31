-- Add contact information fields to User table
-- Run this migration to enable phone, address, and zipCode for user profiles

-- Add phone column
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "phone" TEXT;

-- Add address column
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "address" TEXT;

-- Add zipCode column  
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "zipCode" TEXT;

-- Add indexes for potential searching
CREATE INDEX IF NOT EXISTS "User_phone_idx" ON "User" ("phone");
CREATE INDEX IF NOT EXISTS "User_zipCode_idx" ON "User" ("zipCode");

-- Grant permissions (if needed based on your RLS setup)
-- The existing RLS policies should automatically apply to these new columns
