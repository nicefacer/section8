import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
dotenv.config()

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

async function checkVideos() {
  const { data: lessons } = await supabase
    .from('Lesson')
    .select('title, videoUrl')
    .in('title', [
      'Lease Agreements & Move-In Process',
      'Cash Flow Analysis Deep Dive',
      'Cash Flow Analysis Deep Dive - Part 2',
      'The Section 8 Marketing Advantage'
    ])
    .order('title')

  console.log('Updated Lessons:')
  lessons?.forEach(lesson => {
    console.log(`- ${lesson.title}: ${lesson.videoUrl || 'No URL'}`)
  })
}

checkVideos().then(() => process.exit(0))
