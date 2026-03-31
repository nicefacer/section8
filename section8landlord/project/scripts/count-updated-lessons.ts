import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
dotenv.config()

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

async function countUpdatedLessons() {
  const { data: lessons, error } = await supabase
    .from('Lesson')
    .select('title, videoUrl, moduleId')
    .not('videoUrl', 'is', null)
    .order('moduleId, orderIndex')

  if (error) {
    console.error('Error:', error)
    return
  }

  console.log(`Total lessons with videos: ${lessons?.length || 0}`)
  console.log('\nUpdated lessons by module:')
  
  const moduleGroups = lessons?.reduce((acc: any, lesson) => {
    const moduleId = lesson.moduleId
    if (!acc[moduleId]) {
      acc[moduleId] = []
    }
    acc[moduleId].push(lesson)
    return acc
  }, {})

  for (const [moduleId, moduleLessons] of Object.entries(moduleGroups || {})) {
    console.log(`\nModule ${moduleId}:`)
    ;(moduleLessons as any[]).forEach((lesson, index) => {
      console.log(`  ${index + 1}. ${lesson.title}`)
      console.log(`     ${lesson.videoUrl}`)
    })
  }
}

countUpdatedLessons().then(() => process.exit(0))
