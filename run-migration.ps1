# Prisma Migration Script for Windows
# This script handles the EPERM error by stopping processes that might lock the files

Write-Host "🚀 Starting Prisma Migration Process..." -ForegroundColor Green
Write-Host ""

# Navigate to the project directory
Set-Location -Path "section8landlord\nextjs_space"

Write-Host "📍 Current directory: $(Get-Location)" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check if any Node processes are running
Write-Host "🔍 Checking for running Node processes..." -ForegroundColor Yellow
$nodeProcesses = Get-Process -Name node -ErrorAction SilentlyContinue

if ($nodeProcesses) {
    Write-Host "⚠️  Found running Node processes. These may need to be stopped." -ForegroundColor Yellow
    Write-Host "   Run this command to stop them: Get-Process -Name node | Stop-Process -Force" -ForegroundColor Yellow
    Write-Host ""
    
    $response = Read-Host "Would you like to stop them now? (y/n)"
    if ($response -eq 'y' -or $response -eq 'Y') {
        Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
        Write-Host "✅ Node processes stopped" -ForegroundColor Green
        Start-Sleep -Seconds 2
    }
}

# Step 2: Clean the Prisma client
Write-Host "🧹 Cleaning Prisma client..." -ForegroundColor Yellow
if (Test-Path "node_modules\.prisma\client") {
    try {
        Remove-Item -Path "node_modules\.prisma\client" -Recurse -Force -ErrorAction Stop
        Write-Host "✅ Prisma client cleaned" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Could not clean Prisma client. Files may be in use." -ForegroundColor Yellow
        Write-Host "   Error: $_" -ForegroundColor Red
    }
}
Write-Host ""

# Step 3: Run Prisma format (to check schema)
Write-Host "📝 Formatting Prisma schema..." -ForegroundColor Yellow
try {
    npx prisma format
    Write-Host "✅ Schema formatted successfully" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to format schema" -ForegroundColor Red
    Write-Host "   Error: $_" -ForegroundColor Red
}
Write-Host ""

# Step 4: Run Prisma migrate
Write-Host "🔄 Running Prisma migration..." -ForegroundColor Yellow
Write-Host "   This will create the referral system tables" -ForegroundColor Cyan
Write-Host ""

try {
    npx prisma migrate dev --name add_referral_system
    Write-Host "✅ Migration completed successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Migration failed" -ForegroundColor Red
    Write-Host "   Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Try these steps:" -ForegroundColor Yellow
    Write-Host "   1. Close VS Code" -ForegroundColor White
    Write-Host "   2. Stop all Node processes" -ForegroundColor White
    Write-Host "   3. Run this script again" -ForegroundColor White
    Write-Host "   4. Or manually run: npx prisma migrate deploy" -ForegroundColor White
    exit 1
}
Write-Host ""

# Step 5: Generate Prisma Client
Write-Host "⚙️  Generating Prisma Client..." -ForegroundColor Yellow
try {
    npx prisma generate
    Write-Host "✅ Prisma Client generated successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to generate Prisma Client" -ForegroundColor Red
    Write-Host "   Error: $_" -ForegroundColor Red
    exit 1
}
Write-Host ""

Write-Host "🎉 Migration Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Run: npx ts-node scripts\init-referral-codes.ts" -ForegroundColor White
Write-Host "   2. Test the referral system at /admin/referrals" -ForegroundColor White
Write-Host "   3. Students can access their dashboard at /profile/referrals" -ForegroundColor White
Write-Host ""
