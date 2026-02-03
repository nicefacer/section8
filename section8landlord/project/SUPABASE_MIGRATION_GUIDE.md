# Supabase Migration Guide

## Overview

This project has been migrated from **Prisma ORM** to **Supabase Client** for improved security through Row-Level Security (RLS) policies.

## Migration Status: ✅ COMPLETE

All API routes and page components have been migrated from Prisma to Supabase client.

## Setup Requirements

### 1. Environment Variables

Add the following to your `.env.local` file:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

You can find these values in your Supabase Dashboard under **Project Settings > API**.

### 2. Apply RLS Policies

**CRITICAL**: Run the RLS policies SQL script in your Supabase SQL Editor:

1. Go to Supabase Dashboard > SQL Editor
2. Open the file `supabase/rls-policies.sql`
3. Execute the entire script

This will:
- Enable RLS on all tables
- Remove the permissive `USING (true)` policies created by Prisma
- Add proper user-based security policies

## New File Structure

### Supabase Client Files

| File | Purpose |
|------|---------|
| `lib/supabase-db.ts` | Main database utility with admin client (replaces `lib/db.ts`) |
| `lib/supabase/client.ts` | Browser-side Supabase client |
| `lib/supabase/server.ts` | Server-side client with session handling |
| `lib/supabase/middleware.ts` | Session refresh middleware |
| `lib/supabase/types.ts` | TypeScript types for all 41 database tables |
| `lib/supabase/index.ts` | Export index |

### How to Use

**Server-side (API routes, Server Components):**
```typescript
import { supabaseAdmin, generateId } from '@/lib/supabase-db'

// Fetch data
const { data, error } = await supabaseAdmin
  .from('User')
  .select('*')
  .eq('email', email)
  .single()

// Create data
const { data: newUser } = await supabaseAdmin
  .from('User')
  .insert({
    id: generateId(),
    email: 'test@example.com',
    name: 'Test User'
  })
  .select()
  .single()

// Update data
await supabaseAdmin
  .from('User')
  .update({ name: 'New Name' })
  .eq('id', userId)

// Delete data
await supabaseAdmin
  .from('User')
  .delete()
  .eq('id', userId)
```

**Client-side (React components):**
```typescript
import { createClient } from '@/lib/supabase/client'

const supabase = createClient()

// Queries will respect RLS policies based on user session
const { data } = await supabase
  .from('Progress')
  .select('*')
```

## Query Pattern Migrations

| Prisma Pattern | Supabase Equivalent |
|----------------|---------------------|
| `prisma.model.findUnique({where: {id}})` | `supabaseAdmin.from('Model').select('*').eq('id', id).single()` |
| `prisma.model.findFirst({where})` | `supabaseAdmin.from('Model').select('*').eq('field', value).single()` |
| `prisma.model.findMany({where, orderBy})` | `supabaseAdmin.from('Model').select('*').eq('field', value).order('field')` |
| `prisma.model.create({data})` | `supabaseAdmin.from('Model').insert({id: generateId(), ...data}).select().single()` |
| `prisma.model.update({where, data})` | `supabaseAdmin.from('Model').update(data).eq('id', id)` |
| `prisma.model.delete({where})` | `supabaseAdmin.from('Model').delete().eq('id', id)` |
| `prisma.model.deleteMany({where})` | `supabaseAdmin.from('Model').delete().eq('field', value)` |
| `prisma.model.count({where})` | `supabaseAdmin.from('Model').select('id', {count: 'exact', head: true}).eq('field', value)` |

### Relations/Joins

**Prisma include:**
```typescript
prisma.user.findUnique({
  where: { id },
  include: { progress: true }
})
```

**Supabase equivalent:**
```typescript
supabaseAdmin
  .from('User')
  .select('*, progress:Progress(*)')
  .eq('id', id)
  .single()
```

### Nested Relations

**Prisma nested include:**
```typescript
prisma.progress.findMany({
  where: { userId },
  include: {
    lesson: {
      include: { module: true }
    }
  }
})
```

**Supabase equivalent:**
```typescript
supabaseAdmin
  .from('Progress')
  .select(`
    *,
    lesson:Lesson(
      *,
      module:Module(*)
    )
  `)
  .eq('userId', userId)
```

### Upsert Pattern

**Prisma upsert:**
```typescript
prisma.model.upsert({
  where: { id },
  update: { field: value },
  create: { id, field: value }
})
```

**Supabase equivalent:**
```typescript
// Check if exists
const { data: existing } = await supabaseAdmin
  .from('Model')
  .select('id')
  .eq('id', id)
  .single()

if (existing) {
  await supabaseAdmin.from('Model').update({ field: value }).eq('id', id)
} else {
  await supabaseAdmin.from('Model').insert({ id: generateId(), field: value })
}
```

## Security Benefits

### Before (Prisma)
- All tables had `USING (true)` policies (anyone could access everything)
- Security relied entirely on API route checks
- If API route auth failed, data was exposed

### After (Supabase with RLS)
- **Defense in depth**: Even if API auth fails, database blocks unauthorized access
- User-specific policies: Users can only access their own data
- Admin policies: Admin users have broader access
- Service role bypass: Server-side operations use service role for trusted operations

## Files That Can Be Removed

After confirming everything works:

1. `lib/db.ts` - Old Prisma client (deprecated)
2. `prisma/` folder - Prisma schema and migrations
3. `migrate-users.js` - Old migration script

### To Remove Prisma Dependencies

```bash
npm uninstall @prisma/client prisma
```

Update `package.json` to remove:
```json
{
  "dependencies": {
    "@prisma/client": "..." // Remove this
  },
  "devDependencies": {
    "prisma": "..." // Remove this
  }
}
```

## Troubleshooting

### "PGRST116" Error
This means no rows were found. It's not an error - handle it gracefully:
```typescript
const { data, error } = await supabaseAdmin.from('User').select('*').eq('id', id).single()
if (error && error.code !== 'PGRST116') {
  console.error('Database error:', error)
}
if (!data) {
  // Handle not found
}
```

### RLS Policy Errors
If you get permission errors, ensure:
1. The RLS policies have been applied (run `supabase/rls-policies.sql`)
2. Server-side code uses `supabaseAdmin` (service role) for trusted operations
3. Client-side code has a valid session

### Type Errors
All types are available in `lib/supabase/types.ts`. Import them:
```typescript
import type { Database } from '@/lib/supabase/types'
type User = Database['public']['Tables']['User']['Row']
```

## Questions?

If you encounter issues during the migration, check:
1. Environment variables are correctly set
2. RLS policies have been applied
3. Using the correct client (admin for server, regular for client)
