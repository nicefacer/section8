'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CheckCircle2, AlertTriangle, X, Loader2, Play, RotateCcw } from 'lucide-react'

/**
 * Decision form rendered on the associate detail page.
 * Drives the PATCH /api/admin/deal-reviews/[id] action endpoints.
 */
export function AdminDealReviewDecisionForm({
  reviewId,
  status,
  autoScore,
}: {
  reviewId: string
  status: 'CLAIMED' | 'IN_REVIEW' | string
  autoScore: number | null
}) {
  const router = useRouter()
  const [decision, setDecision] = useState<'PURSUE' | 'CAUTION' | 'REJECT'>('CAUTION')
  const [feedback, setFeedback] = useState('')
  const [humanScore, setHumanScore] = useState<string>(autoScore?.toString() || '')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function call(body: any) {
    setBusy(body.action)
    setError(null)
    try {
      const res = await fetch(`/api/admin/deal-reviews/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Action failed')
      router.refresh()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Card className="bg-emerald-500/5 border-emerald-500/30 p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-lg font-bold text-white">Submit Your Decision</h2>
        <div className="flex gap-2">
          {status === 'CLAIMED' && (
            <Button
              onClick={() => call({ action: 'start-review' })}
              disabled={busy != null}
              size="sm"
              variant="outline"
              className="border-slate-600"
            >
              {busy === 'start-review' ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <Play className="w-3 h-3 mr-1" />
              )}
              Start Review
            </Button>
          )}
          <Button
            onClick={() => call({ action: 'release' })}
            disabled={busy != null}
            size="sm"
            variant="outline"
            className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
          >
            {busy === 'release' ? (
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            ) : (
              <RotateCcw className="w-3 h-3 mr-1" />
            )}
            Release Claim
          </Button>
        </div>
      </div>

      {error && (
        <div className="text-sm text-red-300 bg-red-900/30 border border-red-500/30 rounded-lg p-3">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <Label>Decision</Label>
          <Select value={decision} onValueChange={(v) => setDecision(v as any)}>
            <SelectTrigger className="mt-1 bg-slate-900 border-slate-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PURSUE">✅ Pursue — strong deal</SelectItem>
              <SelectItem value="CAUTION">⚠️ Caution — viable with conditions</SelectItem>
              <SelectItem value="REJECT">❌ Reject — do not pursue</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Refined Score (0–100)</Label>
          <Input
            type="number"
            min={0}
            max={100}
            value={humanScore}
            onChange={(e) => setHumanScore(e.target.value)}
            className="mt-1 bg-slate-900 border-slate-700"
            placeholder={autoScore != null ? `${autoScore} (auto)` : ''}
          />
          <div className="text-xs text-slate-500 mt-1">
            Defaults to the auto-score if left blank.
          </div>
        </div>
      </div>

      <div>
        <Label>Feedback (min. 30 characters)</Label>
        <Textarea
          rows={6}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Specific reasoning. Reference the score breakdown. Cite course modules where relevant."
          className="mt-1 bg-slate-900 border-slate-700"
        />
        <div className="text-xs text-slate-500 mt-1">
          The student sees this verbatim. Be direct, kind, and specific.
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-2">
        <Button
          onClick={() => {
            if (feedback.trim().length < 30) {
              setError('Feedback must be at least 30 characters.')
              return
            }
            call({
              action: 'submit-decision',
              decision,
              feedback,
              humanScore: humanScore ? Number(humanScore) : undefined,
            })
          }}
          disabled={busy != null}
          className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
        >
          {busy === 'submit-decision' ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <CheckCircle2 className="w-4 h-4 mr-2" />
          )}
          Submit Decision
        </Button>

        <Button
          onClick={() => {
            if (feedback.trim().length < 30) {
              setError('Feedback must be at least 30 characters.')
              return
            }
            call({ action: 'request-revision', feedback })
          }}
          disabled={busy != null}
          variant="outline"
          className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
        >
          {busy === 'request-revision' ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <AlertTriangle className="w-4 h-4 mr-2" />
          )}
          Request Revision (14 days)
        </Button>
      </div>
    </Card>
  )
}
