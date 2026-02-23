'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Gift, CheckCircle, Loader2, X, Clock, FileText, Download } from 'lucide-react'

interface SalesExitIntentPopupProps {
  price?: number
  onEnrollClick?: () => void
  mobileDelaySeconds?: number
}

export function SalesExitIntentPopup({ 
  price, 
  onEnrollClick,
  mobileDelaySeconds = 60 
}: SalesExitIntentPopupProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [hasTriggered, setHasTriggered] = useState(false)
  const [isEnabled, setIsEnabled] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')
  const triggerRef = useRef(false)

  useEffect(() => {
    const hasSeenPopup = sessionStorage.getItem('salesExitPopupShown')
    if (hasSeenPopup) {
      setHasTriggered(true)
    }

    const checkMobile = () => {
      return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 768
      )
    }
    setIsMobile(checkMobile())

    // Enable after delay
    const timer = setTimeout(() => {
      setIsEnabled(true)
    }, 5000)

    return () => clearTimeout(timer)
  }, [])

  const triggerPopup = useCallback(() => {
    if (triggerRef.current || hasTriggered || !isEnabled) return

    triggerRef.current = true
    setHasTriggered(true)
    setIsVisible(true)
    sessionStorage.setItem('salesExitPopupShown', 'true')

    // Track event
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'sales_exit_intent_triggered',
        page: window.location.pathname,
        timestamp: new Date().toISOString(),
        isMobile,
      }),
    }).catch(() => {})
  }, [hasTriggered, isEnabled, isMobile])

  // Desktop exit intent
  useEffect(() => {
    if (!isEnabled || isMobile) return

    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0) {
        triggerPopup()
      }
    }

    document.addEventListener('mouseout', handleMouseOut)
    return () => document.removeEventListener('mouseout', handleMouseOut)
  }, [isEnabled, isMobile, triggerPopup])

  // Mobile timer-based trigger
  useEffect(() => {
    if (!isEnabled || !isMobile || hasTriggered) return

    let hasScrolled = false
    const handleScroll = () => {
      const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      if (scrollPercent >= 40) {
        hasScrolled = true
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    const timer = setTimeout(() => {
      if (hasScrolled && !triggerRef.current) {
        triggerPopup()
      }
    }, mobileDelaySeconds * 1000)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      clearTimeout(timer)
    }
  }, [isEnabled, isMobile, hasTriggered, mobileDelaySeconds, triggerPopup])

  const handleClose = () => {
    setIsVisible(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || isSubmitting) return

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/leads/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          source: 'exit_intent_popup',
          leadMagnet: 'inspection_checklist',
          page: window.location.pathname,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to submit')
      }

      setIsSuccess(true)
      
      // Track conversion
      fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'exit_intent_lead_captured',
          email,
          page: window.location.pathname,
          timestamp: new Date().toISOString(),
        }),
      }).catch(() => {})

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-yellow-500/30 animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-4 rounded-t-2xl">
          <div className="flex items-center gap-2 text-white">
            <Clock className="w-6 h-6 animate-pulse" />
            <span className="font-black text-lg">WAIT! Get This FREE Before You Go</span>
          </div>
        </div>

        <div className="p-6">
          {isSuccess ? (
            /* Success State */
            <div className="text-center py-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/20 rounded-full mb-4">
                <CheckCircle className="w-10 h-10 text-green-400" />
              </div>
              <h3 className="text-2xl font-black text-white mb-2">
                Check Your Email!
              </h3>
              <p className="text-slate-300 mb-6">
                Your free Section 8 Property Checklist is on its way. Check your inbox (and spam folder) in the next few minutes.
              </p>
              <button
                onClick={handleClose}
                className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-8 rounded-lg transition-colors"
              >
                Got It!
              </button>
            </div>
          ) : (
            <>
              {/* Gift offer */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-500/20 rounded-full mb-4">
                  <Gift className="w-8 h-8 text-yellow-400" />
                </div>
                <h3 className="text-2xl font-black text-white mb-2">
                  Free Section 8 Property Checklist
                </h3>
                <p className="text-slate-300">
                  Get our complete HUD inspection checklist used by investors with 50+ properties
                </p>
              </div>

              {/* What's included */}
              <div className="bg-slate-800/50 rounded-xl p-4 mb-6 border border-green-500/30">
                <h4 className="text-white font-bold mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-yellow-400" />
                  What You'll Get:
                </h4>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-slate-300 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Complete HUD Inspection Checklist (Pass First Time)</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-300 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Section 8 Deal Calculator Spreadsheet</span>
                  </li>
                  <li className="flex items-start gap-2 text-slate-300 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Top 10 Section 8 Markets Guide (2026)</span>
                  </li>
                </ul>
              </div>

              {/* Email Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  />
                  {error && (
                    <p className="text-red-400 text-sm mt-2">{error}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !email}
                  className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 font-black text-xl py-4 rounded-xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Download className="w-6 h-6" />
                      GET MY FREE CHECKLIST
                    </>
                  )}
                </button>
              </form>

              {/* Trust elements */}
              <div className="mt-4 text-center">
                <p className="text-slate-500 text-xs">
                  🔒 We respect your privacy. Unsubscribe anytime.
                </p>
              </div>

              {/* No thanks */}
              <button
                onClick={handleClose}
                className="w-full mt-4 text-slate-500 hover:text-slate-400 text-sm underline"
              >
                No thanks, I don't want the free checklist
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
