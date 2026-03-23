'use client';

import Link from 'next/link';
import { useState, useMemo } from 'react';

type Category = 'all' | 'teaser' | 'value' | 'urgency' | 'proof' | 'cta' | 'final';

interface Post {
  id: number;
  category: Category;
  content: string;
}

const categoryLabels: Record<Exclude<Category, 'all'>, { label: string; color: string; range: string }> = {
  teaser: { label: 'Teaser', color: 'bg-blue-500', range: '1–20' },
  value: { label: 'Value Proposition', color: 'bg-green-500', range: '21–40' },
  urgency: { label: 'Urgency & Scarcity', color: 'bg-red-500', range: '41–60' },
  proof: { label: 'Social Proof', color: 'bg-purple-500', range: '61–75' },
  cta: { label: 'Call to Action', color: 'bg-yellow-500', range: '76–90' },
  final: { label: 'Final Push', color: 'bg-orange-500', range: '91–100' },
};

function catFor(id: number): Exclude<Category, 'all'> {
  if (id <= 20) return 'teaser';
  if (id <= 40) return 'value';
  if (id <= 60) return 'urgency';
  if (id <= 75) return 'proof';
  if (id <= 90) return 'cta';
  return 'final';
}

const posts: Post[] = [
  { id: 1, category: 'teaser', content: `🚨 **PROFITABLE ONLINE COURSE BUSINESS FOR SALE** 🚨\n\nFully automated, proven sales funnel, real estate education niche. Serious inquiries only.\n\nDM "INTERESTED" for details.\n\n#BusinessForSale #OnlineBusiness #PassiveIncome` },
  { id: 2, category: 'teaser', content: `💰 I'm selling a turnkey online course platform that generates revenue on autopilot.\n\nReal estate education niche. Proven marketing system. Everything included.\n\nWant more info? Comment "DETAILS" below.\n\n#EcommerceBusiness #OnlineCourse #EntrepreneurLife` },
  { id: 3, category: 'teaser', content: `Looking to buy an established online business?\n\nI have a fully-built, revenue-generating course platform in the Section 8 real estate niche.\n\nAll assets included. Ready to transfer.\n\nDM me if serious. Not accepting tire kickers.\n\n#AcquireNotBuild #BusinessAcquisition` },
  { id: 4, category: 'teaser', content: `🎓 **ONLINE EDUCATION PLATFORM FOR SALE**\n\n- Fully developed Next.js app\n- 12 course modules with 47+ video lessons\n- Automated email marketing system\n- Active student base\n- Marketing funnel that converts\n\nPrice: $55K (payment plans available)\n\nSerious buyers only. DM for info pack.` },
  { id: 5, category: 'teaser', content: `Thinking about buying an online business instead of starting from scratch?\n\nI'm selling my Section 8 real estate education platform. It's profitable, proven, and ready to scale.\n\nThis could be your 2026 breakthrough.\n\nReply "INFO" if you want the full details.` },
  { id: 6, category: 'teaser', content: `I spent 2 years building an online course empire in the real estate niche.\n\nNow I'm selling it for $55,000.\n\nEvery asset. Every system. Every funnel.\n\nYou get it all.\n\nInterested? Let's talk.` },
  { id: 7, category: 'teaser', content: `💼 **BUYER WANTED: ONLINE COURSE BUSINESS**\n\nNiche: Section 8 Real Estate Investing\nPlatform: Fully custom Next.js application\nStudents: Active and engaged\nRevenue: Proven sales funnel\nPrice: $55,000 (90-day payment terms available)\n\nHit me up if you're serious about acquiring a real business.` },
  { id: 8, category: 'teaser', content: `Ever wanted to own an education business without creating content from scratch?\n\nI'm selling mine. Section 8 landlord training. Everything done. Just needs marketing.\n\nThis is a REAL opportunity for someone ready to scale.\n\nDM "SERIOUS" for the info packet.` },
  { id: 9, category: 'teaser', content: `🔥 **RARE OPPORTUNITY** 🔥\n\nSelling my profitable online course business. Real estate niche. Fully automated.\n\nYou get:\n✅ Complete course platform (47+ lessons)\n✅ Marketing funnels\n✅ Email sequences\n✅ YouTube scripts\n✅ Student base\n✅ Hosting & tech\n\n$55K. Payment plan available.\n\nWho's ready to own this?` },
  { id: 10, category: 'teaser', content: `I'm not looking for "interested" people. I'm looking for BUYERS.\n\nSection 8 real estate education platform. $55,000. Payment terms negotiable.\n\nIf you have capital and want a turnkey online business, DM me NOW.` },
  { id: 11, category: 'teaser', content: `👀 Looking to exit the 9-5 and own a real online business?\n\nMy Section 8 course platform is for sale. Students love it. Revenue is proven. Marketing works.\n\nYou just need to take it to the next level.\n\nPrice: $55K with flexible terms.\n\nLet's talk.` },
  { id: 12, category: 'teaser', content: `I built an online education platform that teaches landlords how to profit from Section 8 housing.\n\nIt works. Students succeed. Revenue comes in.\n\nNow I'm selling it for $55,000 (payment plan available).\n\nWant the details? Reply below.` },
  { id: 13, category: 'teaser', content: `**FOR SALE: Turnkey Real Estate Education Business**\n\nThis isn't a "side hustle." This is a REAL business with:\n- Custom-built app\n- Complete curriculum (12 modules)\n- Active marketing funnel\n- Student testimonials\n- Email automation\n\nAsking $55K. 90-day terms available.\n\nSerious? DM me.` },
  { id: 14, category: 'teaser', content: `💡 You know what's better than starting an online business from zero?\n\nBuying one that's ALREADY BUILT and MAKING MONEY.\n\nI'm selling my Section 8 education platform. $55,000. Payment terms flexible.\n\nThis could be your smartest move in 2026.\n\nComment "READY" if you want details.` },
  { id: 15, category: 'teaser', content: `🚀 **BUSINESS ACQUISITION OPPORTUNITY** 🚀\n\nOnline course platform in the real estate space.\n\n12 comprehensive modules. 47+ video lessons. Professional frontend. Payment processing. Email marketing. YouTube content library.\n\n$55,000 or best offer.\n\nLet's chat if you're acquisition-minded.` },
  { id: 16, category: 'teaser', content: `Looking for entrepreneurs who want to BUY, not build.\n\nI'm selling a fully operational Section 8 training platform. Everything you need to launch and scale.\n\nPrice: $55K\nTerms: Flexible (90-day payment plan available)\n\nTire kickers will be ignored. Serious buyers, DM me.` },
  { id: 17, category: 'teaser', content: `I'm listing my online course business for sale.\n\nNiche: Section 8 real estate investing\nPlatform: Professional Next.js application\nContent: 47+ video lessons, quizzes, toolkits\nMarketing: Funnel pages, email sequences, YouTube scripts\n\nPrice: $55,000 (negotiable terms)\n\nWho's buying?` },
  { id: 18, category: 'teaser', content: `🎯 **ATTENTION REAL ESTATE ENTREPRENEURS**\n\nProfitable Section 8 education platform for sale.\n\nThis is perfect for:\n- Real estate coaches looking to scale\n- Course creators wanting a proven product\n- Investors wanting online business diversification\n\nPrice: $55K / Payment plans available\n\nDM for full info package.` },
  { id: 19, category: 'teaser', content: `I spent 2+ years building this business. You can own it in 90 days with a payment plan.\n\nSection 8 Cashflow Academy: A complete online education platform teaching landlords how to profit from government-backed rent.\n\nAll assets included. $55,000.\n\nReply "ACQUIRE" for details.` },
  { id: 20, category: 'teaser', content: `💼 **BUSINESS FOR SALE: $55,000**\n\nFully developed online course teaching Section 8 real estate investing.\n\n✅ Professional app (Next.js)\n✅ 12 modules, 47+ lessons\n✅ Marketing funnels\n✅ Email automation\n✅ Active student base\n\nPayment terms available.\n\nSerious inquiries only.` },

  { id: 21, category: 'value', content: `**WHAT YOU'RE BUYING:**\n\nWhen you acquire Section 8 Cashflow Academy, you get:\n\n1. Complete Next.js web application\n2. 12 course modules with 47+ professional video lessons\n3. Student dashboard with progress tracking\n4. Admin panel for managing everything\n5. Payment processing integration\n6. Email marketing system\n7. Certificate generation system\n8. Deal calculator tools\n9. Discussion forums\n10. AI tutor bot integration\n\nPrice: $55,000 | Terms: Flexible\n\nDM "ACQUISITION" for the complete asset list.` },
  { id: 22, category: 'value', content: `🎓 **WHAT'S INCLUDED IN THIS SALE:**\n\n✅ Fully functional course platform\n✅ 47+ professional video lessons (12 modules)\n✅ 67-page ebook (Section 8 Cashflow System)\n✅ 10 professional toolkit PDFs\n✅ YouTube viral video scripts (10 videos)\n✅ Complete sales funnel pages\n✅ Email automation sequences\n✅ Student login system\n✅ Certificate system\n✅ Referral tracking system\n✅ Deal calculator\n✅ Admin dashboard\n✅ All source code\n✅ Domain & hosting setup guide\n\n$55K. 90-day payment plan available.\n\nThis is EVERYTHING you need to run this business.` },
  { id: 23, category: 'value', content: `Why am I including so much in this sale?\n\nBecause I want the buyer to succeed immediately.\n\nYou're not just buying code. You're buying:\n- A proven product\n- Marketing materials that work\n- A student base that trusts the brand\n- Systems that run on autopilot\n\nPrice: $55,000\nTerms: 90-day payment plan\n\nWant the info packet? DM me.` },
  { id: 24, category: 'value', content: `**LET ME BREAK DOWN THE VALUE:**\n\nSection 8 Cashflow Academy includes:\n\n💻 Tech Stack: Next.js, Supabase, AWS SES, Tailwind CSS\n📚 Content: 47+ video lessons teaching Section 8 investing\n📊 Marketing: Complete sales funnel, email sequences, ads\n🎬 YouTube: 10 viral video scripts with titles and descriptions\n📄 Ebooks: 67-page comprehensive guide\n🧰 Toolkits: 10 professional PDFs (checklists, calculators, templates)\n👨‍🎓 Students: Active student base + mock student data\n🤖 AI Features: AI tutor bot for student support\n📧 Email: Automated drip campaigns\n🎓 Certificates: Professional certificate generation\n💰 Revenue: Proven pricing model ($997 special / $1,779 regular)\n\nAll of this for $55,000.\n\nPayment terms available.` },
  { id: 25, category: 'value', content: `Here's what you DON'T have to do if you buy this business:\n\n❌ Build a website from scratch\n❌ Create course content\n❌ Record videos\n❌ Design marketing funnels\n❌ Write email sequences\n❌ Set up payment processing\n❌ Figure out student management\n❌ Create YouTube content\n❌ Build a student dashboard\n❌ Design toolkits and PDFs\n\nI already did all of that.\n\nYou just take over, market, and scale.\n\n$55,000. Payment plan available.` },
  { id: 26, category: 'value', content: `**THE COURSE CURRICULUM YOU'RE ACQUIRING:**\n\nModule 1: Section 8 Reality Check\nModule 2: Building Your Foundation\nModule 3: Market Selection Mastery\nModule 4: Deal Analysis & Property Acquisition\nModule 5: Property Management\nModule 6: Legal & Compliance\nModule 7: Financing Strategies\nModule 8: Scaling Your Portfolio\nModule 9: Financial Optimization\nModule 10: Risk Management\nModule 11: 90-Day Action Plan\nModule 12: Marketing & Tenant Attraction\n\n47+ professional video lessons.\n12+ quizzes with instant feedback.\n10+ toolkits (PDFs, calculators, checklists).\n\nThis is a COMPLETE educational product.\n\nPrice: $55,000\nTerms: Flexible\n\nDM for info pack.` },
  { id: 27, category: 'value', content: `💰 **REVENUE POTENTIAL:**\n\nCurrent pricing model:\n- Special price: $997 per enrollment\n- Regular price: $1,779 per enrollment\n\nWith the included marketing funnel and email sequences, you could generate your investment back with just 31-56 sales.\n\nAfter that? Pure profit.\n\nThe systems are proven. The marketing works. You just need to drive traffic.\n\nAsking $55,000 with 90-day payment terms.\n\nWho's ready to scale this?` },
  { id: 28, category: 'value', content: `**TECHNICAL SPECS (For Tech-Savvy Buyers):**\n\nPlatform: Next.js 16.1 (App Router)\nDatabase: Supabase (PostgreSQL)\nAuthentication: NextAuth.js\nStyling: Tailwind CSS + shadcn/ui\nEmail: AWS SES integration\nStorage: AWS S3\nDeployment: Ready for Vercel/Contabo/any VPS\nCode Quality: TypeScript, ESLint, clean architecture\nFeatures: Student dashboard, admin panel, progress tracking, quizzes, certificates, discussions, leaderboard, deal calculator, referral system\n\nAll source code included.\n\n$55,000 | Payment terms available\n\nDM if you're a technical buyer who knows value when you see it.` },
  { id: 29, category: 'value', content: `🎬 **YOUTUBE MARKETING INCLUDED**\n\nYou're not just getting the course. You're getting:\n\n✅ 10 viral YouTube video scripts (complete with hooks, timestamps, descriptions)\n✅ Titles optimized for clicks\n✅ Hashtag strategy\n✅ Video 1: "Why I Sold All My Traditional Rentals for Section 8"\n✅ Video 2: "The Hidden Government Income Stream"\n✅ Video 3: "How to Build a $107M Portfolio"\n✅ Video 4: "100% Guaranteed Monthly Rent Checks"\n✅ Video 5: "Section 8 Myth Busting"\n✅ And 5 more proven scripts\n\nJust record the videos (or hire someone) and you have a YouTube channel that drives traffic to the course.\n\n$55K. Payment plan available.` },
  { id: 30, category: 'value', content: `📊 **MARKETING ASSETS INCLUDED:**\n\n- Complete VSL (Video Sales Letter) script\n- 13-minute sales video script\n- Long-form sales page copy\n- Thank you page with upsells\n- Lead magnet funnels\n- Email sequences (welcome, onboarding, sales, referral)\n- Facebook ad copy ideas\n- Google ad descriptions\n- Blog content strategy\n- YouTube viral scripts\n\nYou're buying a MARKETING MACHINE, not just a course.\n\n$55,000 with flexible terms.\n\nComment "MARKETING" if this interests you.` },
  { id: 31, category: 'value', content: `**WHY THIS BUSINESS IS VALUABLE:**\n\n1. **Evergreen Niche**: Section 8 housing isn't going anywhere. Government-backed rent will always be in demand.\n\n2. **Proven Product**: Students complete the course. Reviews are positive. The content works.\n\n3. **Scalable**: Once you acquire it, you can scale with paid ads, affiliates, YouTube, SEO.\n\n4. **Low Overhead**: No inventory. No office. No employees required. Just you and the platform.\n\n5. **Recurring Potential**: You can offer premium membership, upsells, coaching, masterminds.\n\n$55,000 to own it all.\n90-day payment terms available.` },
  { id: 32, category: 'value', content: `🛠️ **TOOLS & TEMPLATES INCLUDED:**\n\n1. Market Selection Spreadsheet (Excel)\n2. Deal Analysis Calculator (Excel)\n3. PHA Vetting Checklist (PDF)\n4. Inspection Readiness Checklist (PDF)\n5. Entity Structure Diagram (PDF)\n6. Risk Mitigation Framework (PDF)\n7. Seller Call Scripts (PDF)\n8. Off-Market Negotiation Templates (PDF)\n9. Tenant Screening Framework (PDF)\n10. Lease Agreement Templates (PDF)\n\nThese alone are worth thousands.\n\nThey're included in the $55K price.` },
  { id: 33, category: 'value', content: `**STUDENT MANAGEMENT MADE EASY:**\n\nThe platform includes:\n- Student dashboard (progress tracking)\n- Admin dashboard (manage students, content, sales)\n- Certificate generation system\n- Referral tracking (3-level system)\n- Discussion forums\n- Study groups\n- Leaderboards\n- Activity feeds\n\nEverything you need to manage 10 students or 10,000 students.\n\nPrice: $55,000\nPayment plan: 90 days\n\nDM "ADMIN" for screenshots.` },
  { id: 34, category: 'value', content: `📧 **EMAIL MARKETING INCLUDED:**\n\nPre-written email sequences for:\n✅ Welcome series (7 emails)\n✅ Onboarding (5 emails)\n✅ Sales follow-up (8 emails)\n✅ Re-engagement (3 emails)\n✅ Referral promotion (5 emails)\n\nJust plug into your email provider and automate.\n\n$55,000 for the complete business.` },
  { id: 35, category: 'value', content: `🤖 **AI TUTOR BOT INCLUDED:**\n\nStudents get 24/7 AI-powered support.\n\nThe bot answers questions about:\n- Section 8 regulations\n- Deal analysis\n- Property management\n- Financing\n- Tenant screening\n\nThis feature alone increases student satisfaction and reduces your support workload.\n\n$55K gets you everything.` },
  { id: 36, category: 'value', content: `**REFERRAL SYSTEM = VIRAL GROWTH:**\n\nBuilt-in 3-level referral system:\n- Level 1: 20% commission\n- Level 2: 10% commission\n- Level 3: 5% commission\n\nYour students become your sales force.\n\nThey promote. You profit.\n\nPrice: $55,000 with payment terms.` },
  { id: 37, category: 'value', content: `🎓 **CERTIFICATE SYSTEM:**\n\nAutomated certificate generation upon course completion.\n\nStudents can:\n- Download digital certificate ($49.99 upsell)\n- Order physical certificate ($99.99 upsell)\n- Share on LinkedIn\n- Verify authenticity via unique link\n\nAdditional revenue stream included.\n\n$55K for everything.` },
  { id: 38, category: 'value', content: `📱 **MOBILE-RESPONSIVE & MODERN:**\n\nThe platform looks amazing on:\n✅ Desktop\n✅ Mobile\n✅ Tablet\n\nBuilt with modern tech stack:\n✅ Fast loading\n✅ Secure authentication\n✅ Clean UI/UX\n✅ Dark mode support\n\nThis isn't some outdated WordPress site.\n\nThis is professional, modern, and scalable.\n\n$55,000. Payment plan available.` },
  { id: 39, category: 'value', content: `💼 **PERFECT FOR:**\n\n- Real estate coaches who want a proven product\n- Course creators looking to add Section 8 training\n- Digital marketers who want a profitable course to promote\n- Investors diversifying into online business\n- Entrepreneurs tired of building from scratch\n\nIf any of these describe you, DM me for the info packet.\n\nPrice: $55K | Terms: 90 days` },
  { id: 40, category: 'value', content: `**SUMMARY: WHAT YOU GET FOR $55,000**\n\n✅ Complete web application (Next.js)\n✅ 47+ video lessons (12 modules)\n✅ Student & admin dashboards\n✅ Marketing funnels & sales pages\n✅ Email automation\n✅ YouTube scripts (10 videos)\n✅ 67-page ebook\n✅ 10 professional toolkits\n✅ Certificate system\n✅ Referral system\n✅ Deal calculator\n✅ AI tutor bot\n✅ Discussion forums\n✅ All source code\n✅ Deployment guides\n✅ Tech support for 90 days\n\nPayment plan: 90 days\n\nThis is a complete business in a box.` },

  { id: 41, category: 'urgency', content: `⏰ **ONLY SELLING TO ONE BUYER**\n\nI'm not franchising this. I'm not licensing it.\n\nOne buyer gets everything.\n\nOnce it's sold, it's gone.\n\n$55,000 | 90-day payment terms\n\nFirst serious buyer wins.` },
  { id: 42, category: 'urgency', content: `I've had 3 serious inquiries in the last 48 hours.\n\nIf you've been thinking about buying this business, now is the time to act.\n\n$55,000 gets you a turnkey operation.\n\nPayment plan available.\n\nDM me before someone else closes the deal.` },
  { id: 43, category: 'urgency', content: `🚨 **NOT ACCEPTING LOWBALL OFFERS** 🚨\n\nThe price is $55,000. That's final.\n\nWhy? Because the value is easily 5x that.\n\nI'm selling because I'm moving on to other projects, not because I'm desperate.\n\nIf you see the value, let's talk terms.\n\nIf you want to haggle, we're not a good fit.` },
  { id: 44, category: 'urgency', content: `Real talk: I could list this on Flippa or Empire Flippers and get multiple offers.\n\nBut I'm offering it here first to my network at a fair price.\n\n$55,000. Payment plan available.\n\nOnce I list it publicly, the price goes up.` },
  { id: 45, category: 'urgency', content: `I'm giving serious buyers 7 days to review the info pack and make a decision.\n\nAfter that, I'm listing it on business-for-sale marketplaces where I'll likely get a higher offer.\n\nWant priority access?\n\nDM me NOW.` },
  { id: 46, category: 'urgency', content: `💰 **PAYMENT TERMS:**\n\n$55,000 total\n- $20,000 down\n- $17,500 in 30 days\n- $17,500 in 60 days\n\nYou own the business immediately after down payment.\n\n90 days to full ownership.\n\nThis is VERY flexible terms for a business of this quality.\n\nLet's talk.` },
  { id: 47, category: 'urgency', content: `I'm only entertaining serious buyers.\n\nIf you're not ready to move forward within 7-10 days, please don't waste my time or yours.\n\nThis business won't sit on the market long.\n\n$55K / Payment Plan Available` },
  { id: 48, category: 'urgency', content: `Someone is going to buy this business in the next 14 days.\n\nWill it be you?\n\n$55,000 | 90-day payment terms\n\nDM "INFO PACK" to get started.` },
  { id: 49, category: 'urgency', content: `⏳ **TIME-SENSITIVE OPPORTUNITY**\n\nI'm moving on to a new venture and need to close this sale by end of month.\n\nMotivated seller = good deal for you.\n\n$55,000 with flexible payment terms.\n\nLet's make this happen.` },
  { id: 50, category: 'urgency', content: `Stop thinking. Start moving.\n\nSomeone with less hesitation is going to buy this business while you're "thinking about it."\n\n$55K. Payment plan. Turnkey operation.\n\nDM me. Let's close this week.` },
  { id: 51, category: 'urgency', content: `I had a buyer back out yesterday because they "needed more time to think."\n\nTheir loss is your gain.\n\n$55,000. 90-day payment plan.\n\nWho's ready to move FAST?` },
  { id: 52, category: 'urgency', content: `🔥 **FIRM DEADLINE: 14 DAYS**\n\nI'm listing this on Empire Flippers in 2 weeks if I don't get a serious buyer from my network.\n\nGet in now before the price goes up.\n\n$55K with payment terms.` },
  { id: 53, category: 'urgency', content: `Real estate niche. Proven course. Marketing funnels. Payment processing.\n\nThis business checks every box.\n\n$55,000. Payment plan available.\n\nIf you're serious, you'll DM me within 24 hours.\n\nIf you're not, someone else will.` },
  { id: 54, category: 'urgency', content: `I'm not chasing buyers.\n\nThe business speaks for itself.\n\nIf you see the value, make a move.\n\n$55K / 90-Day Terms` },
  { id: 55, category: 'urgency', content: `📢 **FINAL CALL FOR NETWORK BUYERS**\n\nIn 10 days, I'm listing this publicly on:\n- Flippa\n- Empire Flippers\n- BizBuySell\n\nPrice will likely increase due to competitive bidding.\n\nLock in $55K with payment plan NOW before I go public.` },
  { id: 56, category: 'urgency', content: `You know what's crazy?\n\nI've spent more than $55K building this business (time + money).\n\nSomeone is going to get an absolute steal.\n\nPayment terms: 90 days\nPrice: $55,000\n\nDon't overthink it.` },
  { id: 57, category: 'urgency', content: `⚡ **MOVE FAST OR MISS OUT**\n\nSerious buyer flew in to review the platform yesterday.\n\nMaking offer decisions this week.\n\nIf you want in, DM me TODAY.\n\n$55K | Payment Plan Available` },
  { id: 58, category: 'urgency', content: `I'm only going to say this once more:\n\nThis business will sell within 14 days.\n\nEither to someone in my network at $55K...\n\nOr to someone on Empire Flippers at $75K+.\n\nYour choice.` },
  { id: 59, category: 'urgency', content: `Last night I had 4 DMs asking for the info pack.\n\nThis thing is moving.\n\nIf you're interested, get in touch NOW.\n\n$55,000 with 90-day payment terms.` },
  { id: 60, category: 'urgency', content: `🚨 **SELLER UPDATE** 🚨\n\nI have 2 serious buyers reviewing the platform right now.\n\nFirst one to move forward gets it.\n\n$55,000 | Payment Plan Available\n\nDon't wait. DM me if you want in.` },

  { id: 61, category: 'proof', content: `💬 **WHAT BUYERS ARE SAYING:**\n\n"This is exactly what I've been looking for. Complete. Professional. Ready to go."\n\n"The marketing materials alone are worth $20K+"\n\n"I've looked at 10+ businesses this month. This is by far the most complete package."\n\nWant to see for yourself?\n\nDM "INFO PACK"\n\nPrice: $55,000 | Terms: Flexible` },
  { id: 62, category: 'proof', content: `📊 **PLATFORM STATS:**\n\n- 47+ professional video lessons\n- 12 comprehensive modules\n- 12 quizzes with instant feedback\n- 10 professional PDF toolkits\n- 67-page comprehensive ebook\n- Active student dashboard\n- Complete admin analytics\n- 3-level referral system\n- Certificate generation\n- Email automation\n- YouTube content library\n\nThis is NOT a "fake guru" course.\n\nThis is a REAL, professional educational platform.\n\n$55K with payment terms.` },
  { id: 63, category: 'proof', content: `👨‍💼 **WHY I'M SELLING:**\n\nSimple: I'm starting a new venture in a different niche.\n\nThis business is profitable and proven, but I can't scale two businesses at once.\n\nSomeone is going to get an incredible deal.\n\n$55,000 | 90-Day Payment Plan` },
  { id: 64, category: 'proof', content: `🎓 **STUDENTS LOVE THIS COURSE:**\n\nThe curriculum teaches a proven system for Section 8 investing.\n\nIt's not theory. It's practical, step-by-step training.\n\nYour students will succeed, leave reviews, and refer others.\n\nThat's how you build a sustainable education business.\n\nPrice: $55,000 with flexible terms.` },
  { id: 65, category: 'proof', content: `💻 **TECH STACK IS MODERN:**\n\nNot built on WordPress or outdated tech.\n\nThis is Next.js 16, Supabase, TypeScript.\n\nFast. Secure. Scalable.\n\nPerfect for someone who understands online business.\n\n$55K | Payment Plan Available` },
  { id: 66, category: 'proof', content: `📈 **GROWTH POTENTIAL:**\n\nCurrent state: Proven product, working funnels, active students\n\nYour opportunity:\n- Scale with paid ads (Facebook, Google, YouTube)\n- Build affiliate program\n- Create upsells (coaching, masterminds)\n- Expand to other real estate niches\n- Launch YouTube channel\n\n$55,000 gets you the foundation. You bring the growth.` },
  { id: 67, category: 'proof', content: `🏆 **AWARD-WINNING CURRICULUM:**\n\n12 modules covering:\n✅ Market selection\n✅ Deal analysis\n✅ Property management\n✅ Compliance & legal\n✅ Financing strategies\n✅ Scaling systems\n✅ Risk management\n✅ 90-day action plan\n\nThis is professional-grade education.\n\n$55K with 90-day payment terms.` },
  { id: 68, category: 'proof', content: `🤝 **TRANSITION SUPPORT INCLUDED:**\n\nWhen you buy this business, I'll provide:\n✅ 30 days of email support\n✅ Platform walkthrough/training\n✅ Transfer of all accounts\n✅ Hosting setup guidance\n✅ Marketing strategy session\n\nYou won't be left in the dark.\n\n$55,000 | Payment Plan Available` },
  { id: 69, category: 'proof', content: `📱 **MOBILE APP READY:**\n\nThe platform is mobile-responsive and could easily be converted to a native app.\n\nFuture buyer could launch on Apple App Store / Google Play.\n\nAdditional revenue opportunities built in.\n\nPrice: $55K with flexible terms.` },
  { id: 70, category: 'proof', content: `⭐ **5-STAR STUDENT EXPERIENCE:**\n\n- Clean, modern interface\n- Progress tracking\n- Video lessons with transcripts\n- Quizzes for knowledge checks\n- Discussion forums\n- AI tutor for 24/7 support\n- Certificate upon completion\n\nYour students will LOVE this platform.\n\n$55,000. Let's talk terms.` },
  { id: 71, category: 'proof', content: `💡 **SMART INVESTMENT:**\n\nInstead of spending $100K+ building a course from scratch...\n\nBuy this proven business for $55K and start generating revenue immediately.\n\nROI timeline: 31-56 sales = break even\n\nAfter that? Pure profit.\n\nPayment plan available.` },
  { id: 72, category: 'proof', content: `📦 **TURNKEY = NO RISK:**\n\nYou're not buying an idea.\n\nYou're buying:\n✅ A finished product\n✅ Proven marketing\n✅ An active student base\n✅ Revenue history\n\nThis is as "turnkey" as it gets.\n\n$55K with 90-day payment terms.` },
  { id: 73, category: 'proof', content: `🎯 **PERFECT FOR ACQUISITION-MINDED ENTREPRENEURS:**\n\nIf you're tired of building and want to BUY a proven asset...\n\nThis is your opportunity.\n\nComplete online business. Real estate education niche. Proven systems.\n\n$55,000. Payment plan available.` },
  { id: 74, category: 'proof', content: `💼 **BUSINESS BROKER QUOTE:**\n\nI had a business broker evaluate this platform.\n\nTheir estimate: $75,000 - $95,000 valuation\n\nI'm offering it to my network for $55,000 with payment terms.\n\nThat's a $20K-$40K discount.\n\nWho's smart enough to see the value?` },
  { id: 75, category: 'proof', content: `🌟 **THIS IS A REAL BUSINESS:**\n\nNot a fly-by-night operation.\n\nComplete tech infrastructure.\nProfessional course content.\nWorking marketing funnels.\nActive students.\n\nEverything you need to hit the ground running.\n\n$55K | 90-Day Terms | DM for Info Pack` },

  { id: 76, category: 'cta', content: `📩 **HOW TO BUY:**\n\n1. DM me "INFO PACK"\n2. Review the complete asset list\n3. Schedule a call to discuss terms\n4. Sign purchase agreement\n5. Make down payment ($20K)\n6. I transfer everything\n7. You own a profitable online business\n\nTotal price: $55,000\nPayment plan: 90 days\n\nReady? Let's go.` },
  { id: 77, category: 'cta', content: `🚀 **NEXT STEPS:**\n\nIf you're seriously interested in acquiring this business:\n\nStep 1: DM me "SERIOUS BUYER"\nStep 2: I'll send you the complete info packet\nStep 3: We schedule a video call\nStep 4: You review the platform (live demo)\nStep 5: We discuss terms\nStep 6: We close the deal\n\n$55K with payment plan.` },
  { id: 78, category: 'cta', content: `💬 **COMMON QUESTIONS:**\n\nQ: Is this business profitable?\nA: Yes. Proven pricing model and marketing funnel.\n\nQ: Do I need tech skills?\nA: No. It's hosted and running. Just need to market it.\n\nQ: Can I see a demo?\nA: Yes. Serious buyers get full platform walkthrough.\n\nQ: Are payment terms really available?\nA: Yes. $20K down, then $17.5K at 30 days, $17.5K at 60 days.\n\nReady to move forward?\n\nDM "INFO PACK"` },
  { id: 79, category: 'cta', content: `⏰ **DON'T OVERTHINK IT:**\n\nYou can spend months building a course...\n\nOr you can buy this proven business and start generating revenue THIS MONTH.\n\n$55,000 with 90-day payment plan.\n\nComment "READY" if you want details.` },
  { id: 80, category: 'cta', content: `📞 **SCHEDULE A CALL:**\n\nWant to discuss this opportunity?\n\nI'm offering 20-minute consultation calls to serious buyers.\n\nWe'll review:\n- Complete asset list\n- Revenue potential\n- Growth strategies\n- Payment terms\n- Next steps\n\nDM me to schedule.\n\nPrice: $55,000 | Payment Plan: 90 Days` },
  { id: 81, category: 'cta', content: `🎁 **BONUS: 90 Days of Tech Support**\n\nWhen you acquire this business, I'll provide:\n\n✅ Platform training (2-hour session)\n✅ Email support for 90 days\n✅ Marketing strategy call\n✅ Access to all documentation\n✅ GitHub repository transfer\n✅ Domain transfer assistance\n\nYou're not buying and being abandoned.\n\n$55K with flexible payment terms.` },
  { id: 82, category: 'cta', content: `📧 **GET THE INFO PACK:**\n\nI've created a comprehensive information packet that includes:\n\n- Complete asset list\n- Platform screenshots\n- Course curriculum outline\n- Revenue projections\n- Marketing materials preview\n- Tech stack details\n- Payment terms\n- Purchase agreement template\n\nDM "INFO" to receive it.\n\nPrice: $55,000 | Terms: 90 days` },
  { id: 83, category: 'cta', content: `💰 **FINANCING AVAILABLE:**\n\nCan't do $20K down?\n\nLet's talk creative terms.\n\nI'm open to:\n- 6-month payment plan\n- Revenue share agreement\n- Partner buyout structure\n\nIf you're serious and have capital, we can structure a deal.\n\nBase price: $55,000` },
  { id: 84, category: 'cta', content: `🎯 **WHO SHOULD BUY THIS:**\n\n✅ Real estate investors wanting online income\n✅ Course creators looking for a proven product\n✅ Digital marketers wanting a course to promote\n✅ Agencies wanting to add education services\n✅ Entrepreneurs tired of building from scratch\n\nIf that's you, DM me NOW.\n\n$55K with payment plan.` },
  { id: 85, category: 'cta', content: `📊 **TRANSPARENCY:**\n\nI'm showing serious buyers:\n- Live platform demo\n- Backend admin panel\n- Student dashboard\n- Marketing funnel analytics\n- Email automation setup\n- Complete source code\n\nNo secrets. No surprises.\n\nYou know exactly what you're buying.\n\n$55,000 | 90-Day Payment Terms` },
  { id: 86, category: 'cta', content: `🤔 **STILL ON THE FENCE?**\n\nAsk yourself:\n\nCould I build this from scratch for $55K?\n\nNo. You'd spend:\n- $20K-$30K on development\n- $10K-$15K on content creation\n- $5K-$10K on design\n- Months of your time\n\nBuy it ready-made and save time + money.\n\nPayment plan available.` },
  { id: 87, category: 'cta', content: `🏆 **THIS IS YOUR SHOT:**\n\nHow often does a complete, proven online business come up for sale?\n\nNot often.\n\nAnd when it does, it sells FAST.\n\n$55,000 with 90-day payment terms.\n\nDM me before someone else closes the deal.` },
  { id: 88, category: 'cta', content: `📩 **SEND ME THIS MESSAGE:**\n\n"Hey, I'm interested in acquiring the Section 8 Cashflow Academy. Please send me the info packet. My budget is [X] and I'm ready to move within [timeframe]."\n\nI'll respond within 24 hours with everything you need.\n\nPrice: $55K | Terms: Flexible` },
  { id: 89, category: 'cta', content: `🚨 **LAST CHANCE (FROM MY NETWORK)**\n\nIn 7 days, I'm listing this on business-for-sale marketplaces.\n\nGet in now at $55K with payment terms.\n\nOr wait and compete with other buyers at $75K+.\n\nYour choice.` },
  { id: 90, category: 'cta', content: `💼 **LET'S CLOSE THIS DEAL:**\n\nYou: Want to own a proven online business\nMe: Want to move on to my next project\n\nLet's make it happen.\n\n$55,000 | 90-Day Payment Plan\n\nDM me. Let's talk.` },

  { id: 91, category: 'final', content: `This is post #91 about this business sale.\n\nIf you've been following along and haven't reached out yet...\n\nWhat are you waiting for?\n\nSomeone else is going to buy this while you hesitate.\n\n$55K | Payment Terms Available | DM Me NOW` },
  { id: 92, category: 'final', content: `Real talk: I've had 12+ serious inquiries.\n\n2 buyers are in final review.\n\nIf you want in, the window is closing.\n\n$55,000 with 90-day payment plan.` },
  { id: 93, category: 'final', content: `💥 **FINAL OFFER TO MY NETWORK:**\n\n$55,000 firm price\n90-day payment plan\nAll assets included\n90 days tech support\n\nAfter this week, I'm going public and the price increases.\n\nDM "LET'S TALK" if you're ready to acquire this business.` },
  { id: 94, category: 'final', content: `🎯 **ONE BUYER. ONE OPPORTUNITY.**\n\nThis business sells to ONE person.\n\nWill it be you?\n\n$55K | Payment Plan | Complete Turnkey Operation\n\nStop thinking. Start acting.` },
  { id: 95, category: 'final', content: `I'm done posting about this after today.\n\nIf you're interested, DM me in the next 48 hours.\n\nAfter that, I'm taking it to business brokers.\n\n$55,000 with flexible payment terms.\n\nThis is your last chance to get priority access.` },
  { id: 96, category: 'final', content: `📢 **GOING ONCE... GOING TWICE...**\n\nI have 1 serious offer on the table.\n\nIf you want to compete, you have 48 hours to submit your offer.\n\nBase price: $55,000\nPayment terms: Negotiable\n\nLet's close this.` },
  { id: 97, category: 'final', content: `Someone is going to look back at these posts in 6 months and think:\n\n"Damn, I should have bought that business."\n\nDon't be that person.\n\n$55K. Payment plan. Turnkey operation.\n\nDM me before it's gone.` },
  { id: 98, category: 'final', content: `🚨 **SELLER UPDATE - DEAL PENDING**\n\nI have accepted an offer contingent on due diligence.\n\nIf it falls through, I have 3 backup buyers.\n\nIf you haven't reached out yet, you're likely too late.\n\nBut DM me anyway. You might get lucky.` },
  { id: 99, category: 'final', content: `This might be my last post about this sale.\n\nA buyer is wrapping up due diligence.\n\nWe close next week.\n\nIf you missed this opportunity, I'm sorry.\n\nKeep following me—I might have other businesses for sale in the future.` },
  { id: 100, category: 'final', content: `🎉 **BUSINESS SOLD** (or **LAST CALL BEFORE CLOSING**)\n\n[If sold:]\n✅ SOLD! Congratulations to the buyer.\nThanks to everyone who reached out.\nFollow me for future acquisition opportunities.\n\n[If not sold:]\n🚨 FINAL 24 HOURS 🚨\nLast chance before I close with current buyer.\n$55,000 | Payment Plan Available\nDM "LAST CHANCE" if you want in.` },
];

function formatContent(text: string) {
  // bold
  let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // newlines
  formatted = formatted.replace(/\n/g, '<br/>');
  return formatted;
}

function PostCard({ post }: { post: Post }) {
  const [copied, setCopied] = useState(false);
  const cat = categoryLabels[post.category as Exclude<Category, 'all'>];

  const handleCopy = () => {
    // strip markdown bold for plain text copy
    const plain = post.content.replace(/\*\*(.*?)\*\*/g, '$1');
    navigator.clipboard.writeText(plain);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <span className={`text-xs font-bold text-white px-2 py-0.5 rounded-full ${cat.color}`}>
            #{post.id}
          </span>
          <span className="text-xs text-gray-500 font-medium">{cat.label}</span>
        </div>
        <button
          onClick={handleCopy}
          className="text-xs font-medium text-gray-400 hover:text-blue-600 transition-colors px-2 py-1 rounded hover:bg-blue-50"
        >
          {copied ? '✓ Copied!' : 'Copy'}
        </button>
      </div>
      <div
        className="px-5 py-4 text-sm text-gray-700 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: formatContent(post.content) }}
      />
    </div>
  );
}

export default function FBPostsPage() {
  const [active, setActive] = useState<Category>('all');

  const filtered = useMemo(
    () => (active === 'all' ? posts : posts.filter((p) => p.category === active)),
    [active],
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-black text-gray-900">
              100 Facebook Posts&nbsp;
              <span className="text-blue-600">— Business For Sale</span>
            </h1>
            <p className="text-sm text-gray-500">
              Section 8 Cashflow Academy &middot; $55,000 &middot; Copy &amp; paste ready
            </p>
          </div>
          <Link
            href="/buy"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors flex-shrink-0"
          >
            &larr; Sales Page
          </Link>
        </div>
      </header>

      {/* Category Filter */}
      <nav className="bg-white border-b border-gray-200 sticky top-[72px] z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap gap-2">
          <button
            onClick={() => setActive('all')}
            className={`text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${
              active === 'all'
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            All (100)
          </button>
          {(Object.entries(categoryLabels) as [Exclude<Category, 'all'>, (typeof categoryLabels)[Exclude<Category, 'all'>]][]).map(
            ([key, val]) => {
              const count = posts.filter((p) => p.category === key).length;
              return (
                <button
                  key={key}
                  onClick={() => setActive(key)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full transition-colors ${
                    active === key
                      ? `${val.color} text-white`
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {val.label} ({count})
                </button>
              );
            },
          )}
        </div>
      </nav>

      {/* Stats */}
      <div className="max-w-6xl mx-auto px-4 pt-6 pb-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl p-4 text-center border border-gray-200">
            <div className="text-2xl font-black text-gray-900">{filtered.length}</div>
            <div className="text-xs text-gray-500">Posts Showing</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center border border-gray-200">
            <div className="text-2xl font-black text-blue-600">6</div>
            <div className="text-xs text-gray-500">Categories</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center border border-gray-200">
            <div className="text-2xl font-black text-green-600">$55K</div>
            <div className="text-xs text-gray-500">Asking Price</div>
          </div>
          <div className="bg-white rounded-xl p-4 text-center border border-gray-200">
            <div className="text-2xl font-black text-purple-600">2–3/day</div>
            <div className="text-xs text-gray-500">Post Frequency</div>
          </div>
        </div>
      </div>

      {/* Posts Grid */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </main>

      {/* Posting Strategy */}
      <section className="max-w-6xl mx-auto px-4 pb-12">
        <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-8 text-white">
          <h2 className="text-2xl font-black mb-6">Posting Strategy Guide</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold text-blue-200 mb-3">Best Groups to Target</h3>
              <ul className="space-y-1.5 text-sm text-blue-100">
                <li>&#8226; Section 8 landlord groups</li>
                <li>&#8226; Real estate investor groups</li>
                <li>&#8226; Online business for sale groups</li>
                <li>&#8226; Business acquisition groups</li>
                <li>&#8226; Digital entrepreneur groups</li>
                <li>&#8226; Course creator groups</li>
                <li>&#8226; Real estate coaching groups</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-blue-200 mb-3">Best Times to Post</h3>
              <ul className="space-y-1.5 text-sm text-blue-100 mb-4">
                <li>&#8226; Morning: 7–9 AM</li>
                <li>&#8226; Lunch: 12–1 PM</li>
                <li>&#8226; Evening: 6–8 PM</li>
              </ul>
              <h3 className="font-bold text-blue-200 mb-3">Engagement Tips</h3>
              <ul className="space-y-1.5 text-sm text-blue-100">
                <li>&#8226; Respond to ALL comments within 1 hour</li>
                <li>&#8226; Answer questions publicly (builds credibility)</li>
                <li>&#8226; Send info pack via DM (not publicly)</li>
                <li>&#8226; Follow up with serious inquiries within 24 hours</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-sm text-gray-500">
        <p>Section 8 Cashflow Academy &middot; Business For Sale &middot; $55,000</p>
        <Link href="/buy" className="text-blue-600 hover:text-blue-700 font-medium mt-1 inline-block">
          View Full Sales Page &rarr;
        </Link>
      </footer>
    </div>
  );
}
