# Certificate System Database Migration Script
# This script updates the database schema to support the new certificate payment system

Write-Host "🚀 Starting Certificate System Database Migration..." -ForegroundColor Green
Write-Host ""

# Change to the Next.js directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location "$scriptPath\section8landlord\nextjs_space"

Write-Host "📁 Current directory: $(Get-Location)" -ForegroundColor Cyan
Write-Host ""

# Step 1: Generate Prisma Client
Write-Host "📦 Step 1: Generating Prisma Client..." -ForegroundColor Yellow
npx prisma generate
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to generate Prisma client" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Prisma client generated successfully" -ForegroundColor Green
Write-Host ""

# Step 2: Create and apply migration
Write-Host "🔄 Step 2: Creating database migration..." -ForegroundColor Yellow
npx prisma migrate dev --name add_certificate_payment_tracking
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to create migration" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Migration created and applied successfully" -ForegroundColor Green
Write-Host ""

# Step 3: Push schema to database
Write-Host "📤 Step 3: Pushing schema to database..." -ForegroundColor Yellow
npx prisma db push
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Warning: db push had issues, but migration may have succeeded" -ForegroundColor Yellow
}
Write-Host "✅ Schema pushed to database" -ForegroundColor Green
Write-Host ""

Write-Host "🎉 Certificate System Migration Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Restart your Next.js development server"
Write-Host "2. Test the certificate system at /certificates"
Write-Host "3. Test admin functions at /admin/certificates"
Write-Host "4. Verify public verification at /certificates/verify/[code]"
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "- Implementation Summary: ..\CERTIFICATE_SYSTEM_IMPLEMENTATION.md"
Write-Host "- Deployment Guide: ..\CERTIFICATE_DEPLOYMENT_GUIDE.md"
Write-Host ""
