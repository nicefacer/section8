/**
 * Seed Admin User Script
 * Run with: npx tsx scripts/seed-admin-user.ts
 * 
 * This creates a default admin user for the platform
 */

import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import * as dotenv from 'dotenv'
import * as path from 'path'

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables')
  console.error('Make sure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Default admin credentials - CHANGE THESE IN PRODUCTION
const DEFAULT_ADMIN = {
  email: 'admin@section8landlord.com',
  password: 'Admin123!@#', // Temporary password - must be changed on first login
  name: 'Platform Administrator',
  role: 'ADMIN' as const,
}

function generateId(): string {
  const timestamp = Date.now().toString(36)
  const randomPart = Math.random().toString(36).substring(2, 15)
  return `c${timestamp}${randomPart}`
}

async function seedAdminUser() {
  console.log('🔧 Seeding Admin User...\n')

  // Check if admin already exists
  const { data: existingAdmin } = await supabase
    .from('User')
    .select('id, email, role')
    .eq('email', DEFAULT_ADMIN.email)
    .single()

  if (existingAdmin) {
    console.log(`✅ Admin user already exists:`)
    console.log(`   Email: ${existingAdmin.email}`)
    console.log(`   Role: ${existingAdmin.role}`)
    console.log('\n   If you need to reset the password, run the password reset script.')
    return
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(DEFAULT_ADMIN.password, 12)
  const now = new Date().toISOString()

  // Create admin user
  const { data: newAdmin, error } = await supabase
    .from('User')
    .insert({
      id: generateId(),
      email: DEFAULT_ADMIN.email,
      password: hashedPassword,
      name: DEFAULT_ADMIN.name,
      role: DEFAULT_ADMIN.role,
      createdAt: now,
      updatedAt: now,
    })
    .select()
    .single()

  if (error) {
    console.error('❌ Error creating admin user:', error.message)
    process.exit(1)
  }

  console.log('✅ Admin user created successfully!\n')
  console.log('═══════════════════════════════════════════════')
  console.log('   ADMIN LOGIN CREDENTIALS')
  console.log('═══════════════════════════════════════════════')
  console.log(`   Email:    ${DEFAULT_ADMIN.email}`)
  console.log(`   Password: ${DEFAULT_ADMIN.password}`)
  console.log('═══════════════════════════════════════════════')
  console.log('\n⚠️  IMPORTANT: Change this password after first login!')
  console.log('\n   Login at: /auth/signin')
  console.log('   Admin Dashboard: /admin')
}

seedAdminUser()
  .then(() => {
    console.log('\n✅ Done!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Error:', error)
    process.exit(1)
  })
