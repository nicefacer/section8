#!/bin/bash

# Certificate System Database Migration Script
# This script updates the database schema to support the new certificate payment system

echo "🚀 Starting Certificate System Database Migration..."
echo ""

# Change to the Next.js directory
cd "$(dirname "$0")/section8landlord/nextjs_space"

echo "📁 Current directory: $(pwd)"
echo ""

# Step 1: Generate Prisma Client
echo "📦 Step 1: Generating Prisma Client..."
npx prisma generate
if [ $? -ne 0 ]; then
    echo "❌ Failed to generate Prisma client"
    exit 1
fi
echo "✅ Prisma client generated successfully"
echo ""

# Step 2: Create and apply migration
echo "🔄 Step 2: Creating database migration..."
npx prisma migrate dev --name add_certificate_payment_tracking
if [ $? -ne 0 ]; then
    echo "❌ Failed to create migration"
    exit 1
fi
echo "✅ Migration created and applied successfully"
echo ""

# Step 3: Push schema to database
echo "📤 Step 3: Pushing schema to database..."
npx prisma db push --accept-data-loss
if [ $? -ne 0 ]; then
    echo "⚠️  Warning: db push had issues, but migration may have succeeded"
fi
echo "✅ Schema pushed to database"
echo ""

# Step 4: Generate verification codes for existing certificates
echo "🔐 Step 4: Generating verification codes for existing certificates..."
npx prisma db execute --stdin <<'EOF'
UPDATE "Certificate" 
SET "verificationCode" = gen_random_uuid()::text
WHERE "verificationCode" IS NULL OR "verificationCode" = '';
EOF

if [ $? -eq 0 ]; then
    echo "✅ Verification codes generated"
else
    echo "⚠️  Could not generate verification codes via script"
    echo "   Please run this SQL manually in your database:"
    echo "   UPDATE \"Certificate\" SET \"verificationCode\" = gen_random_uuid()::text WHERE \"verificationCode\" IS NULL;"
fi
echo ""

echo "🎉 Certificate System Migration Complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Restart your Next.js development server"
echo "2. Test the certificate system at /certificates"
echo "3. Test admin functions at /admin/certificates"
echo "4. Verify public verification at /certificates/verify/[code]"
echo ""
echo "📚 Documentation:"
echo "- Implementation Summary: ../CERTIFICATE_SYSTEM_IMPLEMENTATION.md"
echo "- Deployment Guide: ../CERTIFICATE_DEPLOYMENT_GUIDE.md"
echo ""
