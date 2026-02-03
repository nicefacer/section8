/**
 * User Migration Script: Old Database → Supabase
 * 
 * This script exports users from the old database and imports them to Supabase.
 * 
 * USAGE:
 * 1. Set OLD_DATABASE_URL environment variable or edit below
 * 2. Run: node migrate-users.js
 * 
 * OPTIONS:
 * - DRY_RUN=true node migrate-users.js  (preview without making changes)
 * - node migrate-users.js --export-only (just export to JSON file)
 * - node migrate-users.js --import-only (import from JSON file)
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

// ============================================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================================

// Your OLD database connection (the one you migrated FROM)
// Example: "postgresql://user:password@host:5432/dbname"
const OLD_DATABASE_URL = process.env.OLD_DATABASE_URL || 'YOUR_OLD_DATABASE_URL_HERE';

// The new Supabase database (uses DATABASE_URL from .env automatically)
const NEW_DATABASE_URL = process.env.DATABASE_URL;

// Set to true to preview without making changes
const DRY_RUN = process.env.DRY_RUN === 'true';

// Export file path
const EXPORT_FILE = './user-export.json';

// ============================================================
// MIGRATION SCRIPT
// ============================================================

async function main() {
  const args = process.argv.slice(2);
  const exportOnly = args.includes('--export-only');
  const importOnly = args.includes('--import-only');

  console.log('='.repeat(60));
  console.log('User Migration Script: Old Database → Supabase');
  console.log('='.repeat(60));
  
  if (DRY_RUN) {
    console.log('🔍 DRY RUN MODE - No changes will be made\n');
  }

  if (importOnly) {
    await importUsersFromFile();
    return;
  }

  // Connect to old database
  if (OLD_DATABASE_URL === 'YOUR_OLD_DATABASE_URL_HERE') {
    console.error('❌ ERROR: Please set OLD_DATABASE_URL environment variable or edit the script');
    console.log('\nExample:');
    console.log('  SET OLD_DATABASE_URL=postgresql://user:pass@host:5432/db');
    console.log('  node migrate-users.js');
    process.exit(1);
  }

  const oldPrisma = new PrismaClient({
    datasources: { db: { url: OLD_DATABASE_URL } }
  });

  const newPrisma = new PrismaClient({
    datasources: { db: { url: NEW_DATABASE_URL } }
  });

  try {
    // Test connections
    console.log('Testing database connections...');
    await oldPrisma.$connect();
    console.log('✅ Connected to OLD database');
    await newPrisma.$connect();
    console.log('✅ Connected to NEW database (Supabase)\n');

    // Export users from old database
    console.log('Fetching users from old database...');
    const oldUsers = await oldPrisma.user.findMany({
      include: {
        progress: true,
        quizAttempts: true,
        certificates: true,
      }
    });
    console.log(`Found ${oldUsers.length} users in old database\n`);

    if (oldUsers.length === 0) {
      console.log('No users to migrate.');
      return;
    }

    // Save to file for backup
    const exportData = {
      exportedAt: new Date().toISOString(),
      userCount: oldUsers.length,
      users: oldUsers.map(u => ({
        email: u.email,
        name: u.name,
        password: u.password, // Already hashed
        role: u.role,
        hasPaid: u.hasPaid,
        paidAt: u.paidAt,
        paymentAmount: u.paymentAmount,
        paymentReference: u.paymentReference,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
        // Related data counts
        progressCount: u.progress?.length || 0,
        quizAttemptCount: u.quizAttempts?.length || 0,
        certificateCount: u.certificates?.length || 0,
      }))
    };

    fs.writeFileSync(EXPORT_FILE, JSON.stringify(exportData, null, 2));
    console.log(`📁 Exported users to ${EXPORT_FILE}\n`);

    if (exportOnly) {
      console.log('Export complete (--export-only mode)');
      return;
    }

    // Import to new database
    console.log('Importing users to Supabase...');
    console.log('-'.repeat(40));

    let imported = 0;
    let skipped = 0;
    let errors = 0;

    for (const user of oldUsers) {
      try {
        // Check if user already exists
        const existing = await newPrisma.user.findUnique({
          where: { email: user.email }
        });

        if (existing) {
          console.log(`⏭️  Skipped (exists): ${user.email}`);
          skipped++;
          continue;
        }

        if (DRY_RUN) {
          console.log(`🔍 Would import: ${user.email} (${user.role})`);
          imported++;
          continue;
        }

        // Create user in new database
        const newUser = await newPrisma.user.create({
          data: {
            email: user.email,
            name: user.name,
            password: user.password, // Keep existing hash
            role: user.role,
            hasPaid: user.hasPaid || false,
            paidAt: user.paidAt,
            paymentAmount: user.paymentAmount,
            paymentReference: user.paymentReference,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            showInActivityFeed: user.showInActivityFeed ?? true,
            createdByAdmin: user.createdByAdmin ?? false,
            mustChangePassword: user.mustChangePassword ?? false,
          }
        });

        // Migrate progress records
        if (user.progress && user.progress.length > 0) {
          for (const prog of user.progress) {
            try {
              await newPrisma.progress.create({
                data: {
                  lessonId: prog.lessonId,
                  userId: newUser.id,
                  completed: prog.completed,
                  videoProgress: prog.videoProgress,
                  lastWatchedAt: prog.lastWatchedAt,
                  completedAt: prog.completedAt,
                }
              });
            } catch (e) {
              // Lesson might not exist, skip silently
            }
          }
        }

        console.log(`✅ Imported: ${user.email} (${user.role})`);
        imported++;

      } catch (err) {
        console.error(`❌ Error importing ${user.email}:`, err.message);
        errors++;
      }
    }

    console.log('-'.repeat(40));
    console.log('\n📊 Migration Summary:');
    console.log(`   Total users in old DB: ${oldUsers.length}`);
    console.log(`   Successfully imported: ${imported}`);
    console.log(`   Skipped (already exist): ${skipped}`);
    console.log(`   Errors: ${errors}`);
    
    if (DRY_RUN) {
      console.log('\n🔍 This was a DRY RUN. Run without DRY_RUN=true to apply changes.');
    }

  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await oldPrisma.$disconnect();
    await newPrisma.$disconnect();
  }
}

async function importUsersFromFile() {
  if (!fs.existsSync(EXPORT_FILE)) {
    console.error(`❌ Export file not found: ${EXPORT_FILE}`);
    console.log('Run with --export-only first, or without flags to export and import.');
    process.exit(1);
  }

  const newPrisma = new PrismaClient();
  
  try {
    await newPrisma.$connect();
    console.log('✅ Connected to Supabase\n');

    const data = JSON.parse(fs.readFileSync(EXPORT_FILE, 'utf8'));
    console.log(`Found ${data.users.length} users in export file (from ${data.exportedAt})\n`);

    let imported = 0;
    let skipped = 0;

    for (const user of data.users) {
      const existing = await newPrisma.user.findUnique({
        where: { email: user.email }
      });

      if (existing) {
        console.log(`⏭️  Skipped (exists): ${user.email}`);
        skipped++;
        continue;
      }

      if (DRY_RUN) {
        console.log(`🔍 Would import: ${user.email}`);
        imported++;
        continue;
      }

      await newPrisma.user.create({
        data: {
          email: user.email,
          name: user.name,
          password: user.password,
          role: user.role,
          hasPaid: user.hasPaid || false,
          paidAt: user.paidAt ? new Date(user.paidAt) : null,
          paymentAmount: user.paymentAmount,
          paymentReference: user.paymentReference,
          createdAt: new Date(user.createdAt),
        }
      });

      console.log(`✅ Imported: ${user.email}`);
      imported++;
    }

    console.log(`\n📊 Import complete: ${imported} imported, ${skipped} skipped`);

  } finally {
    await newPrisma.$disconnect();
  }
}

main().catch(console.error);
