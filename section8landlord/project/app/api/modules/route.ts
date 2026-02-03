import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Fetch modules with their lessons and quizzes
    const { data: modules, error } = await (supabaseAdmin.from('Module') as any)
      .select(`
        *,
        lessons:Lesson(*)
      `)
      .order('orderIndex', { ascending: true })

    if (error) {
      console.error('Error fetching modules:', error)
      return NextResponse.json(
        { error: 'Failed to fetch modules' },
        { status: 500 }
      )
    }

    // Fetch quizzes separately and attach to modules
    const { data: quizzes } = await (supabaseAdmin.from('Quiz') as any)
      .select('*')
      .order('orderIndex', { ascending: true })

    // Sort lessons and attach quizzes to modules
    const modulesWithData = modules?.map((module: any) => ({
      ...module,
      lessons: (module.lessons || []).sort((a: any, b: any) => a.orderIndex - b.orderIndex),
      quizzes: (quizzes || []).filter((q: any) => q.moduleId === module.id),
    })) || []

    return NextResponse.json({ modules: modulesWithData })
  } catch (error) {
    console.error('Error fetching modules:', error)
    return NextResponse.json(
      { error: 'Failed to fetch modules' },
      { status: 500 }
    )
  }
}
