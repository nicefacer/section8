/**
 * Database utility for Supabase
 * Replaces Prisma client with Supabase client for server-side operations
 * 
 * This uses the admin client (service role) which bypasses RLS
 * for server-side operations. The security comes from our API route auth checks.
 */

import { createClient } from '@supabase/supabase-js'
import { Database } from './supabase/types'

// Server-side admin client - bypasses RLS for backend operations
// This is similar to how Prisma worked before
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables')
}

// Create a singleton admin client for server-side operations
const globalForSupabase = globalThis as unknown as {
  supabase: ReturnType<typeof createClient<Database>> | undefined
}

export const supabase = globalForSupabase.supabase ?? createClient<Database>(
  supabaseUrl,
  supabaseServiceKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

if (process.env.NODE_ENV !== 'production') {
  globalForSupabase.supabase = supabase
}

// Helper function to generate CUID-like IDs
export function generateId(): string {
  const timestamp = Date.now().toString(36)
  const randomPart = Math.random().toString(36).substring(2, 15)
  return `c${timestamp}${randomPart}`
}

// Helper for handling Supabase errors
export function handleSupabaseError(error: any): never {
  console.error('Supabase error:', error)
  throw new Error(error.message || 'Database operation failed')
}

// Export for backward compatibility during migration
export { supabase as db }

// Admin client alias for clarity in admin routes
export { supabase as supabaseAdmin }
