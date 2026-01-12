import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { CourseClient } from './course-client'

export default async function CoursePage({
  searchParams,
}: {
  searchParams: { module?: string; lesson?: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/login')
  }

  const userId = (session.user as any).id

  // Fetch all modules with lessons
  const modules = await prisma.module.findMany({
    orderBy: { orderIndex: 'asc' },
    include: {
      lessons: {
        orderBy: { orderIndex: 'asc' },
      },
      quizzes: {
        orderBy: { orderIndex: 'asc' },
      },
    },
  })

  // Fetch user progress
  const progress = await prisma.progress.findMany({
    where: { userId },
  })

  // Determine current module and lesson
  let currentModule = modules[0]
  let currentLesson = currentModule?.lessons?.[0]

  if (searchParams.module) {
    const foundModule = modules.find((m) => m.id === searchParams.module)
    if (foundModule) {
      currentModule = foundModule
      currentLesson = foundModule.lessons[0]
    }
  }

  if (searchParams.lesson) {
    const foundLesson = currentModule?.lessons.find(
      (l) => l.id === searchParams.lesson
    )
    if (foundLesson) {
      currentLesson = foundLesson
    }
  }

  // Find lesson progress
  const lessonProgress = currentLesson
    ? await prisma.progress.findUnique({
        where: {
          userId_lessonId: {
            userId,
            lessonId: currentLesson.id,
          },
        },
      })
    : null

  return (
    <CourseClient
      modules={modules}
      progress={progress}
      currentModule={currentModule}
      currentLesson={currentLesson}
      lessonProgress={lessonProgress}
    />
  )
}
