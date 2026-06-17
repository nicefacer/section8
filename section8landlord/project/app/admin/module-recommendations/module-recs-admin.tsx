'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { NavHeader } from '@/components/nav-header'
import type { DealReviewCriterion } from '@/lib/supabase/types'

interface ModuleRow {
  id: string
  title: string
  chapterNumber: number
  recommendsForCriterion: DealReviewCriterion | null
}

const CRITERION_LABEL: Record<DealReviewCriterion, string> = {
  LOCATION: 'Location (PHA Demand)',
  CASH_FLOW: 'Cash Flow',
  CONDITION: 'Property Condition',
  WAITLIST: 'Voucher Waitlist',
}

export function ModuleRecsAdmin({ initial }: { initial: ModuleRow[] }) {
  const [modules, setModules] = useState<ModuleRow[]>(initial)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function setRec(moduleId: string, value: string) {
    setBusyId(moduleId)
    setError(null)
    try {
      const res = await fetch('/api/admin/module-recommendations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moduleId,
          recommendsForCriterion: value === '__none__' ? null : value,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Save failed')
      setModules((prev) =>
        prev.map((m) => (m.id === moduleId ? { ...m, recommendsForCriterion: data.module.recommendsForCriterion } : m))
      )
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <NavHeader />

      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <div>
          <Badge className="mb-2 bg-slate-700 text-slate-200">Admin</Badge>
          <h1 className="text-3xl md:text-4xl font-black text-white">Module Recommendations</h1>
          <p className="text-slate-400 mt-2">
            When a deal scores low (≤ 5/10) on a criterion, students see a recommendation to revisit
            the module(s) you map below. Multiple modules per criterion is fine.
          </p>
        </div>

        {error && (
          <Card className="bg-red-900/30 border-red-500/40 p-3 text-sm text-red-200">{error}</Card>
        )}

        <Card className="bg-slate-800/60 border-slate-700">
          <div className="divide-y divide-slate-700">
            {modules.map((m) => (
              <div key={m.id} className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <div className="text-xs uppercase tracking-wide text-slate-500">
                    Module {m.chapterNumber}
                  </div>
                  <div className="text-white font-semibold truncate">{m.title}</div>
                </div>

                <div className="w-64">
                  <Select
                    value={m.recommendsForCriterion ?? '__none__'}
                    onValueChange={(v) => setRec(m.id, v)}
                    disabled={busyId === m.id}
                  >
                    <SelectTrigger className="bg-slate-900 border-slate-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">— No recommendation —</SelectItem>
                      <SelectItem value="LOCATION">Location (PHA Demand)</SelectItem>
                      <SelectItem value="CASH_FLOW">Cash Flow</SelectItem>
                      <SelectItem value="CONDITION">Property Condition</SelectItem>
                      <SelectItem value="WAITLIST">Voucher Waitlist</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
            {modules.length === 0 && (
              <div className="p-6 text-center text-slate-500 italic">No modules found.</div>
            )}
          </div>
        </Card>
      </main>
    </div>
  )
}
