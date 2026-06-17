'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  CheckCircle,
  PlayCircle,
  Calculator,
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import Link from 'next/link'

/**
 * /free — Lead-capture landing page for the FREE plan.
 *
 * Flow:
 *   1. Visitor submits email + (optional) name
 *   2. POST /api/leads/capture { targetPlan: 'FREE' } sends a confirmation email
 *   3. They click the link in their inbox → /api/leads/confirm provisions a User
 *      row with activePlan='FREE', emails login credentials, drops them on
 *      /auth/student-login?welcome=free → /dashboard/free
 *
 * Per business decision (no discounts): copy emphasizes value, not price drops.
 */
export default function FreePage() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error' | 'already'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const utmRef = useRef<{
    utmSource?: string
    utmMedium?: string
    utmCampaign?: string
    utmContent?: string
  }>({})

  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    utmRef.current = {
      utmSource: params.get('utm_source') || undefined,
      utmMedium: params.get('utm_medium') || undefined,
      utmCampaign: params.get('utm_campaign') || undefined,
      utmContent: params.get('utm_content') || undefined,
    }
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setSubmitting(true)
    setStatus('idle')
    setErrorMessage('')

    try {
      const res = await fetch('/api/leads/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          name: name.trim() || undefined,
          source: 'free_landing',
          leadMagnet: 'free_module_1',
          targetPlan: 'FREE',
          ...utmRef.current,
        }),
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        setStatus('error')
        setErrorMessage(data.error || 'Something went wrong. Please try again.')
        setSubmitting(false)
        return
      }

      if (data.alreadySubscribed) {
        setStatus('already')
      } else {
        setStatus('success')
      }
      setSubmitting(false)
    } catch (err) {
      setStatus('error')
      setErrorMessage('Network error. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-950 to-slate-900 text-slate-100">
      {/* Hero */}
      <div className="container mx-auto px-4 py-16 lg:py-24">
        <div className="max-w-5xl mx-auto text-center">
          <Badge className="mb-6 bg-yellow-500 text-slate-900 text-sm px-4 py-2">
            🎁 100% Free — No Credit Card Required
          </Badge>

          <h1 className="text-4xl md:text-6xl font-black mb-6 leading-tight">
            Start Section 8 Investing<br />
            <span className="text-yellow-400">For Free.</span> Today.
          </h1>

          <p className="text-xl text-slate-300 mb-10 max-w-3xl mx-auto">
            Get instant access to <strong className="text-white">Module 1: Section 8 Foundations</strong> — the same first module our paid students learn from. Plus our Deal Calculator preview, so you can run real numbers on real properties.
          </p>

          {/* Capture Form */}
          <div className="max-w-xl mx-auto">
            <Card className="bg-slate-800/80 border-slate-700 p-6 md:p-8 shadow-2xl">
              {status === 'success' && (
                <div className="text-center py-6">
                  <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                    <Mail className="w-8 h-8 text-green-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Check your inbox 📬</h3>
                  <p className="text-slate-300 mb-1">
                    We just sent a confirmation link to <strong className="text-yellow-400">{email}</strong>.
                  </p>
                  <p className="text-slate-400 text-sm">
                    Click it to activate your free account — your login credentials and Module 1 access will land in the next email.
                  </p>
                </div>
              )}

              {status === 'already' && (
                <div className="text-center py-6">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">You're already in!</h3>
                  <p className="text-slate-300">
                    This email is already confirmed. <Link href="/auth/student-login" className="text-yellow-400 underline">Log in here</Link>.
                  </p>
                </div>
              )}

              {(status === 'idle' || status === 'error') && (
                <form onSubmit={handleSubmit} className="space-y-4 text-left">
                  <h3 className="text-2xl font-bold text-white text-center mb-2">
                    Get Module 1 Free
                  </h3>
                  <p className="text-slate-400 text-sm text-center mb-6">
                    Enter your email to activate your free account. We'll never spam you.
                  </p>

                  <div>
                    <Label htmlFor="name" className="text-slate-200">
                      First Name <span className="text-slate-500">(optional)</span>
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex"
                      className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 mt-1"
                      autoComplete="given-name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="email" className="text-slate-200">
                      Email <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 mt-1"
                      autoComplete="email"
                    />
                  </div>

                  {status === 'error' && errorMessage && (
                    <div className="rounded-lg bg-red-900/40 border border-red-500/40 px-4 py-3 text-sm text-red-200">
                      {errorMessage}
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={submitting}
                    size="lg"
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-black text-lg py-6"
                  >
                    {submitting ? 'Sending…' : 'Get Free Access Now'}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>

                  <div className="flex items-center justify-center gap-2 text-xs text-slate-500 pt-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    No credit card. Cancel any time. We respect your inbox.
                  </div>
                </form>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* What you get */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-black text-center mb-12">
            Here's what's <span className="text-yellow-400">unlocked</span> on the free plan
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-slate-800/60 border-slate-700 p-6">
              <PlayCircle className="w-10 h-10 text-yellow-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Module 1: Foundations</h3>
              <p className="text-slate-400 text-sm">
                The same Module 1 our Standard, Pro & Elite students see. Section 8 program mechanics, voucher
                math, PHA basics — the foundation everything else builds on.
              </p>
            </Card>

            <Card className="bg-slate-800/60 border-slate-700 p-6">
              <Calculator className="w-10 h-10 text-yellow-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Deal Calculator (Preview)</h3>
              <p className="text-slate-400 text-sm">
                Run real Section 8 numbers on real properties. See cash flow, ROI, and grades. Saving and
                exporting is unlocked on Standard+.
              </p>
            </Card>

            <Card className="bg-slate-800/60 border-slate-700 p-6">
              <Sparkles className="w-10 h-10 text-yellow-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Your Own Dashboard</h3>
              <p className="text-slate-400 text-sm">
                A real student account. Track your progress, see what's next, and explore the full platform.
                Paid features are visible — locked, but visible — so you know exactly what you're missing.
              </p>
            </Card>
          </div>
        </div>
      </div>

      {/* Locked preview tease */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto bg-slate-800/40 border border-slate-700 rounded-2xl p-8 md:p-12">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
            What you'll see <em>locked</em> in your dashboard
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            {[
              'Modules 2–12 (full curriculum)',
              'Deal Engine: 50-state property search',
              'Save deals + sensitivity analysis + PDF export',
              'Portfolio submissions',
              '90-day implementation tracker',
              'Pro: 3 monthly deal reviews (48-hour SLA)',
              'Pro: Monthly market updates',
              'Pro: Private community',
              'Pro: Browser extension (Hemlane + Zillow + Redfin)',
              'Elite: Annual portfolio strategy session',
            ].map((label) => (
              <div key={label} className="flex items-center gap-3 bg-slate-900/40 rounded-lg px-4 py-3">
                <Lock className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span className="text-sm text-slate-300">{label}</span>
              </div>
            ))}
          </div>

          <p className="text-center text-slate-400 text-sm mt-8">
            We don't believe in fake discounts or fake urgency. The plans are priced on value. When you're
            ready, you'll know.
          </p>

          <div className="text-center mt-6">
            <Link
              href="/funnel/pricing"
              className="text-yellow-400 hover:text-yellow-300 underline underline-offset-4 text-sm font-semibold"
            >
              See all 4 plans →
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-800 py-12 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm mb-2">
            © 2026 The Section 8 Landlord Cashflow Academy™. All rights reserved.
          </p>
          <div className="flex justify-center gap-4 text-xs flex-wrap">
            <Link href="/privacy" className="text-slate-500 hover:text-yellow-400">
              Privacy
            </Link>
            <span className="text-slate-700">•</span>
            <Link href="/terms" className="text-slate-500 hover:text-yellow-400">
              Terms
            </Link>
            <span className="text-slate-700">•</span>
            <Link href="/auth/student-login" className="text-slate-500 hover:text-yellow-400">
              Already a student? Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
