'use client';

import { useState, useEffect } from 'react';
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion';

const faqs = [
  { q: 'Why are you selling?', a: "I\u2019m a builder at heart \u2014 I love creating profitable businesses in underserved niches, and that\u2019s exactly what I did here. Section 8 Landlord Cashflow Academy is fully built, proven, and generating revenue. But I\u2019m already deep into my next build: a venture in the news industry that I believe will open even more doors (and may benefit you as a buyer down the road). I simply can\u2019t scale two businesses at once, so I\u2019m passing this one to someone ready to run with it." },
  { q: 'How fast can I make money with this?', a: "If you have a flair for marketing, this business can generate revenue within 24 hours of taking ownership. The sales funnel is live, the course is ready, and the payment system is active. Drive traffic and you\u2019ll see enrollments." },
  { q: 'Is this business actually making money?', a: 'Yes. The pricing model is proven ($997\u20131,779 per enrollment), and the sales funnel converts. Current revenue is limited only by marketing spend. The infrastructure is built to print money \u2014 it just needs traffic.' },
  { q: 'How quickly can I start generating revenue?', a: 'Immediately. The platform is operational. You can enroll students the day you take over.' },
  { q: 'Do I need real estate experience?', a: "No. The course teaches everything. You're selling education, not doing real estate yourself." },
  { q: 'Do I need tech experience?', a: 'No. The platform is fully built and stable. Basic computer skills are sufficient. Hire a developer if needed ($500–$1,000 for minor updates).' },
  { q: 'Is the platform scalable?', a: 'Yes. Built with Next.js and Supabase, it can handle 10 students or 10,000+ without performance issues.' },
  { q: "What are the monthly operating costs?", a: 'Minimal. Hosting: $20–$50/mo. Email (AWS SES): $10–$50/mo. Domain: $15/year. Total: ~$50–$100/month.' },
  { q: "What's the ROI timeline?", a: 'Conservative: 6–12 months. Aggressive marketing: 3–6 months. Break even at just 46 sales.' },
  { q: 'Can I rebrand this?', a: 'Yes, you own it. But the Section 8 Landlord Cashflow Academy brand is already established with existing students.' },
  { q: 'Is there a non-compete?', a: 'Yes, the seller agrees not to compete in Section 8 education for 3 years.' },
  { q: 'Why do I need to sign an NDA and pay a deposit?', a: 'This platform represents $90,000+ in development and proprietary marketing systems. The $1,979 NDA deposit ensures only serious, qualified buyers access the live demo. The deposit is fully credited toward your purchase price if you proceed. This protects both of us.' },
  { q: 'What if I pay the NDA deposit and decide not to buy?', a: 'The $1,979 NDA deposit is non-refundable, but it guarantees you a full live demo, complete due diligence access, and a Q&A session. You walk away with nothing to lose but $1,979 — and full knowledge of the opportunity.' },
  { q: 'How do I know this is legitimate?', a: 'You will see the live platform, real student dashboard, admin panel, and all systems during the demo. We also provide financial documentation and full transparency during due diligence. The NDA process itself is proof of professionalism.' },
];

const modules = [
  { num: 1, title: 'The Section 8 Reality Check', lessons: 4 },
  { num: 2, title: 'Building Your Foundation', lessons: 3 },
  { num: 3, title: 'Market Selection Mastery', lessons: 5 },
  { num: 4, title: 'Deal Analysis & Acquisition', lessons: 6 },
  { num: 5, title: 'Tenant Screening & Placement', lessons: 4 },
  { num: 6, title: 'Legal & Compliance', lessons: 4 },
  { num: 7, title: 'Financing Strategies', lessons: 3 },
  { num: 8, title: 'Property Management', lessons: 3 },
  { num: 9, title: 'Financial Optimization', lessons: 3 },
  { num: 10, title: 'Scaling Your Portfolio', lessons: 4 },
  { num: 11, title: '90-Day Action Plan', lessons: 3 },
  { num: 12, title: 'Marketing & Tenant Attraction', lessons: 5 },
];

const toolkits = [
  'Market Selection Spreadsheet',
  'Deal Analysis Calculator',
  'PHA Vetting Checklist',
  'Inspection Readiness Checklist',
  'Entity Structure Diagram',
  'Risk Mitigation Framework',
  'Seller Call Scripts',
  'Off-Market Negotiation Templates',
  'Tenant Screening Framework',
  'Lease Agreement Templates',
];

function FAQ({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left p-5 flex justify-between items-center hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-gray-900 pr-4">{q}</span>
        <span className="text-2xl text-blue-600 flex-shrink-0">{open ? '−' : '+'}</span>
      </button>
      {open && <div className="px-5 pb-5 text-gray-600 border-t border-gray-100 pt-3">{a}</div>}
    </div>
  );
}

export default function BuyPage() {
  const { reportConversion } = useGoogleAdsConversion()

  useEffect(() => {
    reportConversion(
      '9guaCN-19ZEcEOLH-55D',
      1.0,
      'USD',
      `buy_page_view_${Date.now()}`
    )
  }, [reportConversion])

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-950" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(99,102,241,.4) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(168,85,247,.4) 0%, transparent 50%)' }} />
        <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-32 text-center">
          <div className="inline-block bg-yellow-500/20 text-yellow-300 text-sm font-bold px-4 py-1.5 rounded-full mb-6 tracking-wide border border-yellow-500/30">
            EXCLUSIVE ACQUISITION OPPORTUNITY
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            <span className="bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
              Section 8 Landlord Cashflow Academy
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-blue-200 mb-4 max-w-3xl mx-auto">
            Complete, turnkey online education business generating revenue in the{' '}
            <span className="text-white font-semibold">$50 Billion+ Section 8 housing market</span>
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 sm:p-6 border border-white/20 text-center w-full sm:w-auto">
              <div className="text-3xl sm:text-4xl md:text-5xl font-black text-green-400">$55,000</div>
              <div className="text-xs sm:text-sm text-gray-300 mt-1">Asking Price</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 sm:p-6 border border-white/20 text-center w-full sm:w-auto">
              <div className="text-3xl sm:text-4xl md:text-5xl font-black text-blue-400">90 Days</div>
              <div className="text-xs sm:text-sm text-gray-300 mt-1">Payment Plan</div>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 sm:p-6 border border-white/20 text-center w-full sm:w-auto">
              <div className="text-3xl sm:text-4xl md:text-5xl font-black text-purple-400">46 Sales</div>
              <div className="text-xs sm:text-sm text-gray-300 mt-1">to Break Even</div>
            </div>
          </div>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="https://wa.me/2348057097153?text=Hi%2C%20I%27m%20interested%20in%20acquiring%20the%20Section%208%20Landlord%20Cashflow%20Academy%20business."
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold py-3 px-6 sm:py-4 sm:px-10 rounded-xl text-base sm:text-lg shadow-lg shadow-green-500/25 transition-all hover:scale-105 flex items-center justify-center gap-2 sm:gap-3 w-full sm:w-auto"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 sm:w-6 sm:h-6"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Chat on WhatsApp
            </a>
            <a
              href="https://t.me/+2348057097153"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-bold py-3 px-6 sm:py-4 sm:px-10 rounded-xl text-base sm:text-lg shadow-lg shadow-blue-500/25 transition-all hover:scale-105 flex items-center justify-center gap-2 sm:gap-3 w-full sm:w-auto"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 sm:w-6 sm:h-6"><path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0h-.056zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
              Chat on Telegram
            </a>
            <a
              href="#overview"
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold py-3 px-6 sm:py-4 sm:px-10 rounded-xl text-base sm:text-lg transition-all w-full sm:w-auto text-center"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* ===== STATS BAR ===== */}
      <section className="bg-gray-900 border-y border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-6 text-center">
          {[
            { value: '47+', label: 'Video Lessons' },
            { value: '12', label: 'Course Modules' },
            { value: '10', label: 'Professional Toolkits' },
            { value: '10', label: 'Marketing Videos' },
            { value: '40', label: 'Blog Articles' },
            { value: '50+', label: 'Email Templates' },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-3xl font-black text-blue-400">{s.value}</div>
              <div className="text-sm text-gray-400 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== EXECUTIVE SUMMARY ===== */}
      <section id="overview" className="bg-gray-950 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Executive Summary</h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              A fully operational, revenue-generating online course platform in the most underserved niche in real estate education.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
              <h3 className="text-xl font-bold mb-6 text-blue-400">Business Details</h3>
              {[
                ['Business', 'Section 8 Landlord Cashflow Academy'],
                ['Industry', 'Online Education / Real Estate'],
                ['Model', 'Course Sales + Certificates + Referrals'],
                ['Status', 'Operational, proven revenue model'],
                ['Price', '$55,000 (flexible terms)'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-3 border-b border-gray-800 last:border-0">
                  <span className="text-gray-400">{k}</span>
                  <span className="font-semibold text-white">{v}</span>
                </div>
              ))}
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
              <h3 className="text-xl font-bold mb-6 text-green-400">What Makes This Special</h3>
              <ul className="space-y-4">
                {[
                  'Professional Next.js 16 web application (not WordPress)',
                  '47+ professional video lessons across 12 modules',
                  'Complete marketing ecosystem (funnels, emails, YouTube)',
                  'Student management (dashboards, certificates, forums)',
                  'Revenue systems (payments, 3-level referrals, upsells)',
                  'AI tutor bot for 24/7 automated student support',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="text-green-400 text-lg mt-0.5">&#10003;</span>
                    <span className="text-gray-300">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ===== REVENUE PROJECTIONS ===== */}
      <section id="financials" className="bg-gray-900 py-20 border-y border-gray-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Revenue Potential</h2>
            <p className="text-gray-400 text-lg">
              Pricing: <span className="text-green-400 font-bold">$997</span> (special) /{' '}
              <span className="text-green-400 font-bold">$1,779</span> (regular) per enrollment
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { tier: 'Conservative', sales: '2/week', annual: '$124,800', net: '$99,840', roi: '81%', highlight: false },
              { tier: 'Moderate', sales: '5/week', annual: '$312,000', net: '$234,000', roi: '325%', highlight: true },
              { tier: 'Aggressive', sales: '10/week', annual: '$624,000', net: '$436,800', roi: '694%', highlight: false },
            ].map((p) => (
              <div
                key={p.tier}
                className={`bg-gray-950 border rounded-2xl p-8 text-center ${
                  p.highlight ? 'border-purple-500 ring-2 ring-purple-500/20 scale-105' : 'border-gray-800'
                }`}
              >
                {p.highlight && (
                  <div className="text-xs font-bold text-purple-400 mb-3 tracking-widest">MOST LIKELY</div>
                )}
                <h3 className="text-xl font-bold mb-1">{p.tier}</h3>
                <p className="text-gray-500 text-sm mb-6">{p.sales}</p>
                <div className="text-4xl font-black mb-1 text-green-400">{p.annual}</div>
                <div className="text-sm text-gray-400">Annual Revenue</div>
                <div className="mt-4 pt-4 border-t border-gray-800">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Net (after marketing)</span>
                    <span className="text-white font-semibold">{p.net}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Year 1 ROI</span>
                    <span className="font-bold text-blue-400">{p.roi}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <p className="text-gray-500 text-sm">
              Secondary revenue: Digital certificates ($49.99) + Physical certificates ($99.99) + Future
              upsells (coaching, masterminds)
            </p>
          </div>
        </div>
      </section>

      {/* ===== WHAT'S INCLUDED ===== */}
      <section id="whats-included" className="bg-gray-950 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Everything Included in the Sale</h2>
            <p className="text-gray-400 text-lg">
              Estimated build cost from scratch:{' '}
              <span className="text-red-400 font-bold line-through">$90,000+</span> &rarr; You pay{' '}
              <span className="text-green-400 font-bold">$55,000</span>
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '💻', title: 'Web Application', desc: 'Next.js 16, TypeScript, Supabase, Tailwind CSS. Full source code, deployment-ready.', value: '$30K–$45K' },
              { icon: '🎓', title: '47+ Video Lessons', desc: '12 comprehensive modules covering every aspect of Section 8 investing. Quizzes included.', value: '$25K–$35K' },
              { icon: '📄', title: '10 Professional Toolkits', desc: 'Calculators, checklists, templates, scripts — ready-to-download PDFs.', value: '$5K–$8K' },
              { icon: '📖', title: '67-Page Ebook', desc: '"The Section 8 Cashflow System" — complete guide with real case studies.', value: '$2K' },
              { icon: '🎬', title: '10 YouTube Scripts', desc: 'Viral-ready scripts with hooks, timestamps, descriptions, and hashtag strategies.', value: '$5K' },
              { icon: '📧', title: 'Email Automation', desc: '50+ pre-written emails: welcome, onboarding, sales, referral, re-engagement sequences.', value: '$3K–$5K' },
              { icon: '📊', title: 'Sales Funnels', desc: 'Long-form sales page, VSL script, lead magnet funnels, thank-you pages with upsells.', value: '$8K–$12K' },
              { icon: '🤖', title: 'AI Tutor Bot', desc: '24/7 automated student support answering Section 8 questions. Saves 10–15 hrs/week.', value: 'Priceless' },
              { icon: '🎯', title: '3-Level Referral System', desc: 'Students promote for you. 20% / 10% / 5% commissions across three levels.', value: 'Priceless' },
              { icon: '🏆', title: 'Certificate System', desc: 'Digital ($49.99) + Physical ($99.99) certificates. LinkedIn sharing, verification links.', value: 'Revenue stream' },
              { icon: '🧮', title: 'Deal Calculator', desc: 'Interactive property analysis tool — cash flow, ROI, cap rate analysis.', value: 'Included' },
              { icon: '�', title: 'Deal Finder', desc: 'Built-in tool to discover and evaluate Section 8 investment opportunities in target markets.', value: 'Included' },
              { icon: '🎥', title: '10 Marketing Videos', desc: '10 done-for-you professional marketing videos with YouTube channel created and ready to go. (Channel not included in sale)', value: '$10K+' },
              { icon: '✍️', title: '40 Blog Articles', desc: '40 done-for-you SEO-optimized articles ready to be posted as weekly blog content — nearly a year of content marketing.', value: '$8K+' },
              { icon: '�💬', title: 'Discussion Forums', desc: 'Community features: forums, study groups, leaderboards, activity feeds.', value: 'Included' },
              { icon: '👨‍💼', title: 'Admin Dashboard', desc: 'Manage students, content, sales analytics, certificates, emails — everything.', value: 'Included' },
              { icon: '🔒', title: 'Enterprise Security', desc: 'Rate limiting, session management, anti-account sharing, GDPR compliant.', value: 'Included' },
              { icon: '📋', title: 'Deployment Guides', desc: 'Docs for Vercel, Contabo, VPS. Nginx configs, PM2, SSL, env templates.', value: 'Included' },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-blue-500/50 transition-colors group"
              >
                <div className="text-3xl mb-3">{item.icon}</div>
                <h3 className="text-lg font-bold mb-2 group-hover:text-blue-400 transition-colors">
                  {item.title}
                </h3>
                <p className="text-gray-400 text-sm mb-3">{item.desc}</p>
                <div className="text-xs font-semibold text-green-400">{item.value} value</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CURRICULUM ===== */}
      <section className="bg-gray-900 py-20 border-y border-gray-800">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Complete 12-Module Curriculum</h2>
            <p className="text-gray-400 text-lg">47+ professional video lessons with quizzes, transcripts, and progress tracking</p>
          </div>
          <div className="space-y-3">
            {modules.map((m) => (
              <div
                key={m.num}
                className="bg-gray-950 border border-gray-800 rounded-xl p-5 flex items-center justify-between hover:border-purple-500/40 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/20 text-purple-400 font-bold flex items-center justify-center text-sm">
                    {String(m.num).padStart(2, '0')}
                  </div>
                  <span className="font-semibold">{m.title}</span>
                </div>
                <span className="text-sm text-gray-500">{m.lessons} lessons</span>
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-sm">
            {[
              { v: '12+', l: 'Quizzes' },
              { v: '10', l: 'PDF Toolkits' },
              { v: '67pg', l: 'Ebook' },
              { v: 'Unlimited', l: 'Student Access' },
            ].map((s) => (
              <div key={s.l} className="bg-gray-950 border border-gray-800 rounded-lg p-3">
                <div className="font-bold text-blue-400">{s.v}</div>
                <div className="text-gray-500">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TOOLKITS ===== */}
      <section className="bg-gray-950 py-20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">10 Professional Toolkits</h2>
            <p className="text-gray-400">Downloadable PDFs and spreadsheets included with the course</p>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {toolkits.map((t, i) => (
              <div key={t} className="flex items-center gap-3 bg-gray-900 border border-gray-800 rounded-lg p-4">
                <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-400 font-bold flex items-center justify-center text-xs flex-shrink-0">
                  {i + 1}
                </div>
                <span className="text-gray-300">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TECH STACK ===== */}
      <section className="bg-gray-900 py-20 border-y border-gray-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Modern Tech Stack</h2>
            <p className="text-gray-400">Not WordPress. Not outdated. Professional, scalable, enterprise-ready.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { tech: 'Next.js 16', cat: 'Framework', color: 'text-white' },
              { tech: 'TypeScript', cat: 'Language', color: 'text-blue-400' },
              { tech: 'Supabase', cat: 'Database', color: 'text-green-400' },
              { tech: 'Tailwind CSS', cat: 'Styling', color: 'text-cyan-400' },
              { tech: 'NextAuth.js', cat: 'Auth', color: 'text-purple-400' },
              { tech: 'Prisma ORM', cat: 'Data Layer', color: 'text-indigo-400' },
              { tech: 'AWS SES', cat: 'Email', color: 'text-yellow-400' },
              { tech: 'AWS S3', cat: 'Storage', color: 'text-orange-400' },
            ].map((t) => (
              <div
                key={t.tech}
                className="bg-gray-950 border border-gray-800 rounded-xl p-5 text-center hover:border-blue-500/40 transition-colors"
              >
                <div className={`text-xl font-bold ${t.color} mb-1`}>{t.tech}</div>
                <div className="text-xs text-gray-500">{t.cat}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== MARKET OPPORTUNITY ===== */}
      <section className="bg-gray-950 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Massive Market Opportunity</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-blue-900/50 to-blue-950 border border-blue-800 rounded-2xl p-8 text-center">
              <div className="text-3xl sm:text-5xl font-black text-blue-400 mb-2">$50B+</div>
              <div className="text-gray-300 font-semibold mb-2">Annual Government Spending</div>
              <div className="text-sm text-gray-500">Section 8 Housing Choice Voucher Program funded by the U.S. Treasury</div>
            </div>
            <div className="bg-gradient-to-br from-purple-900/50 to-purple-950 border border-purple-800 rounded-2xl p-6 sm:p-8 text-center">
              <div className="text-3xl sm:text-5xl font-black text-purple-400 mb-2">5M+</div>
              <div className="text-gray-300 font-semibold mb-2">Active Voucher Holders</div>
              <div className="text-sm text-gray-500">Millions more on waitlists — unlimited demand for landlord education</div>
            </div>
            <div className="bg-gradient-to-br from-green-900/50 to-green-950 border border-green-800 rounded-2xl p-6 sm:p-8 text-center">
              <div className="text-2xl sm:text-5xl font-black text-green-400 mb-2">Blue Ocean</div>
              <div className="text-gray-300 font-semibold mb-2">Underserved Niche</div>
              <div className="text-sm text-gray-500">Most courses teach flipping or Airbnb. Section 8 education is virtually untapped.</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PAYMENT PLANS ===== */}
      <section id="pricing" className="bg-gray-900 py-20 border-y border-gray-800">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Flexible Payment Options</h2>
            <p className="text-gray-400 text-lg">Multiple ways to acquire this business — choose what works for you</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-950 border border-gray-800 rounded-2xl p-8">
              <div className="text-sm font-bold text-gray-500 mb-2">OPTION 1</div>
              <h3 className="text-2xl font-bold mb-4">Cash Payment</h3>
              <div className="text-4xl font-black text-green-400 mb-4">$55,000</div>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>&#10003; Full payment upfront</li>
                <li>&#10003; Immediate complete transfer</li>
                <li>&#10003; 90 days premium tech support</li>
                <li>&#10003; No interest</li>
              </ul>
            </div>
            <div className="bg-gray-950 border-2 border-blue-500 rounded-2xl p-8 relative">
              <div className="absolute -top-3 left-6 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                RECOMMENDED
              </div>
              <div className="text-sm font-bold text-blue-400 mb-2">OPTION 2</div>
              <h3 className="text-2xl font-bold mb-4">90-Day Payment Plan</h3>
              <div className="text-4xl font-black text-green-400 mb-4">$55,000</div>
              <ul className="space-y-2 text-gray-300 text-sm">
                <li>&#10003; <strong>$20,000</strong> down payment (day 1)</li>
                <li>&#10003; <strong>$17,500</strong> at 30 days</li>
                <li>&#10003; <strong>$17,500</strong> at 60 days</li>
                <li>&#10003; 0% interest</li>
                <li>&#10003; Full access from day 1</li>
                <li>&#10003; 90 days tech support included</li>
              </ul>
            </div>
            <div className="bg-gray-950 border border-gray-800 rounded-2xl p-8">
              <div className="text-sm font-bold text-gray-500 mb-2">OPTION 3</div>
              <h3 className="text-2xl font-bold mb-4">Extended Plan</h3>
              <div className="text-4xl font-black text-yellow-400 mb-4">$57,000</div>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>&#10003; $18,000 down payment</li>
                <li>&#10003; $6,500 x 6 monthly payments</li>
                <li>&#10003; Full access from day 1</li>
                <li>&#10003; Small premium for extended terms</li>
              </ul>
            </div>
            <div className="bg-gray-950 border border-gray-800 rounded-2xl p-8">
              <div className="text-sm font-bold text-gray-500 mb-2">OPTION 4</div>
              <h3 className="text-2xl font-bold mb-4">Revenue Share</h3>
              <div className="text-4xl font-black text-purple-400 mb-4">$30K + %</div>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>&#10003; $30,000 down payment</li>
                <li>&#10003; 10% of gross sales for 12 months</li>
                <li>&#10003; For confident marketing-savvy buyers</li>
                <li>&#10003; Aligned incentives</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ===== LIFETIME SUPPORT ===== */}
      <section className="bg-gray-950 py-20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-gradient-to-r from-blue-900/60 to-purple-900/60 border border-blue-700/50 rounded-2xl p-10">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-black mb-3">Transition &amp; Lifetime Support</h2>
              <p className="text-gray-400">You are not buying and being abandoned — we ensure a smooth handoff</p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-bold text-green-400 mb-4">Included FREE (90 Days)</h3>
                <ul className="space-y-3 text-gray-300 text-sm">
                  <li>&#10003; 2-hour platform walkthrough call</li>
                  <li>&#10003; Email support from seller</li>
                  <li>&#10003; Marketing strategy consultation</li>
                  <li>&#10003; Monthly check-in calls</li>
                  <li>&#10003; Technical troubleshooting</li>
                  <li>&#10003; GitHub repository transfer</li>
                  <li>&#10003; Domain transfer assistance</li>
                  <li>&#10003; All deployment documentation</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold text-purple-400 mb-4">Lifetime Tech Support</h3>
                <div className="bg-gray-950 border border-gray-800 rounded-xl p-6">
                  <div className="text-3xl font-black text-white mb-1">
                    $779<span className="text-lg text-gray-400">/month</span>
                  </div>
                  <p className="text-gray-400 text-sm mb-4">Optional retainer for ongoing technical support</p>
                  <ul className="space-y-2 text-gray-300 text-sm">
                    <li>&#10003; Priority bug fixes</li>
                    <li>&#10003; Feature development</li>
                    <li>&#10003; Platform maintenance</li>
                    <li>&#10003; Performance optimization</li>
                    <li>&#10003; Cancel anytime</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== WHO THIS IS FOR ===== */}
      <section className="bg-gray-900 py-20 border-y border-gray-800">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-4xl font-black text-center mb-12">Is This Right For You?</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-green-950/30 border border-green-800/50 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-green-400 mb-6">Perfect If You Are...</h3>
              <ul className="space-y-3 text-gray-300">
                {[
                  'A real estate coach wanting a proven product',
                  'A course creator looking for Section 8 content',
                  'A digital marketer who can drive traffic',
                  'An acquisition entrepreneur (buy vs. build)',
                  'A real estate investor diversifying into digital',
                  'Ready to commit 10–30 hours/week',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-green-400">&#10003;</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-red-950/20 border border-red-900/30 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-red-400 mb-6">Not For You If...</h3>
              <ul className="space-y-3 text-gray-400">
                {[
                  'You want passive income with zero effort',
                  "You don't have marketing skills or budget",
                  "You're not willing to learn the platform",
                  'You expect instant results overnight',
                  "You can't commit to student support",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-red-400">&#10007;</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section id="faq" className="bg-gray-950 py-20">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-4xl font-black text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map((faq) => (
              <FAQ key={faq.q} q={faq.q} a={faq.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== TRANSITION TIMELINE ===== */}
      <section className="bg-gray-900 py-20 border-y border-gray-800">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-4xl font-black text-center mb-12">Transition Timeline</h2>
          <div className="space-y-6">
            {[
              { week: 'Week 1', title: 'Initial Transfer', items: 'Purchase agreement signed, down payment received, GitHub + admin + domain transfer begins' },
              { week: 'Week 2', title: 'Training & Setup', items: '2-hour platform walkthrough, email/hosting setup, payment processor transfer' },
              { week: 'Week 3', title: 'Student Communication', items: 'Announce new ownership, continuity messaging, introduction from new owner' },
              { week: 'Week 4', title: 'Full Independence', items: 'Buyer fully operational, seller available for questions, all transfers complete' },
              { week: 'Days 30–90', title: 'Support Period', items: 'Email support, monthly check-in calls, marketing advice, troubleshooting' },
            ].map((step, i) => (
              <div key={step.week} className="flex gap-6 items-start">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-sm border border-blue-500/30">
                    {i + 1}
                  </div>
                  {i < 4 && <div className="w-0.5 h-12 bg-gray-800 mt-2" />}
                </div>
                <div className="pb-4">
                  <div className="text-xs font-bold text-blue-400 mb-1">{step.week}</div>
                  <h3 className="text-lg font-bold mb-1">{step.title}</h3>
                  <p className="text-gray-400 text-sm">{step.items}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== BUYER PROTECTION ===== */}
      <section className="bg-gray-950 py-16">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-black text-center mb-4">Buyer Protection &amp; Legal</h2>
          <p className="text-gray-400 text-center mb-10 max-w-2xl mx-auto">
            We take security seriously. Our process protects both buyer and seller at every step.
          </p>

          {/* Acquisition Process */}
          <div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border border-yellow-700/40 rounded-2xl p-8 mb-8">
            <h3 className="text-xl font-bold text-yellow-400 mb-6 text-center">How the Acquisition Works (Step by Step)</h3>
            <div className="grid md:grid-cols-4 gap-4">
              {[
                { step: '1', title: 'Initial Chat', desc: 'Connect via WhatsApp or Telegram. Ask questions, verify opportunity.', icon: '💬' },
                { step: '2', title: 'Sign NDA + $1,979 Deposit', desc: 'Non-refundable NDA deposit proves you are serious. Deposit applies toward purchase price.', icon: '📝' },
                { step: '3', title: 'Platform Demo', desc: 'Full live demo of dashboard, admin panel, funnels, and student experience. You see everything.', icon: '🖥️' },
                { step: '4', title: 'Purchase & Transfer', desc: 'Sign purchase agreement, make payment (flexible terms), and receive all assets.', icon: '🤝' },
              ].map((s) => (
                <div key={s.step} className="bg-gray-950/60 rounded-xl p-5 text-center border border-yellow-800/30">
                  <div className="text-3xl mb-2">{s.icon}</div>
                  <div className="text-xs font-bold text-yellow-400 mb-1">STEP {s.step}</div>
                  <h4 className="font-bold text-white mb-2">{s.title}</h4>
                  <p className="text-gray-400 text-xs">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Why NDA */}
          <div className="bg-red-950/20 border border-red-900/30 rounded-2xl p-8 mb-8">
            <h3 className="text-xl font-bold text-red-400 mb-4">&#128274; Why We Require NDA + Deposit Before Demo</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-gray-300 text-sm mb-4">
                  This platform represents over <strong className="text-white">$90,000+ in development</strong>, proprietary marketing systems, and proven funnels.
                  We cannot risk exposing our systems, code architecture, and strategies to non-serious inquiries.
                </p>
                <p className="text-gray-400 text-sm">
                  The $1,979 NDA deposit is <strong className="text-white">fully credited toward your purchase price</strong> if you proceed.
                  It ensures only qualified, committed buyers access the platform demo.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-white mb-3">What the NDA Covers:</h4>
                <ul className="space-y-2 text-gray-400 text-sm">
                  <li>&#128274; No replication of business model or content</li>
                  <li>&#128274; No sharing of proprietary systems or strategies</li>
                  <li>&#128274; No recording or screenshotting of demo</li>
                  <li>&#128274; Confidentiality of all shared information</li>
                  <li>&#128274; Legal enforcement with binding arbitration</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">Legal Documents Included</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>&#10003; Non-Disclosure Agreement (NDA)</li>
                <li>&#10003; Asset Purchase Agreement</li>
                <li>&#10003; Non-Compete Agreement (3 years)</li>
                <li>&#10003; IP Transfer Agreement</li>
                <li>&#10003; Bill of Sale</li>
              </ul>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">Asset Transfer Checklist</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>&#10003; GitHub repository (complete source code)</li>
                <li>&#10003; Domain (section8landlordcourse.online)</li>
                <li>&#10003; Database access (Supabase admin)</li>
                <li>&#10003; Email config (AWS SES)</li>
                <li>&#10003; Payment processor accounts</li>
                <li>&#10003; All marketing materials &amp; graphics</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section id="contact" className="relative py-24">
        <div className="absolute inset-0 bg-gradient-to-br from-green-900 via-blue-900 to-purple-900" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(34,197,94,.4) 0%, transparent 50%)' }} />
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-6">Ready to Own This Business?</h2>
          <p className="text-xl text-gray-300 mb-4 max-w-xl mx-auto">
            Complete turnkey operation. Proven revenue model. Evergreen niche. Flexible payment terms.
          </p>
          <p className="text-lg text-gray-400 mb-10">
            This business will not sit on the market long. Serious buyers are already reviewing the platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6">
            <a
              href="https://wa.me/2348057097153?text=Hi%2C%20I%27m%20ready%20to%20acquire%20the%20Section%208%20Landlord%20Cashflow%20Academy.%20Let%27s%20talk."
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold py-5 px-10 rounded-xl text-xl shadow-lg shadow-green-500/30 transition-all hover:scale-105 flex items-center gap-3"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp Now
            </a>
            <a
              href="https://t.me/+2348057097153"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-bold py-5 px-10 rounded-xl text-xl shadow-lg shadow-blue-500/30 transition-all hover:scale-105 flex items-center gap-3"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7"><path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0h-.056zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
              Telegram Now
            </a>
          </div>
          <p className="text-sm text-gray-400 mb-6">Instant response &middot; Serious inquiries only &middot; NDA required before access</p>
          <div className="mt-4 pt-6 border-t border-white/10">
            <a
              href="mailto:bizoppventures@gmail.com?subject=Platform Demo Request - Section 8 Academy"
              className="text-purple-300 hover:text-purple-200 font-semibold transition-colors"
            >
              Request Platform Demo via Email &rarr;
            </a>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="bg-gray-950 border-t border-gray-800 py-8 text-center text-sm text-gray-500 pb-24 sm:pb-8">
        <p>&copy; 2026 Section 8 Landlord Cashflow Academy &middot; Business For Sale &middot; $55,000</p>
        <p className="mt-2 max-w-xl mx-auto">
          All information is true and accurate to the best of the seller&apos;s knowledge. Financial projections
          are estimates based on industry standards and are not guarantees.
        </p>
      </footer>

      {/* ===== FLOATING CHAT BUTTONS ===== */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        <a
          href="https://wa.me/2348057097153?text=Hi%2C%20I%27m%20interested%20in%20acquiring%20the%20Section%208%20Landlord%20Cashflow%20Academy."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="bg-green-500 hover:bg-green-400 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg shadow-green-500/40 transition-all hover:scale-110"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        </a>
        <a
          href="https://t.me/+2348057097153"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on Telegram"
          className="bg-blue-500 hover:bg-blue-400 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg shadow-blue-500/40 transition-all hover:scale-110"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7"><path d="M11.944 0A12 12 0 000 12a12 12 0 0012 12 12 12 0 0012-12A12 12 0 0012 0h-.056zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 01.171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
        </a>
      </div>
    </div>
  );
}
