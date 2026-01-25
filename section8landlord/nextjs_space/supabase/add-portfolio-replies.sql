-- Migration: Add PortfolioReply table for conversation-based review system
-- Run this in Supabase SQL Editor

-- Create PortfolioReply table
CREATE TABLE IF NOT EXISTS "PortfolioReply" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "submissionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isAdminReply" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT "PortfolioReply_submissionId_fkey" FOREIGN KEY ("submissionId") 
        REFERENCES "PortfolioSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PortfolioReply_userId_fkey" FOREIGN KEY ("userId") 
        REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create PortfolioReplyFile table for file attachments on replies
CREATE TABLE IF NOT EXISTS "PortfolioReplyFile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "replyId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT "PortfolioReplyFile_replyId_fkey" FOREIGN KEY ("replyId") 
        REFERENCES "PortfolioReply"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS "PortfolioReply_submissionId_idx" ON "PortfolioReply"("submissionId");
CREATE INDEX IF NOT EXISTS "PortfolioReply_userId_idx" ON "PortfolioReply"("userId");
CREATE INDEX IF NOT EXISTS "PortfolioReplyFile_replyId_idx" ON "PortfolioReplyFile"("replyId");

-- Enable RLS
ALTER TABLE "PortfolioReply" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PortfolioReplyFile" ENABLE ROW LEVEL SECURITY;

-- RLS Policies for PortfolioReply
CREATE POLICY "Users can view replies on their submissions" ON "PortfolioReply"
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM "PortfolioSubmission" ps 
            WHERE ps.id = "submissionId" AND ps."userId" = auth.uid()::text
        )
    );

CREATE POLICY "Admins can view all replies" ON "PortfolioReply"
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM "User" u 
            WHERE u.id = auth.uid()::text AND u.role IN ('ADMIN', 'INSTRUCTOR')
        )
    );

CREATE POLICY "Users can create replies on their submissions" ON "PortfolioReply"
    FOR INSERT WITH CHECK (
        "userId" = auth.uid()::text AND
        EXISTS (
            SELECT 1 FROM "PortfolioSubmission" ps 
            WHERE ps.id = "submissionId" AND ps."userId" = auth.uid()::text
        )
    );

CREATE POLICY "Admins can create replies" ON "PortfolioReply"
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM "User" u 
            WHERE u.id = auth.uid()::text AND u.role IN ('ADMIN', 'INSTRUCTOR')
        )
    );

-- RLS Policies for PortfolioReplyFile (similar pattern)
CREATE POLICY "Users can view files on replies they can see" ON "PortfolioReplyFile"
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM "PortfolioReply" pr
            JOIN "PortfolioSubmission" ps ON ps.id = pr."submissionId"
            WHERE pr.id = "replyId" AND ps."userId" = auth.uid()::text
        )
    );

CREATE POLICY "Admins can view all reply files" ON "PortfolioReplyFile"
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM "User" u 
            WHERE u.id = auth.uid()::text AND u.role IN ('ADMIN', 'INSTRUCTOR')
        )
    );
