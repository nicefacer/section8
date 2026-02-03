/**
 * Seed script to populate course modules and lessons
 * Run with: npx tsx scripts/seed-course-data.ts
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

const courseModules = [
  {
    title: 'The Section 8 Reality Check',
    chapterNumber: 1,
    description: 'Understanding what Section 8 really is and why it beats other real estate strategies',
    lessons: [
      {
        title: 'Understanding What Section 8 Really Is',
        description: 'Learn the fundamentals of the Housing Choice Voucher Program and how it creates guaranteed income for landlords.',
        duration: 15,
      },
      {
        title: 'The $200,000/Month Truth',
        description: 'Discover the real numbers behind successful Section 8 investors and what it takes to scale.',
        duration: 20,
      },
      {
        title: 'Why Section 8 Beats Other Strategies',
        description: 'Compare Section 8 to traditional rentals, Airbnb, and other real estate investments.',
        duration: 18,
      },
    ],
  },
  {
    title: 'Building Your Foundation',
    chapterNumber: 2,
    description: 'Setting up the proper business structure and financial systems for success',
    lessons: [
      {
        title: 'Correct Entity Structure',
        description: 'Learn how to properly structure your LLC and legal entities for asset protection and tax optimization.',
        duration: 22,
      },
      {
        title: 'Banking and Financial Systems',
        description: 'Set up the right business bank accounts, bookkeeping systems, and financial tracking.',
        duration: 15,
      },
      {
        title: 'Setting Up for Success',
        description: 'Create the operational foundation that will support scaling to 100+ units.',
        duration: 12,
      },
    ],
  },
  {
    title: 'Market Selection Strategy',
    chapterNumber: 3,
    description: 'How to identify and analyze the best markets for Section 8 investing',
    lessons: [
      {
        title: 'The 5-Factor Market Analysis',
        description: 'Master the framework for evaluating any market for Section 8 potential.',
        duration: 25,
      },
      {
        title: 'Top Section 8 Markets Revealed',
        description: 'Discover the highest-performing markets and what makes them profitable.',
        duration: 20,
      },
      {
        title: 'Remote Investing Strategies',
        description: 'Learn how to successfully invest in markets where you don\'t live.',
        duration: 18,
      },
    ],
  },
  {
    title: 'Finding Profitable Properties',
    chapterNumber: 4,
    description: 'Strategies for sourcing and analyzing Section 8 eligible properties',
    lessons: [
      {
        title: 'Property Sourcing Channels',
        description: 'Discover the best ways to find off-market and on-market Section 8 deals.',
        duration: 20,
      },
      {
        title: 'Deal Analysis Calculator Walkthrough',
        description: 'Learn to use the Deal Calculator to analyze any property in under 5 minutes.',
        duration: 25,
      },
      {
        title: 'Making Winning Offers',
        description: 'Negotiation strategies and offer structures that get accepted.',
        duration: 15,
      },
    ],
  },
  {
    title: 'PHA Relationships & Compliance',
    chapterNumber: 5,
    description: 'Working with Public Housing Authorities and understanding HUD requirements',
    lessons: [
      {
        title: 'Understanding PHAs',
        description: 'Learn how Public Housing Authorities operate and how to build relationships.',
        duration: 18,
      },
      {
        title: 'Payment Standards & Fair Market Rents',
        description: 'Understand how Section 8 rent amounts are determined and how to maximize them.',
        duration: 20,
      },
      {
        title: 'The HAP Contract Explained',
        description: 'Everything you need to know about the Housing Assistance Payment contract.',
        duration: 15,
      },
    ],
  },
  {
    title: 'The Inspection Process',
    chapterNumber: 6,
    description: 'Passing HUD inspections on the first try',
    lessons: [
      {
        title: 'HUD Quality Standards (HQS) & NSPIRE',
        description: 'Understand the inspection criteria and new NSPIRE standards.',
        duration: 22,
      },
      {
        title: 'Pre-Inspection Preparation Checklist',
        description: 'Step-by-step checklist to prepare your property for inspection.',
        duration: 15,
      },
      {
        title: 'Passing on the First Try',
        description: 'Common fail points and how to avoid them.',
        duration: 18,
      },
    ],
  },
  {
    title: 'Tenant Screening & Selection',
    chapterNumber: 7,
    description: 'Finding and selecting quality Section 8 tenants',
    lessons: [
      {
        title: 'The Five-Step Screening System',
        description: 'A systematic approach to screening Section 8 tenants within fair housing guidelines.',
        duration: 20,
      },
      {
        title: 'Working with Voucher Holders',
        description: 'Best practices for working with Section 8 tenants.',
        duration: 15,
      },
      {
        title: 'Lease Agreements & Move-In Process',
        description: 'Proper documentation and move-in procedures for Section 8.',
        duration: 18,
      },
    ],
  },
  {
    title: 'Property Management Systems',
    chapterNumber: 8,
    description: 'Building systems for passive income management',
    lessons: [
      {
        title: 'Monthly Operations Flow',
        description: 'Create systems that allow you to manage 20-30 properties in under 10 hours per week.',
        duration: 22,
      },
      {
        title: 'Maintenance Management',
        description: 'Build a contractor network and maintenance system that scales.',
        duration: 18,
      },
      {
        title: 'Compliance & Documentation',
        description: 'Stay compliant with HUD requirements and protect your investments.',
        duration: 15,
      },
    ],
  },
  {
    title: 'Financial Optimization',
    chapterNumber: 9,
    description: 'Maximizing returns and tax benefits',
    lessons: [
      {
        title: 'Cash Flow Analysis Deep Dive',
        description: 'Advanced techniques for analyzing and improving cash flow.',
        duration: 20,
      },
      {
        title: 'Tax Strategies for Section 8 Investors',
        description: 'Legal tax optimization strategies including depreciation and 1031 exchanges.',
        duration: 25,
      },
      {
        title: 'ROI Maximization Techniques',
        description: 'Strategies to increase returns on your Section 8 portfolio.',
        duration: 18,
      },
    ],
  },
  {
    title: 'Scaling to $200K/Month',
    chapterNumber: 10,
    description: 'The roadmap to building a large-scale Section 8 portfolio',
    lessons: [
      {
        title: 'The 48-Month Roadmap',
        description: 'A phase-by-phase plan to reach $200,000 in monthly cash flow.',
        duration: 25,
      },
      {
        title: 'Raising Private Capital',
        description: 'How to attract investors and scale beyond your own capital.',
        duration: 22,
      },
      {
        title: 'Scaling into Apartments',
        description: 'Transitioning from single-family to multi-family Section 8 properties.',
        duration: 20,
      },
      {
        title: 'Building Your Team',
        description: 'The key hires and partnerships needed to scale.',
        duration: 18,
      },
    ],
  },
  {
    title: 'Your 90-Day Action Plan',
    chapterNumber: 11,
    description: 'Putting it all together with a concrete action plan',
    lessons: [
      {
        title: 'Days 1-30: Foundation Phase',
        description: 'Set up your business structure, select your market, and build your team.',
        duration: 15,
      },
      {
        title: 'Days 31-60: Acquisition Phase',
        description: 'Find and analyze deals, make offers, and get your first property under contract.',
        duration: 18,
      },
      {
        title: 'Days 61-90: Execution Phase',
        description: 'Close your first deal, pass inspection, and place your first tenant.',
        duration: 20,
      },
      {
        title: 'Beyond 90 Days: Scaling Strategy',
        description: 'Continue building momentum and scaling your portfolio.',
        duration: 15,
      },
    ],
  },
]

async function seedCourseData() {
  console.log('Starting course data seed...\n')

  const now = new Date().toISOString()

  for (let i = 0; i < courseModules.length; i++) {
    const moduleData = courseModules[i]
    const moduleId = generateId()

    console.log(`Creating Module ${moduleData.chapterNumber}: ${moduleData.title}`)

    // Insert module
    const { error: moduleError } = await supabase.from('Module').insert({
      id: moduleId,
      title: moduleData.title,
      description: moduleData.description,
      chapterNumber: moduleData.chapterNumber,
      orderIndex: i,
      createdAt: now,
      updatedAt: now,
    })

    if (moduleError) {
      console.error(`  Error creating module: ${moduleError.message}`)
      continue
    }

    // Insert lessons for this module
    for (let j = 0; j < moduleData.lessons.length; j++) {
      const lessonData = moduleData.lessons[j]
      const lessonId = generateId()

      const { error: lessonError } = await supabase.from('Lesson').insert({
        id: lessonId,
        title: lessonData.title,
        description: lessonData.description,
        moduleId: moduleId,
        orderIndex: j,
        duration: lessonData.duration,
        videoUrl: null, // Videos to be added later
        cloudStoragePath: null,
        createdAt: now,
        updatedAt: now,
      })

      if (lessonError) {
        console.error(`    Error creating lesson "${lessonData.title}": ${lessonError.message}`)
      } else {
        console.log(`  ✓ Lesson ${j + 1}: ${lessonData.title}`)
      }
    }

    console.log('')
  }

  console.log('Course data seeding complete!')
  console.log(`Created ${courseModules.length} modules with ${courseModules.reduce((sum, m) => sum + m.lessons.length, 0)} lessons total.`)
}

// Run the seed
seedCourseData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exit(1)
  })
