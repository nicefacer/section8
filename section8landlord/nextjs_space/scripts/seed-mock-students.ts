import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const mockStudents = [
  { name: 'Michael Anderson', email: 'michael.anderson@example.com', adminNumber: 'STU-001' },
  { name: 'Sarah Johnson', email: 'sarah.johnson@example.com', adminNumber: 'STU-002' },
  { name: 'David Martinez', email: 'david.martinez@example.com', adminNumber: 'STU-003' },
  { name: 'Emily Rodriguez', email: 'emily.rodriguez@example.com', adminNumber: 'STU-004' },
  { name: 'James Wilson', email: 'james.wilson@example.com', adminNumber: 'STU-005' },
  { name: 'Jennifer Brown', email: 'jennifer.brown@example.com', adminNumber: 'STU-006' },
  { name: 'Robert Davis', email: 'robert.davis@example.com', adminNumber: 'STU-007' },
  { name: 'Lisa Thompson', email: 'lisa.thompson@example.com', adminNumber: 'STU-008' },
  { name: 'William Garcia', email: 'william.garcia@example.com', adminNumber: 'STU-009' },
  { name: 'Jessica Moore', email: 'jessica.moore@example.com', adminNumber: 'STU-010' },
  { name: 'Christopher Lee', email: 'christopher.lee@example.com', adminNumber: 'STU-011' },
  { name: 'Ashley White', email: 'ashley.white@example.com', adminNumber: 'STU-012' },
  { name: 'Daniel Harris', email: 'daniel.harris@example.com', adminNumber: 'STU-013' },
  { name: 'Amanda Clark', email: 'amanda.clark@example.com', adminNumber: 'STU-014' },
  { name: 'Matthew Lewis', email: 'matthew.lewis@example.com', adminNumber: 'STU-015' },
  { name: 'Michelle Walker', email: 'michelle.walker@example.com', adminNumber: 'STU-016' },
  { name: 'Joshua Hall', email: 'joshua.hall@example.com', adminNumber: 'STU-017' },
  { name: 'Stephanie Allen', email: 'stephanie.allen@example.com', adminNumber: 'STU-018' },
  { name: 'Andrew Young', email: 'andrew.young@example.com', adminNumber: 'STU-019' },
  { name: 'Nicole King', email: 'nicole.king@example.com', adminNumber: 'STU-020' },
]

const discussionTopics = [
  {
    title: 'Tips for Finding Quality Section 8 Tenants',
    content: 'I recently started working with Section 8 tenants and I\'m curious - what are your best practices for screening applicants? I want to make sure I\'m selecting reliable tenants while staying compliant with fair housing laws.',
  },
  {
    title: 'Property Inspection Checklist Discussion',
    content: 'What items do you include in your pre-inspection checklist before the housing authority visit? I want to make sure I don\'t miss anything important that could delay approval.',
  },
  {
    title: 'Managing Rent Payments with Housing Vouchers',
    content: 'How do you handle the coordination between tenant portion and housing authority portion of rent? Any tips for keeping accurate records and avoiding payment delays?',
  },
  {
    title: 'Marketing Properties to Section 8 Tenants',
    content: 'Where do you advertise your Section 8 properties? I\'ve tried a few platforms but want to know what works best for reaching qualified applicants.',
  },
  {
    title: 'Dealing with Failed Inspections',
    content: 'My property failed inspection due to minor issues. How quickly do you typically address these problems and get re-inspected? What\'s been your experience?',
  },
  {
    title: 'Fair Market Rent vs Actual Rent',
    content: 'In my area, the FMR seems lower than market rent. How do you decide on pricing when working with Section 8? Do you adjust to FMR or try to negotiate?',
  },
  {
    title: 'Lease Agreement Best Practices',
    content: 'What specific clauses do you include in your lease agreements for Section 8 tenants? Any must-haves beyond the standard rental agreement?',
  },
  {
    title: 'Communication with Housing Authority',
    content: 'How often do you communicate with the local housing authority? What\'s the best way to build a good working relationship with them?',
  },
  {
    title: 'Handling Maintenance Requests',
    content: 'Do you have different procedures for maintenance when working with Section 8? I know inspections are important, so wondering how you balance responsiveness with documentation.',
  },
  {
    title: 'Success Story: First Section 8 Tenant',
    content: 'Just wanted to share - I successfully placed my first Section 8 tenant! The process took about 6 weeks from application to move-in. Happy to answer questions for others just starting out.',
  },
  {
    title: 'Understanding Payment Standards',
    content: 'Can someone explain how payment standards work in relation to FMR? I\'m getting confused by the different percentages and how they apply to my rental rate.',
  },
  {
    title: 'Tenant Move-Out Process',
    content: 'What\'s your move-out process for Section 8 tenants? Do you need to notify the housing authority, or is that the tenant\'s responsibility?',
  },
  {
    title: 'Annual Inspections Preparation',
    content: 'How far in advance do you prepare for annual HQS inspections? Do you do a walk-through with the tenant beforehand?',
  },
  {
    title: 'Rent Increases with Section 8',
    content: 'How do you handle rent increases when you have Section 8 tenants? What\'s the proper protocol for requesting adjustments from the housing authority?',
  },
  {
    title: 'Property Maintenance Standards',
    content: 'What level of property maintenance do you maintain for Section 8 rentals compared to market-rate rentals? Any differences in your approach?',
  },
]

const discussionComments = [
  'Great question! I always verify employment history and check references thoroughly.',
  'Thanks for sharing this! Very helpful information.',
  'I had a similar experience. What worked for me was...',
  'This is exactly what I needed to know. Appreciate the detailed response!',
  'Have you tried reaching out to your local housing authority about this?',
  'In my experience, it usually takes about 2-3 weeks to resolve.',
  'I recommend documenting everything in writing.',
  'That makes sense. Thanks for clarifying!',
  'I disagree slightly - in my area, the process is a bit different.',
  'Excellent point! I hadn\'t considered that angle.',
  'Could you elaborate more on this? I\'m curious about the specifics.',
  'This worked perfectly for me too! Highly recommend.',
  'Be careful with that approach - make sure it\'s compliant with local laws.',
  'I struggled with this at first, but found a solution that works great.',
  'Thanks everyone for the insights! This community is amazing.',
  'Does anyone else have experience with this situation?',
  'I would suggest consulting with a lawyer just to be safe.',
  'That\'s a common mistake - here\'s what I learned...',
  'Great discussion! Learning so much from everyone here.',
  'Keep us updated on how this works out!',
]

async function main() {
  console.log('🌱 Starting to seed mock students...')

  // Delete existing mock students if they exist
  console.log('🧹 Cleaning up existing mock students...')
  const mockEmails = mockStudents.map(s => s.email)
  await prisma.user.deleteMany({
    where: { email: { in: mockEmails } },
  })
  console.log('   ✓ Cleanup complete')

  // Get all lessons for progress tracking
  const lessons = await prisma.lesson.findMany({
    select: { id: true },
    orderBy: { orderIndex: 'asc' },
  })

  const totalLessons = lessons.length
  console.log(`📚 Found ${totalLessons} lessons`)

  // Default password for all mock students
  const hashedPassword = await bcrypt.hash('Student123!', 10)

  // Create students with varying completion rates (40-70%)
  for (let i = 0; i < mockStudents.length; i++) {
    const studentData = mockStudents[i]
    
    // Calculate random completion percentage between 40-70%
    const completionPercentage = Math.floor(Math.random() * 31) + 40 // 40-70
    const lessonsToComplete = Math.floor((completionPercentage / 100) * totalLessons)

    console.log(`\n👤 Creating student ${i + 1}/20: ${studentData.name} (${completionPercentage}% progress)`)

    // Create user
    const user = await prisma.user.create({
      data: {
        name: studentData.name,
        email: studentData.email,
        password: hashedPassword,
        role: 'STUDENT',
        emailVerified: new Date(),
        createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000), // Random date within last 90 days
      },
    })

    console.log(`   ✓ User created: ${user.email}`)

    // Create progress for completed lessons
    const lessonsToMark = lessons.slice(0, lessonsToComplete)
    for (const lesson of lessonsToMark) {
      await prisma.progress.create({
        data: {
          userId: user.id,
          lessonId: lesson.id,
          completed: true,
          completedAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000), // Random date within last 60 days
        },
      })
    }

    console.log(`   ✓ Created progress for ${lessonsToComplete} lessons`)

    // Create some quiz attempts (random 2-5 quizzes)
    const quizzes = await prisma.quiz.findMany({
      select: { id: true, questions: { select: { id: true, correctAnswer: true } } },
      take: Math.floor(Math.random() * 4) + 2, // 2-5 quizzes
    })

    for (const quiz of quizzes) {
      const score = Math.floor(Math.random() * 31) + 70 // 70-100% score
      const totalQuestions = quiz.questions.length
      const correctAnswers = Math.floor((score / 100) * totalQuestions)

      const attempt = await prisma.quizAttempt.create({
        data: {
          userId: user.id,
          quizId: quiz.id,
          score,
          passed: score >= 70,
          completedAt: new Date(Date.now() - Math.random() * 50 * 24 * 60 * 60 * 1000),
        },
      })

      // Create answers for the quiz
      for (let j = 0; j < quiz.questions.length; j++) {
        const question = quiz.questions[j]
        const isCorrect = j < correctAnswers
        await prisma.answer.create({
          data: {
            attemptId: attempt.id,
            questionId: question.id,
            selectedAnswer: isCorrect ? question.correctAnswer : 'Wrong Answer',
            isCorrect,
          },
        })
      }
    }

    console.log(`   ✓ Created ${quizzes.length} quiz attempts`)

    // Every 3rd student creates a discussion topic
    if (i % 3 === 0 && i / 3 < discussionTopics.length) {
      const topicIndex = Math.floor(i / 3)
      const topic = discussionTopics[topicIndex]
      
      const discussion = await prisma.discussion.create({
        data: {
          title: topic.title,
          content: topic.content,
          userId: user.id,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Within last 30 days
        },
      })

      console.log(`   ✓ Created discussion: "${topic.title}"`)

      // Add 2-4 comments from other students
      const numComments = Math.floor(Math.random() * 3) + 2
      for (let c = 0; c < numComments; c++) {
        const randomComment = discussionComments[Math.floor(Math.random() * discussionComments.length)]
        await prisma.comment.create({
          data: {
            content: randomComment,
            discussionId: discussion.id,
            userId: user.id, // For now, same user; will be randomized later
            createdAt: new Date(discussion.createdAt.getTime() + Math.random() * 10 * 24 * 60 * 60 * 1000),
          },
        })
      }

      console.log(`   ✓ Added ${numComments} comments to discussion`)
    }

    // Add some activity (random lesson views)
    const recentLessons = lessons.slice(0, Math.min(lessonsToComplete + 3, totalLessons))
    for (let j = 0; j < Math.min(5, recentLessons.length); j++) {
      await prisma.activityEvent.create({
        data: {
          userId: user.id,
          eventType: 'DISCUSSION_POST',
          eventData: JSON.stringify({ lessonId: recentLessons[j].id }),
          createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Within last week
        },
      })
    }

    console.log(`   ✓ Created activity events`)
  }

  // Now go back and randomize discussion comments among all students
  console.log('\n🔄 Randomizing discussion comments among students...')
  
  const allUsers = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    select: { id: true },
  })

  const allComments = await prisma.comment.findMany()
  
  for (const comment of allComments) {
    const randomUser = allUsers[Math.floor(Math.random() * allUsers.length)]
    await prisma.comment.update({
      where: { id: comment.id },
      data: { userId: randomUser.id },
    })
  }

  console.log(`   ✓ Randomized ${allComments.length} comments`)

  // Add some likes and votes to discussions
  console.log('\n❤️ Adding discussion engagement (likes, votes)...')
  
  const discussions = await prisma.discussion.findMany()
  
  for (const discussion of discussions) {
    // 40-80% of students like each discussion
    const likersCount = Math.floor(allUsers.length * (Math.random() * 0.4 + 0.4))
    const shuffledUsers = [...allUsers].sort(() => Math.random() - 0.5)
    
    for (let i = 0; i < likersCount; i++) {
      try {
        await prisma.discussionLike.create({
          data: {
            discussionId: discussion.id,
            userId: shuffledUsers[i].id,
          },
        })
      } catch (e) {
        // Ignore duplicate likes
      }
    }

    // Add upvotes/downvotes (more upvotes than downvotes)
    const votersCount = Math.floor(allUsers.length * (Math.random() * 0.3 + 0.3))
    const upvoteRatio = 0.8 // 80% upvotes
    
    for (let i = 0; i < votersCount; i++) {
      const isUpvote = Math.random() < upvoteRatio
      try {
        await prisma.discussionVote.create({
          data: {
            discussionId: discussion.id,
            userId: shuffledUsers[likersCount + i]?.id || shuffledUsers[i].id,
            value: isUpvote ? 1 : -1,
          },
        })

        // Update discussion counts
        await prisma.discussion.update({
          where: { id: discussion.id },
          data: {
            upvotes: { increment: isUpvote ? 1 : 0 },
            downvotes: { increment: isUpvote ? 0 : 1 },
          },
        })
      } catch (e) {
        // Ignore duplicate votes
      }
    }

    // Add random view counts
    await prisma.discussion.update({
      where: { id: discussion.id },
      data: {
        viewCount: Math.floor(Math.random() * 50) + 20, // 20-70 views
      },
    })
  }

  console.log(`   ✓ Added engagement to ${discussions.length} discussions`)

  console.log('\n✅ Mock students seeding completed!')
  console.log('\n📊 Summary:')
  console.log(`   • Created ${mockStudents.length} student accounts`)
  console.log(`   • Admin numbers: STU-001 to STU-020`)
  console.log(`   • Course completion: 40-70% per student`)
  console.log(`   • Created ${discussionTopics.length} discussion topics`)
  console.log(`   • Added comments, likes, votes, and views`)
  console.log(`   • Login credentials for all: password "Student123!"`)
  console.log('\n🎉 Platform now looks active and engaging!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding mock students:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
