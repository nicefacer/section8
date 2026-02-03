/**
 * Seed script to add Chapter 12: Marketing & Tenant Attraction
 * Run with: npx tsx scripts/seed-chapter12.ts
 */

import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import * as path from 'path'

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables. Make sure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

function generateId(): string {
  const timestamp = Date.now().toString(36)
  const randomPart = Math.random().toString(36).substring(2, 15)
  return `c${timestamp}${randomPart}`
}

const chapter12 = {
  title: 'Marketing & Tenant Attraction',
  chapterNumber: 12,
  description: 'How to instantly fill your properties with quality Section 8 tenants using proven marketing strategies',
  lessons: [
    {
      title: 'The Section 8 Marketing Advantage',
      description: 'Understand why Section 8 properties fill faster and how to leverage the built-in demand from voucher holders.',
      duration: 18,
    },
    {
      title: 'Creating Irresistible Property Listings',
      description: 'Write listings that attract quality tenants. Learn the exact words, photos, and details that get responses.',
      duration: 22,
    },
    {
      title: 'The PHA Referral System',
      description: 'How to get PHAs to send you pre-qualified tenants directly. Build relationships that fill vacancies in days.',
      duration: 20,
    },
    {
      title: 'Multi-Channel Marketing Strategy',
      description: 'Where to advertise Section 8 rentals: GoSection8, Zillow, Facebook, Craigslist, and local resources.',
      duration: 25,
    },
    {
      title: 'The 48-Hour Fill System',
      description: 'A step-by-step system to go from vacancy to signed lease in 48 hours or less.',
      duration: 20,
    },
    {
      title: 'Building Your Tenant Pipeline',
      description: 'Create a waitlist of pre-screened tenants so you never have extended vacancies again.',
      duration: 15,
    },
  ],
}

async function seedChapter12() {
  console.log('Adding Chapter 12: Marketing & Tenant Attraction...\n')

  const now = new Date().toISOString()
  const moduleId = generateId()

  // Get the current highest orderIndex
  const { data: existingModules } = await supabase
    .from('Module')
    .select('orderIndex')
    .order('orderIndex', { ascending: false })
    .limit(1)

  const newOrderIndex = existingModules && existingModules.length > 0 
    ? existingModules[0].orderIndex + 1 
    : 11

  console.log(`Creating Module ${chapter12.chapterNumber}: ${chapter12.title}`)

  // Insert module
  const { error: moduleError } = await supabase.from('Module').insert({
    id: moduleId,
    title: chapter12.title,
    description: chapter12.description,
    chapterNumber: chapter12.chapterNumber,
    orderIndex: newOrderIndex,
    createdAt: now,
    updatedAt: now,
  })

  if (moduleError) {
    console.error(`Error creating module: ${moduleError.message}`)
    process.exit(1)
  }

  // Insert lessons for this module
  for (let j = 0; j < chapter12.lessons.length; j++) {
    const lessonData = chapter12.lessons[j]
    const lessonId = generateId()

    const { error: lessonError } = await supabase.from('Lesson').insert({
      id: lessonId,
      title: lessonData.title,
      description: lessonData.description,
      moduleId: moduleId,
      orderIndex: j,
      duration: lessonData.duration,
      videoUrl: null,
      cloudStoragePath: null,
      createdAt: now,
      updatedAt: now,
    })

    if (lessonError) {
      console.error(`  Error creating lesson "${lessonData.title}": ${lessonError.message}`)
    } else {
      console.log(`  ✓ Lesson ${j + 1}: ${lessonData.title}`)
    }
  }

  console.log('\n✅ Chapter 12 added successfully!')
  console.log(`Created 1 module with ${chapter12.lessons.length} lessons.`)
}

// Run the seed
seedChapter12()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exit(1)
  })
