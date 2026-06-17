'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { NavHeader } from '@/components/nav-header'
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  Eye,
  ArrowRight,
  Search,
} from 'lucide-react'
import type { UserRole } from '@/lib/supabase/types'

interface QueueItem {
  id: string
  status: 'NEEDS_HUMAN' | 'CLAIMED' | 'IN_REVIEW'
  propertyAddress: string
  city: string
  state: string
  zipCode: string | null
  askingPrice: number | null
  autoScore: number | null
  assigneeId: string | null
  slaDeadline: string | null
  slaWarnedAt: string | null
  slaBreachedAt: string | null
  user: { id: string; email: string | null; name: string | null; activePlan: string | null; serialId: string | null } | null
}

export function AdminDealReviewQueue({
  initialReviews,
  currentUserId,
  role,
}: {
  initialReviews: QueueItem[]
  currentUserId: string
  role: UserRole
}) {
  const [reviews, setReviews] = useState<QueueItem[]>(initialReviews)
  const [filter, setFilter] = useState<'queue' | 'mine' | 'all'>('queue')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState<number>(Date.now())

  // Tick the clock every minute for live SLA countdowns
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  // Fetch on filter change
  useEffect(() => {
    let cancelled = false
    async function load() {
      const params = new URLSearchParams()
      if (filter === 'queue') params.set('status', 'queue')
      if (filter === 'mine') {
        params.set('status', 'queue')
        params.set('mine', '1')
      }
      if (filter === 'all') params.set('status', 'all')
      if (search.trim()) params.set('search', search.trim())

      const res = await fetch(`/api/admin/deal-reviews?${params}`)
      if (cancelled) return
      const data = await res.json()
      if (res.ok) setReviews(data.reviews || [])
    }
    load()
    return () => {
      cancelled = true
    }
  }, [filter, search])

  const stats = useMemo(() => {
    const queue = reviews.filter((r) => r.status === 'NEEDS_HUMAN').length
    const claimed = reviews.filter((r) => r.status === 'CLAIMED' || r.status === 'IN_REVIEW').length
    const breached = reviews.filter(
      (r) => r.slaDeadline && new Date(r.slaDeadline).getTime() < now
    ).length
    return { queue, claimed, breached }
  }, [reviews, now])

  async function action(id: string, body: any) {
    setBusyId(id)
    setError(null)
    try {
      const res = await fetch(`/api/admin/deal-reviews/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Action failed')
      // Update local list
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, ...data.review } : r)))
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <Badge className="mb-2 bg-cyan-600 text-white">{role}</Badge>
            <h1 className="text-3xl md:text-4xl font-black text-white">Deal Review Queue</h1>
            <p className="text-slate-400 mt-2">
              Score on PHA demand, cash flow, condition, and waitlist. SLA: 48 hours.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <Stat label="In Queue" value={stats.queue} />
            <Stat label="Claimed" value={stats.claimed} tone="text-blue-400" />
            <Stat
              label="SLA Breached"
              value={stats.breached}
              tone={stats.breached > 0 ? 'text-rose-400' : 'text-slate-400'}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <FilterButton active={filter === 'queue'} onClick={() => setFilter('queue')}>
            Queue
          </FilterButton>
          <FilterButton active={filter === 'mine'} onClick={() => setFilter('mine')}>
            Mine
          </FilterButton>
          <FilterButton active={filter === 'all'} onClick={() => setFilter('all')}>
            All
          </FilterButton>

          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search address or city…"
              className="pl-9 bg-slate-900 border-slate-700"
            />
          </div>
        </div>

        {error && (
          <Card className="bg-red-900/30 border-red-500/40 p-3 text-sm text-red-200">{error}</Card>
        )}

        {/* List */}
        {reviews.length === 0 ? (
          <Card className="bg-slate-800/40 border-slate-700 p-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Queue is clear</h3>
            <p className="text-slate-400">No deal reviews waiting. Nice work.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => {
              const isMine = r.assigneeId === currentUserId
              const sla = r.slaDeadline ? new Date(r.slaDeadline).getTime() : null
              const slaMs = sla ? sla - now : null
              const slaBreached = slaMs != null && slaMs < 0
              const slaWarning = slaMs != null && slaMs >= 0 && slaMs < 12 * 3600 * 1000

              return (
                <Card
                  key={r.id}
                  className={`bg-slate-800/60 border ${
                    slaBreached
                      ? 'border-rose-500/60'
                      : slaWarning
                        ? 'border-amber-500/40'
                        : 'border-slate-700'
                  } p-5 hover:border-slate-500 transition`}
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <Badge
                          className={
                            r.status === 'NEEDS_HUMAN'
                              ? 'bg-amber-500 text-slate-900'
                              : r.status === 'CLAIMED'
                                ? 'bg-blue-500 text-slate-900'
                                : 'bg-blue-600 text-white'
                          }
                        >
                          {r.status === 'NEEDS_HUMAN' ? (
                            <Clock className="w-3 h-3 mr-1" />
                          ) : (
                            <Eye className="w-3 h-3 mr-1" />
                          )}
                          {r.status === 'NEEDS_HUMAN' ? 'Queue' : r.status === 'CLAIMED' ? 'Claimed' : 'In Review'}
                        </Badge>

                        {isMine && (
                          <Badge className="bg-emerald-500 text-white text-xs">Yours</Badge>
                        )}

                        {r.autoScore != null && (
                          <span className="text-xs text-slate-400">
                            Auto: <span className="text-white font-bold">{r.autoScore}/100</span>
                          </span>
                        )}

                        {sla && (
                          <span
                            className={`text-xs ${
                              slaBreached
                                ? 'text-rose-400 font-bold'
                                : slaWarning
                                  ? 'text-amber-400'
                                  : 'text-slate-400'
                            } flex items-center gap-1`}
                          >
                            {slaBreached ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            {slaBreached
                              ? `Breached by ${Math.floor(-slaMs! / 3600000)}h`
                              : `${Math.floor(slaMs! / 3600000)}h ${Math.floor(
                                  (slaMs! % 3600000) / 60000
                                )}m left`}
                          </span>
                        )}
                      </div>

                      <h4 className="font-bold text-white truncate">{r.propertyAddress}</h4>
                      <p className="text-xs text-slate-400">
                        {r.city}, {r.state} {r.zipCode || ''} ·{' '}
                        {r.askingPrice ? `$${Number(r.askingPrice).toLocaleString()}` : '—'}
                      </p>
                      {r.user && (
                        <p className="text-xs text-slate-500 mt-1">
                          Student: {r.user.name || r.user.email} ({r.user.activePlan || 'unknown'})
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {r.status === 'NEEDS_HUMAN' && (
                        <Button
                          onClick={() => action(r.id, { action: 'claim' })}
                          disabled={busyId === r.id}
                          size="sm"
                          className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold"
                        >
                          Claim
                        </Button>
                      )}

                      {(r.status === 'CLAIMED' || r.status === 'IN_REVIEW') && isMine && (
                        <Button
                          asChild
                          size="sm"
                          className="bg-blue-500 hover:bg-blue-600 text-white font-bold"
                        >
                          <Link href={`/admin/deal-reviews/${r.id}`}>
                            Open
                            <ArrowRight className="w-3 h-3 ml-1" />
                          </Link>
                        </Button>
                      )}

                      {(r.status === 'CLAIMED' || r.status === 'IN_REVIEW') && !isMine && (
                        <Button asChild size="sm" variant="outline" className="border-slate-600">
                          <Link href={`/admin/deal-reviews/${r.id}`}>View</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
        active
          ? 'bg-yellow-500 text-slate-900'
          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
      }`}
    >
      {children}
    </button>
  )
}

function Stat({ label, value, tone = 'text-white' }: { label: string; value: number; tone?: string }) {
  return (
    <div className="text-right">
      <div className={`text-2xl font-black ${tone}`}>{value}</div>
      <div className="text-xs text-slate-500 uppercase tracking-wide">{label}</div>
    </div>
  )
}
