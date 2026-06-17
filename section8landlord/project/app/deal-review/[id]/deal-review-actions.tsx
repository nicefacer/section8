'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ArrowRight, Loader2, X } from 'lucide-react'
import type { DealReviewStatus } from '@/lib/supabase/types'

/**
 * Actions a student can take on their own deal review.
 *   • DRAFT or NEEDS_REVISION → "Submit for review" + "Withdraw"
 *   • NEEDS_HUMAN / CLAIMED / IN_REVIEW → "Withdraw"
 */
export function DealReviewActions({
  reviewId,
  status,
}: {
  reviewId: string
  status: DealReviewStatus
}) {
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function action(act: 'submit' | 'withdraw') {
    setBusy(act)
    setError(null)
    try {
      const res = await fetch(`/api/deal-review/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: act }),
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

  const canSubmit = status === 'DRAFT' || status === 'NEEDS_REVISION'
  const canWithdraw =
    status !== 'DECIDED' &&
    status !== 'AUTO_APPROVED' &&
    status !== 'AUTO_REJECTED' &&
    status !== 'WITHDRAWN'

  if (!canSubmit && !canWithdraw) return null

  return (
    <Card className="bg-slate-800/60 border-slate-700 p-6">
      <h2 className="text-lg font-bold text-white mb-4">Actions</h2>

      {error && (
        <div className="mb-4 text-sm text-red-300 bg-red-900/30 border border-red-500/30 rounded-lg p-3">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {canSubmit && (
          <>
            <Button asChild variant="outline" className="border-slate-600">
              <Link href={`/deal-review/new?continue=${reviewId}`}>Edit details / media</Link>
            </Button>
            <Button
              onClick={() => action('submit')}
              disabled={busy != null}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
            >
              {busy === 'submit' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Submit for review
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </>
        )}

        {canWithdraw && (
          <Button
            onClick={() => action('withdraw')}
            disabled={busy != null}
            variant="outline"
            className="border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
          >
            {busy === 'withdraw' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <X className="w-4 h-4 mr-2" />}
            Withdraw submission
          </Button>
        )}
      </div>
    </Card>
  )
}
