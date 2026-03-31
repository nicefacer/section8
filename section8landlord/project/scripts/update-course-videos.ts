/**
 * Update script to add YouTube video URLs to course lessons
 * Run with: npx tsx scripts/update-course-videos.ts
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

// Video URLs provided by user
const videoUrls = {
  // Module 7
  'module7-lesson3': 'https://youtu.be/VPRTAMByhxY',
  
  // Module 8
  'module8-lesson1': 'https://youtu.be/4ZCMLikxNDE',
  'module8-lesson2': 'https://youtu.be/2c3d5Aim-Zg',
  'module8-lesson3': 'https://youtu.be/DvuLRhHFn9k',
  
  // Module 9
  'module9-lesson1': 'https://youtu.be/Aj-Ge3MtcR0',
  'module9-lesson1b': 'https://youtu.be/1Vaypt3rGZY',
  'module9-lesson2': 'https://youtu.be/9NNEVpLYRQk',
  'module9-lesson2b': 'https://youtu.be/9C_seQ8VIM0',
  'module9-lesson3': 'https://youtu.be/BjkmTmDuaeE',
  'module9-lesson3b': 'https://youtu.be/nj70KuGiDxA',
  
  // Module 10
  'module10-lesson1': 'https://youtu.be/H7IuOIXynH0',
  'module10-lesson1b': 'https://youtu.be/aIDMUt-hKFE',
  'module10-lesson2': 'https://youtu.be/lv00SI4WZyw',
  'module10-lesson2b': 'https://youtu.be/9ZLLHcQ8IZk',
  'module10-lesson3': 'https://youtu.be/jIpP9GXTz1E',
  'module10-lesson4': 'https://youtu.be/HKyxFiX3S2A',
  
  // Module 11
  'module11-lesson1': 'https://youtu.be/_ZNYZxdi-3E',
  'module11-lesson1b': 'https://youtu.be/eZ0H8mEqyb4',
  'module11-lesson2': 'https://youtu.be/lfa5DtA4h0I',
  'module11-lesson3': 'https://youtu.be/x4SHCmUFks8',
  'module11-lesson4': 'https://youtu.be/webjWfpgCOQ',
  'module11-lesson4b': 'https://youtu.be/YoVqzvrT9o4',
  
  // Module 12
  'module12-lesson1': 'https://youtu.be/a66RCsrhQZw',
  'module12-lesson2': 'https://youtu.be/4SciDSxFYiU',
  'module12-lesson3': 'https://youtu.be/DdyhZkEIsgw',
  'module12-lesson4': 'https://youtu.be/r1J0GQ6G6Fg',
  'module12-lesson5': 'https://youtu.be/anrpxpawCZQ',
  'module12-lesson6': 'https://youtu.be/EfYP-yIq2Yw',
}

// Lesson titles to match with video URLs
const lessonTitles = {
  // Module 7 - Tenant Screening & Selection
  'module7-lesson3': 'Lease Agreements & Move-In Process',
  
  // Module 8 - Property Management Systems
  'module8-lesson1': 'Monthly Operations Flow',
  'module8-lesson2': 'Maintenance Management',
  'module8-lesson3': 'Compliance & Documentation',
  
  // Module 9 - Financial Optimization
  'module9-lesson1': 'Cash Flow Analysis Deep Dive',
  'module9-lesson1b': 'Cash Flow Analysis Deep Dive - Part 2',
  'module9-lesson2': 'Tax Strategies for Section 8 Investors',
  'module9-lesson2b': 'Tax Strategies for Section 8 Investors - Part 2',
  'module9-lesson3': 'ROI Maximization Techniques',
  'module9-lesson3b': 'ROI Maximization Techniques - Part 2',
  
  // Module 10 - Scaling to $200K/Month
  'module10-lesson1': 'The 48-Month Roadmap',
  'module10-lesson1b': 'The 48-Month Roadmap - Part 2',
  'module10-lesson2': 'Raising Private Capital',
  'module10-lesson2b': 'Raising Private Capital - Part 2',
  'module10-lesson3': 'Scaling into Apartments',
  'module10-lesson4': 'Building Your Team',
  
  // Module 11 - Your 90-Day Action Plan
  'module11-lesson1': 'Days 1-30: Foundation Phase',
  'module11-lesson1b': 'Days 1-30: Foundation Phase - Part 2',
  'module11-lesson2': 'Days 31-60: Acquisition Phase',
  'module11-lesson3': 'Days 61-90: Execution Phase',
  'module11-lesson4': 'Beyond 90 Days: Scaling Strategy',
  'module11-lesson4b': 'Beyond 90 Days: Scaling Strategy - Part 2',
  
  // Module 12 - Marketing & Tenant Attraction
  'module12-lesson1': 'The Section 8 Marketing Advantage',
  'module12-lesson2': 'Creating Irresistible Property Listings',
  'module12-lesson3': 'The PHA Referral System',
  'module12-lesson4': 'Multi-Channel Marketing Strategy',
  'module12-lesson5': 'The 48-Hour Fill System',
  'module12-lesson6': 'Building Your Tenant Pipeline',
}

async function updateCourseVideos() {
  console.log('Updating course videos...\n')

  for (const [lessonKey, videoUrl] of Object.entries(videoUrls)) {
    const lessonTitle = lessonTitles[lessonKey as keyof typeof lessonTitles]
    
    if (!lessonTitle) {
      console.log(`⚠️  No title found for lesson key: ${lessonKey}`)
      continue
    }

    console.log(`Updating: ${lessonTitle}`)
    console.log(`Video: ${videoUrl}`)

    // Find the lesson by title
    const { data: lesson, error: findError } = await supabase
      .from('Lesson')
      .select('*')
      .eq('title', lessonTitle)
      .single()

    if (findError) {
      console.log(`❌ Error finding lesson "${lessonTitle}": ${findError.message}`)
      
      // If it's a "Part 2" lesson, we need to create it
      if (lessonTitle.includes('Part 2')) {
        const baseTitle = lessonTitle.replace(' - Part 2', '')
        console.log(`Creating new lesson: ${lessonTitle}`)
        
        // Find the base lesson to get module info
        const { data: baseLesson } = await supabase
          .from('Lesson')
          .select('*')
          .eq('title', baseTitle)
          .single()

        if (baseLesson) {
          // Get the highest orderIndex for this module
          const { data: moduleLessons } = await supabase
            .from('Lesson')
            .select('orderIndex')
            .eq('moduleId', baseLesson.moduleId)
            .order('orderIndex', { ascending: false })
            .limit(1)

          const newOrderIndex = moduleLessons && moduleLessons.length > 0 
            ? moduleLessons[0].orderIndex + 1 
            : 0

          // Create the new lesson
          const { error: createError } = await supabase
            .from('Lesson')
            .insert({
              id: `lesson_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`,
              title: lessonTitle,
              description: `${baseLesson.description} - Part 2`,
              moduleId: baseLesson.moduleId,
              orderIndex: newOrderIndex,
              duration: baseLesson.duration,
              videoUrl: videoUrl,
              cloudStoragePath: null,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            })

          if (createError) {
            console.log(`❌ Error creating lesson: ${createError.message}`)
          } else {
            console.log(`✅ Created new lesson: ${lessonTitle}`)
          }
        }
      }
      continue
    }

    // Update the lesson with video URL
    const { error: updateError } = await supabase
      .from('Lesson')
      .update({
        videoUrl: videoUrl,
        updatedAt: new Date().toISOString(),
      })
      .eq('id', lesson.id)

    if (updateError) {
      console.log(`❌ Error updating lesson: ${updateError.message}`)
    } else {
      console.log(`✅ Updated: ${lessonTitle}`)
    }
    console.log('')
  }

  console.log('✅ Course video update complete!')
}

// Run the update
updateCourseVideos()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Update failed:', error)
    process.exit(1)
  })
