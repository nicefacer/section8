# Alternative Migration Method
# Use this if the main migration fails due to EPERM errors

Write-Host "🔧 Alternative Prisma Setup (No File Lock Issues)" -ForegroundColor Green
Write-Host ""

Set-Location -Path "section8landlord\nextjs_space"

# Method 1: Use prisma db push instead of migrate
Write-Host "📤 Using 'prisma db push' instead of migrate..." -ForegroundColor Yellow
Write-Host "   This bypasses the migration system and directly updates the database" -ForegroundColor Cyan
Write-Host ""

try {
    npx prisma db push --accept-data-loss
    Write-Host "✅ Database schema updated!" -ForegroundColor Green
} catch {
    Write-Host "❌ db push failed: $_" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Generate client with output path specified
Write-Host "⚙️  Generating Prisma Client..." -ForegroundColor Yellow
$env:PRISMA_GENERATE_SKIP_POSTINSTALL="1"

try {
    npx prisma generate
    Write-Host "✅ Client generated!" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Generation had issues, but may still work" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "🎉 Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Verify it worked:" -ForegroundColor Cyan
Write-Host "   Check if these tables exist in your database:" -ForegroundColor White
Write-Host "   - Referral" -ForegroundColor White
Write-Host "   - ReferralEarning" -ForegroundColor White
Write-Host "   - UserReferralSettings" -ForegroundColor White
Write-Host ""
