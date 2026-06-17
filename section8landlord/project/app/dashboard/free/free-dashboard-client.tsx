'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  PlayCircle,
  Lock,
  Calculator,
  CheckCircle,
  Award,
  Users,
  Chrome,
  Newspaper,
  TrendingUp,
  FileText,
  Trophy,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { NavHeader } from '@/components/nav-header'

type Module = {
  id: string
  title: string
  description: string | null
  chapterNumber: number
  lessons: any[]
}

type ProgressType = {
  id: string
  lessonId: string
  completed: boolean
}

type Props = {
  modules: Module[]
  progress: ProgressType[]
  stats: { totalLessons: number; completedLessons: number; completionPercentage: number }
  userName: string
  serialId?: string
  freeModuleId: string | null
}

/**
 * Free-plan dashboard. Marketing-first design:
 *   • Module 1 fully accessible
 *   • Modules 2-12 visible but locked
 *   • Tools (Deal Engine, Deal Reviews, Community, Extension, Market Updates,
 *     90-day tracker) shown as locked cards with "What you'll unlock" copy
 *   • CTAs link to /funnel/pricing — no discount language anywhere
 */
export function FreeDashboardClient({
  modules,
  progress,
  stats,
  userName,
  freeModuleId,
}: Props) {
  const progressMap = useMemo(() => new Map(progress.map((p) => [p.lessonId, p])), [progress])

  const freeModule = modules.find((m) => m.id === freeModuleId) || modules[0]
  const freeLessonsCompleted = freeModule
    ? freeModule.lessons.filter((l: any) => progressMap.get(l.id)?.completed).length
    : 0
  const freeLessonsTotal = freeModule?.lessons.length || 0
  const freeProgressPct = freeLessonsTotal > 0
    ? Math.round((freeLessonsCompleted / freeLessonsTotal) * 100)
    : 0

  const lockedModules = modules.filter((m) => m.id !== freeModuleId)

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* ── Header ───────────────────────────────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <Badge className="mb-3 bg-blue-500 text-white">Free plan</Badge>
            <h1 className="text-3xl md:text-4xl font-black text-white">
              Welcome, {userName.split(' ')[0]} 👋
            </h1>
            <p className="text-slate-400 mt-2">
              You have full access to <strong className="text-yellow-400">Module 1</strong> and the Deal
              Calculator preview. Everything else is unlocked when you upgrade.
            </p>
          </div>
          <div className="flex gap-3">
            <Button asChild size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold">
              <Link href="/funnel/pricing">
                Upgrade Your Plan
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>

        {/* ── Module 1 (active) ────────────────────────────────────── */}
        <section className="mb-10">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-yellow-400" />
            Your free module
          </h2>

          {freeModule && (
            <Card className="bg-gradient-to-br from-emerald-500/10 to-blue-500/10 border-2 border-emerald-500/40 p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                <div className="flex-1">
                  <Badge className="bg-emerald-500 text-white mb-3">Unlocked</Badge>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    Module {freeModule.chapterNumber}: {freeModule.title}
                  </h3>
                  {freeModule.description && (
                    <p className="text-slate-300 mb-4">{freeModule.description}</p>
                  )}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2 text-sm">
                      <span className="text-slate-300">{freeLessonsCompleted} of {freeLessonsTotal} lessons completed</span>
                      <span className="text-emerald-400 font-bold">{freeProgressPct}%</span>
                    </div>
                    <Progress value={freeProgressPct} className="h-2" />
                  </div>
                  <Button asChild size="lg" className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold">
                    <Link href={`/course?module=${freeModule.id}`}>
                      {freeLessonsCompleted === 0 ? 'Start Module 1' : 'Continue Module 1'}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Link>
                  </Button>
                </div>
                <div className="hidden md:block">
                  <div className="w-32 h-32 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
                    <PlayCircle className="w-16 h-16 text-emerald-400" />
                  </div>
                </div>
              </div>
            </Card>
          )}
        </section>

        {/* ── Locked Modules (2-12) ────────────────────────────────── */}
        {lockedModules.length > 0 && (
          <section className="mb-10">
            <div className="flex items-end justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-slate-500" />
                Modules 2 – {lockedModules.length + 1} (locked)
              </h2>
              <Link href="/funnel/pricing" className="text-sm text-yellow-400 hover:text-yellow-300 underline">
                Unlock all modules →
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lockedModules.map((module) => (
                <Card key={module.id} className="relative bg-slate-800/60 border-slate-700 p-5 opacity-80 hover:opacity-100 transition">
                  <div className="absolute top-3 right-3">
                    <Lock className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">
                    Module {module.chapterNumber}
                  </div>
                  <h4 className="text-lg font-bold text-white mb-2">{module.title}</h4>
                  {module.description && (
                    <p className="text-sm text-slate-400 line-clamp-2 mb-3">{module.description}</p>
                  )}
                  <p className="text-xs text-slate-500">
                    {module.lessons.length} lesson{module.lessons.length === 1 ? '' : 's'}
                  </p>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* ── What you'll unlock (paid features grayed) ────────────── */}
        <section className="mb-10">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            What you'll unlock when you upgrade
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <LockedFeatureCard
              icon={Calculator}
              tier="Standard"
              title="Full Deal Calculator"
              description="Save deals, run sensitivity analysis, export PDF reports. Free preview is read-only."
            />
            <LockedFeatureCard
              icon={TrendingUp}
              tier="Standard"
              title="Deal Engine"
              description="50-state Section 8 property search with FMR data, voucher status, and instant scoring."
            />
            <LockedFeatureCard
              icon={FileText}
              tier="Standard"
              title="Portfolio Submissions"
              description="Submit completed deals for credentialing. Build your professional Section 8 track record."
            />
            <LockedFeatureCard
              icon={Trophy}
              tier="Standard"
              title="90-Day Implementation Tracker"
              description="Week-by-week roadmap from Module 1 to your first cash-flowing property."
            />
            <LockedFeatureCard
              icon={Award}
              tier="Pro / Elite"
              title="3 Deal Reviews per Month"
              description="Submit a property, get expert feedback inside 48 hours. Score, risks, recommended next step."
              tierColor="bg-cyan-500"
            />
            <LockedFeatureCard
              icon={Newspaper}
              tier="Pro / Elite"
              title="Monthly Market Updates"
              description="HUD policy changes, voucher waitlist deltas, 3 markets to watch. Lands in your inbox monthly."
              tierColor="bg-cyan-500"
            />
            <LockedFeatureCard
              icon={Users}
              tier="Pro / Elite"
              title="Private Pro Community"
              description="Deal partnerships, urgent compliance Q&A, weekly investor threads. Cancel-anytime access."
              tierColor="bg-cyan-500"
            />
            <LockedFeatureCard
              icon={Chrome}
              tier="Pro / Elite"
              title="Browser Extension"
              description="Hemlane, Zillow, Redfin, Realtor.com overlays. Section 8 score on every listing."
              tierColor="bg-cyan-500"
            />
            <LockedFeatureCard
              icon={CheckCircle}
              tier="Elite"
              title="Annual Portfolio Strategy Session"
              description="60-minute session each year to plan acquisitions, financing, and portfolio scaling."
              tierColor="bg-yellow-500"
            />
          </div>
        </section>

        {/* ── Final CTA ────────────────────────────────────────────── */}
        <section className="mb-10">
          <Card className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border-2 border-yellow-500/30 p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3">
              Ready to keep going?
            </h2>
            <p className="text-slate-300 max-w-2xl mx-auto mb-6">
              Standard gives you the full curriculum and tools forever. Pro adds expert deal reviews and the
              community. Elite is Pro paid annually with priority queue. Pick the one that matches how
              actively you're investing.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg" className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold">
                <Link href="/funnel/pricing">
                  Compare Plans
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </Card>
        </section>
      </main>
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────

function LockedFeatureCard({
  icon: Icon,
  tier,
  tierColor = 'bg-slate-600',
  title,
  description,
}: {
  icon: any
  tier: string
  tierColor?: string
  title: string
  description: string
}) {
  return (
    <Card className="relative bg-slate-800/40 border-slate-700 p-5 group hover:border-slate-500 transition">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-slate-700/40 flex items-center justify-center">
          <Icon className="w-5 h-5 text-slate-500" />
        </div>
        <Badge className={`${tierColor} text-white text-xs`}>{tier}</Badge>
      </div>
      <h4 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
        <Lock className="w-3 h-3 text-slate-500" />
        {title}
      </h4>
      <p className="text-sm text-slate-400">{description}</p>
    </Card>
  )
}
