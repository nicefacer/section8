/**
 * Seed Data for Leaderboard and Discussions
 * 
 * This creates a lively community feel with realistic mock students,
 * discussions, and engagement metrics.
 */

// Mock student profiles (diverse names representing actual students)
export const mockStudents = [
  { id: 'mock_001', name: 'Marcus Johnson', avatar: '👨🏿‍💼', city: 'Atlanta, GA', lessonsCompleted: 42, quizAvg: 94, discussions: 15, online: true },
  { id: 'mock_002', name: 'Sarah Williams', avatar: '👩🏻‍💼', city: 'Houston, TX', lessonsCompleted: 38, quizAvg: 91, discussions: 12, online: true },
  { id: 'mock_003', name: 'DeShawn Thompson', avatar: '👨🏾‍💼', city: 'Memphis, TN', lessonsCompleted: 35, quizAvg: 88, discussions: 18, online: false },
  { id: 'mock_004', name: 'Jennifer Davis', avatar: '👩🏽‍💼', city: 'Dallas, TX', lessonsCompleted: 33, quizAvg: 92, discussions: 8, online: true },
  { id: 'mock_005', name: 'Anthony Brown', avatar: '👨🏿‍💼', city: 'Birmingham, AL', lessonsCompleted: 31, quizAvg: 85, discussions: 22, online: false },
  { id: 'mock_006', name: 'Michelle Lee', avatar: '👩🏻‍💼', city: 'Charlotte, NC', lessonsCompleted: 29, quizAvg: 90, discussions: 10, online: true },
  { id: 'mock_007', name: 'Terrance Moore', avatar: '👨🏾‍💼', city: 'Jacksonville, FL', lessonsCompleted: 28, quizAvg: 87, discussions: 14, online: false },
  { id: 'mock_008', name: 'Lisa Martinez', avatar: '👩🏽‍💼', city: 'Phoenix, AZ', lessonsCompleted: 27, quizAvg: 93, discussions: 6, online: true },
  { id: 'mock_009', name: 'Kevin Jackson', avatar: '👨🏿‍💼', city: 'Indianapolis, IN', lessonsCompleted: 26, quizAvg: 89, discussions: 16, online: true },
  { id: 'mock_010', name: 'Amanda White', avatar: '👩🏻‍💼', city: 'Columbus, OH', lessonsCompleted: 25, quizAvg: 86, discussions: 9, online: false },
  { id: 'mock_011', name: 'Darnell Harris', avatar: '👨🏾‍💼', city: 'San Antonio, TX', lessonsCompleted: 24, quizAvg: 91, discussions: 11, online: true },
  { id: 'mock_012', name: 'Rachel Green', avatar: '👩🏼‍💼', city: 'Nashville, TN', lessonsCompleted: 23, quizAvg: 84, discussions: 7, online: false },
  { id: 'mock_013', name: 'Jamal Wilson', avatar: '👨🏿‍💼', city: 'New Orleans, LA', lessonsCompleted: 22, quizAvg: 88, discussions: 20, online: true },
  { id: 'mock_014', name: 'Nicole Taylor', avatar: '👩🏽‍💼', city: 'Raleigh, NC', lessonsCompleted: 21, quizAvg: 95, discussions: 5, online: false },
  { id: 'mock_015', name: 'Brandon Clark', avatar: '👨🏾‍💼', city: 'Oklahoma City, OK', lessonsCompleted: 20, quizAvg: 82, discussions: 13, online: true },
  { id: 'mock_016', name: 'Stephanie Adams', avatar: '👩🏻‍💼', city: 'Louisville, KY', lessonsCompleted: 19, quizAvg: 90, discussions: 4, online: false },
  { id: 'mock_017', name: 'Rashid Ahmed', avatar: '👨🏽‍💼', city: 'Richmond, VA', lessonsCompleted: 18, quizAvg: 87, discussions: 17, online: true },
  { id: 'mock_018', name: 'Kimberly Nelson', avatar: '👩🏿‍💼', city: 'Milwaukee, WI', lessonsCompleted: 17, quizAvg: 83, discussions: 8, online: false },
  { id: 'mock_019', name: 'Carlos Rodriguez', avatar: '👨🏽‍💼', city: 'Tucson, AZ', lessonsCompleted: 16, quizAvg: 89, discussions: 6, online: true },
  { id: 'mock_020', name: 'Brittany Scott', avatar: '👩🏼‍💼', city: 'Kansas City, MO', lessonsCompleted: 15, quizAvg: 91, discussions: 3, online: false },
  { id: 'mock_021', name: 'Tyrone Washington', avatar: '👨🏿‍💼', city: 'Baton Rouge, LA', lessonsCompleted: 14, quizAvg: 85, discussions: 19, online: true },
  { id: 'mock_022', name: 'Emily Chen', avatar: '👩🏻‍💼', city: 'Las Vegas, NV', lessonsCompleted: 13, quizAvg: 94, discussions: 2, online: false },
  { id: 'mock_023', name: 'Maurice Lewis', avatar: '👨🏾‍💼', city: 'Tampa, FL', lessonsCompleted: 12, quizAvg: 80, discussions: 11, online: true },
  { id: 'mock_024', name: 'Christina Patel', avatar: '👩🏽‍💼', city: 'Fresno, CA', lessonsCompleted: 11, quizAvg: 88, discussions: 5, online: false },
  { id: 'mock_025', name: 'Jerome Mitchell', avatar: '👨🏿‍💼', city: 'Little Rock, AR', lessonsCompleted: 10, quizAvg: 86, discussions: 7, online: true },
]

// Realistic discussion topics with engagement metrics
export const mockDiscussions = [
  {
    id: 'disc_001',
    title: '🔥 Just closed my first Section 8 deal in Atlanta!',
    content: `After 3 months of applying what I learned in Module 4, I finally got my first Section 8 tenant approved! The property is a 3BR/2BA in Decatur and the HAP contract came through at $1,850/month.

Key things that helped:
- Used the inspection checklist from the course
- Applied the tenant screening framework exactly as taught
- Negotiated with the PHA using the scripts provided

This course paid for itself 10x over. Thank you Section 8 Landlord Mastery! 🙏`,
    user: mockStudents[0],
    upvotes: 47,
    downvotes: 0,
    viewCount: 312,
    commentsCount: 23,
    isPinned: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    isTrending: true,
  },
  {
    id: 'disc_002',
    title: 'Best markets for Section 8 investing in 2026?',
    content: `I'm looking to expand my portfolio and wondering which markets you all are finding success in? Currently investing in Houston but looking at other areas.

Factors I'm considering:
- FMR rates vs property prices
- PHA responsiveness
- Tenant pool quality
- Appreciation potential

Would love to hear where everyone is finding deals!`,
    user: mockStudents[2],
    upvotes: 38,
    downvotes: 1,
    viewCount: 245,
    commentsCount: 31,
    isPinned: false,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    isTrending: true,
  },
  {
    id: 'disc_003',
    title: 'HQS Inspection Tips - What inspectors really look for',
    content: `Just had my 5th HQS inspection and wanted to share what I've learned about passing every time:

1. **Smoke detectors** - Test them the day before, replace batteries
2. **GFCI outlets** - Kitchen and bathroom, make sure they work
3. **Water heater** - Proper venting and temperature setting
4. **Handrails** - Must be secure, this fails a lot of people
5. **Windows** - Must open, close, and lock properly

The Module 7 checklist is gold. Print it out and go through it!`,
    user: mockStudents[4],
    upvotes: 52,
    downvotes: 0,
    viewCount: 423,
    commentsCount: 18,
    isPinned: true,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    isTrending: false,
  },
  {
    id: 'disc_004',
    title: 'Dealing with late rent abatement - Need advice',
    content: `My PHA is 15 days late on HAP payment this month. Has anyone dealt with this? What did you do?

I've already:
- Called the PHA (on hold for 2 hours, no resolution)
- Emailed the case worker
- Checked my portal

Any tips for getting this resolved faster? The Module 9 content on PHA relations was helpful but looking for real-world experiences.`,
    user: mockStudents[6],
    upvotes: 24,
    downvotes: 2,
    viewCount: 156,
    commentsCount: 27,
    isPinned: false,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    isTrending: true,
  },
  {
    id: 'disc_005',
    title: '✅ Section 8 vs Traditional Rental - My 2 year comparison',
    content: `I've been running both Section 8 and traditional rentals for 2 years now. Here's my honest comparison:

**Section 8 Pros:**
- Guaranteed rent (mostly)
- Lower turnover in my experience
- Stable income during recessions

**Section 8 Cons:**
- Annual inspections
- Paperwork
- PHA bureaucracy

**My verdict:** Section 8 wins for cash flow stability. My S8 properties have 98% rent collection vs 91% on traditional.`,
    user: mockStudents[1],
    upvotes: 63,
    downvotes: 3,
    viewCount: 567,
    commentsCount: 42,
    isPinned: false,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    isTrending: false,
  },
  {
    id: 'disc_006',
    title: 'Anyone from Florida here? Tampa market questions',
    content: `Just joined the course last week and loving the content! I'm based in Tampa and looking to connect with other Florida investors.

Specifically wondering about:
- Hillsborough County Housing Authority experiences
- FMR rates in the area
- Good neighborhoods for Section 8

Would love to connect with local investors! 🌴`,
    user: mockStudents[22],
    upvotes: 19,
    downvotes: 0,
    viewCount: 98,
    commentsCount: 14,
    isPinned: false,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    isTrending: false,
  },
  {
    id: 'disc_007',
    title: 'Module 5 Quiz - Scoring 95%! 🎯',
    content: `Just crushed the Module 5 quiz! The study guide in the resources section is amazing. 

Pro tip: Review the FMR calculation examples multiple times. They really drill you on that.

Who else is working through Module 5 this week?`,
    user: mockStudents[13],
    upvotes: 31,
    downvotes: 0,
    viewCount: 134,
    commentsCount: 16,
    isPinned: false,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    isTrending: false,
  },
  {
    id: 'disc_008',
    title: 'Tenant screening framework saved me from a bad tenant!',
    content: `I was about to approve a tenant who seemed great on paper, but using the screening framework from Module 6, I discovered:

- Previous eviction not disclosed
- Income verification didn't add up
- References didn't check out

The systematic approach in this course is invaluable. Always verify everything!`,
    user: mockStudents[8],
    upvotes: 44,
    downvotes: 1,
    viewCount: 287,
    commentsCount: 19,
    isPinned: false,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    isTrending: true,
  },
  {
    id: 'disc_009',
    title: 'How to handle rent increases with Section 8?',
    content: `My property taxes went up significantly and I need to raise rent. Has anyone successfully negotiated a rent increase with their PHA?

Current rent: $1,400
Requested: $1,550
FMR for area: $1,650

What's the best approach? Should I wait for the annual review or can I request sooner?`,
    user: mockStudents[10],
    upvotes: 28,
    downvotes: 0,
    viewCount: 176,
    commentsCount: 21,
    isPinned: false,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    isTrending: false,
  },
  {
    id: 'disc_010',
    title: '🏠 Portfolio update: 5 Section 8 properties in 18 months!',
    content: `When I joined this course 18 months ago, I had zero rental properties. Today I'm closing on my 5th Section 8 unit!

**My journey:**
- Month 1-3: Learning the course, building systems
- Month 4: First property (3BR in Memphis)
- Month 8: Properties 2 & 3 (Birmingham)
- Month 14: Property 4 (Jackson, MS)
- Month 18: Property 5 (closing next week!)

Total monthly cash flow: ~$2,400

This course changed my life. The systems work if you work them! 💪`,
    user: mockStudents[3],
    upvotes: 89,
    downvotes: 2,
    viewCount: 712,
    commentsCount: 54,
    isPinned: true,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    isTrending: false,
  },
]

// Comments for discussions to show engagement
export const mockComments = {
  'disc_001': [
    { user: mockStudents[1], text: 'Congratulations! This is inspiring. What was your biggest challenge during the process?', likes: 8, time: '1 day ago' },
    { user: mockStudents[4], text: 'That Decatur area is solid for Section 8. Great choice!', likes: 5, time: '1 day ago' },
    { user: mockStudents[8], text: 'The inspection checklist is everything. Used it on my last property too.', likes: 12, time: '23 hours ago' },
    { user: mockStudents[12], text: 'Welcome to the club! 🎉 First one is always the hardest.', likes: 6, time: '20 hours ago' },
  ],
  'disc_002': [
    { user: mockStudents[0], text: 'Memphis is great for cash flow. FMR vs prices are very favorable.', likes: 15, time: '20 hours ago' },
    { user: mockStudents[5], text: 'I\'ve had great success in Birmingham. PHA is responsive and tenant pool is solid.', likes: 11, time: '18 hours ago' },
    { user: mockStudents[9], text: 'Oklahoma City is underrated. Look into it!', likes: 7, time: '15 hours ago' },
    { user: mockStudents[14], text: 'Indianapolis checking in - good market here too!', likes: 9, time: '12 hours ago' },
  ],
}

// Online activity simulation
export function getOnlineCount(): number {
  // Base count + time-of-day variation
  const hour = new Date().getHours()
  const baseCount = 12
  
  // Higher activity during evening hours (6 PM - 10 PM)
  if (hour >= 18 && hour <= 22) {
    return baseCount + Math.floor(Math.random() * 15) + 10
  }
  // Lower activity during night/early morning
  if (hour >= 0 && hour <= 6) {
    return baseCount + Math.floor(Math.random() * 5)
  }
  // Normal activity during day
  return baseCount + Math.floor(Math.random() * 10) + 5
}

// Get online students for display
export function getOnlineStudents(): typeof mockStudents {
  const onlineStudents = mockStudents.filter(s => s.online)
  // Shuffle and return a subset
  return onlineStudents.sort(() => Math.random() - 0.5).slice(0, Math.min(8, onlineStudents.length))
}

// Get trending discussions
export function getTrendingDiscussions() {
  return mockDiscussions
    .filter(d => d.isTrending || d.upvotes > 30)
    .sort((a, b) => b.upvotes - a.upvotes)
    .slice(0, 5)
}

// Activity feed items for real-time feel
export const activityFeed = [
  { type: 'join', user: 'Robert K.', time: '2 min ago', text: 'just joined the community' },
  { type: 'complete', user: 'Maria S.', time: '5 min ago', text: 'completed Module 4' },
  { type: 'discuss', user: 'James T.', time: '8 min ago', text: 'posted a new discussion' },
  { type: 'quiz', user: 'Patricia L.', time: '12 min ago', text: 'scored 92% on Module 3 quiz' },
  { type: 'deal', user: 'William H.', time: '15 min ago', text: 'closed their first deal! 🎉' },
  { type: 'complete', user: 'Linda M.', time: '18 min ago', text: 'completed Module 7' },
  { type: 'join', user: 'David R.', time: '22 min ago', text: 'just joined the community' },
  { type: 'discuss', user: 'Barbara J.', time: '25 min ago', text: 'replied to a discussion' },
]
