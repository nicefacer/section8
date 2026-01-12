import { PrismaClient, UserRole, QuestionType } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Create default admin user
  const hashedPassword = await bcrypt.hash('johndoe123', 10)
  const adminUser = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      name: 'Admin User',
      password: hashedPassword,
      role: UserRole.INSTRUCTOR,
    },
  })

  console.log('✓ Created admin user:', adminUser.email)

  // Define the 11 modules based on the ebook chapters
  const modulesData = [
    {
      chapterNumber: 1,
      title: 'The Section 8 Reality Check',
      description: 'Understanding what Section 8 really is, the truth about income potential, and why it beats other strategies.',
      lessons: [
        { title: 'Understanding What Section 8 Really Is', description: 'Learn the fundamentals of the Housing Choice Voucher program and how it works.' },
        { title: 'The $200,000/Month Truth', description: 'Discover the realistic expectations and mathematical path to building substantial Section 8 income.' },
        { title: 'Why Section 8 Beats Other Strategies', description: 'Compare Section 8 investing to other real estate strategies and understand its unique advantages.' },
      ],
    },
    {
      chapterNumber: 2,
      title: 'Building Your Foundation',
      description: 'Correct entity structure, banking systems, and setting up for success.',
      lessons: [
        { title: 'Correct Entity Structure', description: 'Learn how to properly structure your business entities for asset protection and tax benefits.' },
        { title: 'Banking and Financial Systems', description: 'Set up the right banking infrastructure to manage your Section 8 portfolio efficiently.' },
        { title: 'Setting Up for Success', description: 'Create the systems and processes that will support your growing rental business.' },
        { title: 'Building Your Team', description: 'Identify and recruit the key team members needed for successful Section 8 investing.' },
      ],
    },
    {
      chapterNumber: 3,
      title: 'Market Selection Strategy',
      description: 'Best Section 8 states, county-level analysis, and understanding payment standards.',
      lessons: [
        { title: 'Best Section 8 States for 2024-2025', description: 'Discover which states offer the best opportunities for Section 8 investors right now.' },
        { title: 'County-Level Analysis', description: 'Learn how to analyze specific counties and markets for Section 8 potential.' },
        { title: 'Understanding Payment Standards and FMRs', description: 'Master Fair Market Rents and how payment standards affect your cash flow.' },
        { title: 'Using the Market Selection Spreadsheet', description: 'Hands-on tutorial for using the toolkit spreadsheet to compare markets.' },
      ],
    },
    {
      chapterNumber: 4,
      title: 'Risk, Regulation & Failure Modes',
      description: 'Understanding real risks, PHA failures, inspection issues, and political risks.',
      lessons: [
        { title: 'The Three Real Risks', description: 'Identify and understand the primary risk factors in Section 8 investing.' },
        { title: 'When PHAs Fail (And How to Survive It)', description: 'Learn what happens when Public Housing Authorities have problems and how to protect yourself.' },
        { title: 'Inspection Failure Over Time', description: 'Understand common inspection issues and how properties degrade without proper maintenance.' },
        { title: 'Tenant Damage & Behavior Reality', description: 'Set realistic expectations about tenant issues and how to manage them.' },
      ],
    },
    {
      chapterNumber: 5,
      title: 'Property Acquisition',
      description: 'Finding Section 8-friendly properties, deal analysis, and financing strategies.',
      lessons: [
        { title: 'Finding Section 8-Friendly Properties', description: 'Discover where and how to find properties that work well for Section 8.' },
        { title: 'Deal Analysis Framework', description: 'Learn the systematic approach to analyzing any potential Section 8 property.' },
        { title: 'Using the Deal Analysis Calculator', description: 'Master the toolkit calculator to evaluate cash flow and ROI.' },
        { title: 'Financing Strategies', description: 'Explore financing options specifically suited for Section 8 properties.' },
      ],
    },
    {
      chapterNumber: 6,
      title: 'The Inspection Process',
      description: 'HUD Quality Standards, pre-inspection preparation, and passing on the first try.',
      lessons: [
        { title: 'HUD Quality Standards (HQS) and NSPIRE', description: 'Understand the inspection standards your properties must meet.' },
        { title: 'Pre-Inspection Preparation', description: 'Learn the step-by-step checklist to prepare your property before inspection.' },
        { title: 'Passing on the First Try', description: 'Master the strategies to ensure your properties pass inspection without delays.' },
        { title: 'Common Inspection Failures and Fixes', description: 'Learn what typically causes failures and how to address them quickly.' },
      ],
    },
    {
      chapterNumber: 7,
      title: 'Tenant Screening and Selection',
      description: 'The five-step screening system, working with PHAs, and the HAP contract.',
      lessons: [
        { title: 'The Five-Step Screening System', description: 'Implement a systematic approach to screening Section 8 tenants.' },
        { title: 'Working with PHAs', description: 'Build professional relationships with Public Housing Authorities.' },
        { title: 'The HAP Contract', description: 'Understand every aspect of the Housing Assistance Payment contract.' },
      ],
    },
    {
      chapterNumber: 8,
      title: 'Property Management Systems',
      description: 'Monthly operations, maintenance management, and compliance documentation.',
      lessons: [
        { title: 'Monthly Operations Flow', description: 'Establish efficient monthly routines for managing your Section 8 properties.' },
        { title: 'Maintenance Management', description: 'Create systems for handling maintenance requests and emergencies.' },
        { title: 'Compliance and Documentation', description: 'Learn what records to keep and how to stay compliant with HUD regulations.' },
        { title: 'Self-Management vs Hiring a PM', description: 'Decide when to manage yourself and when to hire professional management.' },
      ],
    },
    {
      chapterNumber: 9,
      title: 'Financial Optimization',
      description: 'Cash flow analysis, tax strategies, and ROI maximization.',
      lessons: [
        { title: 'Cash Flow Analysis', description: 'Deep dive into analyzing and optimizing your property cash flows.' },
        { title: 'Tax Strategies', description: 'Learn tax benefits and strategies specific to Section 8 rental properties.' },
        { title: 'ROI Maximization', description: 'Discover techniques to maximize returns on your Section 8 investments.' },
        { title: 'Refinancing and Cash-Out Strategies', description: 'Learn when and how to refinance properties to access equity.' },
      ],
    },
    {
      chapterNumber: 10,
      title: 'Scaling to $200K/Month',
      description: 'The 48-month roadmap, capital raising, and apartment acquisitions.',
      lessons: [
        { title: 'The 48-Month Roadmap', description: 'Follow the systematic path from zero to substantial Section 8 income.' },
        { title: 'Capital Raising Strategies', description: 'Learn how to raise capital from investors to scale your portfolio.' },
        { title: 'Apartment Acquisitions', description: 'Master the transition from single-family to multi-family Section 8 properties.' },
        { title: 'Building Your Operations Team', description: 'Scale your team and systems to manage a large portfolio.' },
      ],
    },
    {
      chapterNumber: 11,
      title: 'Your 90-Day Action Plan',
      description: 'Week-by-week implementation, milestone tracking, and long-term success blueprint.',
      lessons: [
        { title: 'Week-by-Week Implementation', description: 'Get your detailed action plan for the first 90 days.' },
        { title: 'Milestone Tracking', description: 'Learn how to track your progress and stay accountable.' },
        { title: 'Long-Term Success Blueprint', description: 'Develop your personalized long-term plan for Section 8 success.' },
        { title: 'Course Completion and Next Steps', description: 'Review your learning and plan your next actions.' },
      ],
    },
    {
      chapterNumber: 12,
      title: 'Marketing and Tenant Acquisition',
      description: 'Creating your ideal tenant profile, building tenant pipelines, and developing effective marketing strategies.',
      lessons: [
        { title: 'Creating Your Kind of Tenants', description: 'Define your ideal tenant profile and learn how to attract quality Section 8 tenants.' },
        { title: 'Where to Find Your Tenants', description: 'Discover the best channels and locations to connect with prospective Section 8 tenants.' },
        { title: 'Building Your Tenant List', description: 'Create and maintain a robust database of qualified tenant prospects.' },
        { title: 'Developing a Tenant Pipeline', description: 'Establish systems for consistent tenant flow and reduce vacancy periods.' },
        { title: 'Marketing Budgets and ROI', description: 'Learn how to set effective marketing budgets and measure your return on investment.' },
      ],
    },
  ]

  // Create modules and lessons
  for (const moduleData of modulesData) {
    const module = await prisma.module.create({
      data: {
        chapterNumber: moduleData.chapterNumber,
        title: moduleData.title,
        description: moduleData.description,
        orderIndex: moduleData.chapterNumber,
      },
    })

    console.log(`✓ Created module ${module.chapterNumber}: ${module.title}`)

    // Create lessons for this module
    for (let i = 0; i < moduleData.lessons.length; i++) {
      const lessonData = moduleData.lessons[i]
      await prisma.lesson.create({
        data: {
          title: lessonData.title,
          description: lessonData.description,
          moduleId: module.id,
          orderIndex: i,
        },
      })
    }

    console.log(`  ✓ Created ${moduleData.lessons.length} lessons`)

    // Create a quiz for this module
    const quiz = await prisma.quiz.create({
      data: {
        title: `${module.title} - Assessment`,
        description: `Test your knowledge of ${module.title}`,
        moduleId: module.id,
        passingScore: 80,
        orderIndex: 0,
      },
    })

    // Create sample questions for the quiz
    const sampleQuestions = generateSampleQuestions(moduleData.chapterNumber, moduleData.title)
    for (let i = 0; i < sampleQuestions.length; i++) {
      await prisma.question.create({
        data: {
          ...sampleQuestions[i],
          quizId: quiz.id,
          orderIndex: i,
        },
      })
    }

    console.log(`  ✓ Created quiz with ${sampleQuestions.length} questions\n`)
  }

  console.log('\n✅ Seed completed successfully!')
  console.log('\nDefault credentials:')
  console.log('Email: john@doe.com')
  console.log('Password: johndoe123')
  console.log('Role: INSTRUCTOR\n')
}

function generateSampleQuestions(chapterNumber: number, moduleTitle: string) {
  const questionsByChapter: Record<number, any[]> = {
    1: [
      {
        question: 'What is the official name of the Section 8 program?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['Housing Choice Voucher Program', 'Public Housing Assistance', 'Federal Rental Support', 'Low Income Housing Program'],
        correctAnswer: 'Housing Choice Voucher Program',
        explanation: 'Section 8 is officially known as the Housing Choice Voucher (HCV) program.',
      },
      {
        question: 'The government pays the majority of rent directly to the landlord every month.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'The PHA pays the housing assistance payment (HAP) directly to landlords.',
      },
      {
        question: 'What percentage of their income do Section 8 tenants typically pay toward rent?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['30%', '50%', '10%', '70%'],
        correctAnswer: '30%',
        explanation: 'Section 8 tenants pay approximately 30% of their adjusted income toward rent.',
      },
    ],
    2: [
      {
        question: 'Proper entity structure is important for asset protection in Section 8 investing.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Correct entity structure protects your personal assets and provides tax benefits.',
      },
      {
        question: 'Which type of entity is commonly used for holding rental properties?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['LLC', 'Sole Proprietorship', 'Personal Name', 'Corporation'],
        correctAnswer: 'LLC',
        explanation: 'LLCs provide liability protection while offering tax flexibility for rental properties.',
      },
    ],
    3: [
      {
        question: 'What does FMR stand for in Section 8 investing?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['Fair Market Rent', 'Federal Monthly Rate', 'Fixed Market Revenue', 'Federal Market Regulation'],
        correctAnswer: 'Fair Market Rent',
        explanation: 'FMR (Fair Market Rent) is the basis for payment standards in the Section 8 program.',
      },
      {
        question: 'All counties in the same state have identical Section 8 payment standards.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation: 'Payment standards vary significantly by county based on local market conditions.',
      },
    ],
    4: [
      {
        question: 'What is one of the main risks in Section 8 investing?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['PHA payment delays', 'Too much demand', 'Properties appreciating too fast', 'Too many qualified tenants'],
        correctAnswer: 'PHA payment delays',
        explanation: 'While rare, PHA administrative issues can cause payment delays or complications.',
      },
      {
        question: 'Section 8 properties never require maintenance or repairs.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation: 'Like all rental properties, Section 8 units require ongoing maintenance and repairs.',
      },
    ],
    5: [
      {
        question: 'What should you analyze before purchasing a Section 8 property?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['Cash flow and ROI', 'Only the purchase price', 'Only the location', 'Just the property condition'],
        correctAnswer: 'Cash flow and ROI',
        explanation: 'Comprehensive deal analysis includes cash flow, ROI, financing costs, and potential issues.',
      },
      {
        question: 'All properties are equally suitable for Section 8 tenants.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation: 'Properties must meet HQS/NSPIRE standards and be in appropriate locations.',
      },
    ],
    6: [
      {
        question: 'What does HQS stand for?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['Housing Quality Standards', 'Housing Qualification System', 'High Quality Specifications', 'Housing Quick Standards'],
        correctAnswer: 'Housing Quality Standards',
        explanation: 'HQS are the inspection standards that Section 8 properties must meet.',
      },
      {
        question: 'Properties should be prepared before the Section 8 inspection.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Pre-inspection preparation increases the likelihood of passing on the first try.',
      },
    ],
    7: [
      {
        question: 'What is the HAP contract?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['Housing Assistance Payment contract between landlord and PHA', 'Tenant lease agreement', 'Property purchase agreement', 'Bank loan document'],
        correctAnswer: 'Housing Assistance Payment contract between landlord and PHA',
        explanation: 'The HAP contract establishes the terms for government rent payments to landlords.',
      },
      {
        question: 'Landlords should skip tenant screening since tenants are already approved by the PHA.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation: 'Landlords should always conduct their own screening beyond PHA voucher approval.',
      },
    ],
    8: [
      {
        question: 'What is a key component of property management systems?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['Maintenance management', 'Ignoring tenant requests', 'Avoiding documentation', 'Skipping inspections'],
        correctAnswer: 'Maintenance management',
        explanation: 'Systematic maintenance management is crucial for Section 8 compliance and property value.',
      },
      {
        question: 'Documentation and compliance are important for Section 8 landlords.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Proper documentation is essential for maintaining HAP contracts and compliance.',
      },
    ],
    9: [
      {
        question: 'What should Section 8 investors focus on for optimization?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['Cash flow and ROI maximization', 'Purchasing as many properties as possible', 'Only property appreciation', 'Avoiding all expenses'],
        correctAnswer: 'Cash flow and ROI maximization',
        explanation: 'Financial optimization focuses on maximizing returns through cash flow and strategic decisions.',
      },
      {
        question: 'There are no tax benefits to owning rental properties.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'False',
        explanation: 'Rental properties offer significant tax benefits including depreciation and expense deductions.',
      },
    ],
    10: [
      {
        question: 'What is necessary to scale to larger Section 8 portfolios?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['Capital, systems, and team', 'Just luck', 'Only personal savings', 'No planning needed'],
        correctAnswer: 'Capital, systems, and team',
        explanation: 'Scaling requires capital resources, operational systems, and a capable team.',
      },
      {
        question: 'Moving from single-family to multi-family properties requires different skills.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Multi-family investing requires additional knowledge of commercial financing and operations.',
      },
    ],
    11: [
      {
        question: 'What is the purpose of the 90-day action plan?',
        type: QuestionType.MULTIPLE_CHOICE,
        options: ['To provide structured implementation guidance', 'To delay getting started', 'To confuse students', 'To avoid taking action'],
        correctAnswer: 'To provide structured implementation guidance',
        explanation: 'The 90-day plan provides a clear roadmap for implementing the Section 8 system.',
      },
      {
        question: 'Tracking milestones helps maintain accountability and measure progress.',
        type: QuestionType.TRUE_FALSE,
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Milestone tracking is essential for staying on course and achieving your goals.',
      },
    ],
  }

  return questionsByChapter[chapterNumber] || []
}

main()
  .catch((e) => {
    console.error('Error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
