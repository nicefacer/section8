'use client'

import { useState, useEffect, useCallback } from 'react'
import { X, CheckCircle, Gift, FileText, Loader2, ArrowRight, Shield } from 'lucide-react'

interface LeadCapturePopupProps {
  scrollThreshold?: number // Percentage of page scrolled before showing
  delayMs?: number // Additional delay after scroll threshold
}

export function LeadCapturePopup({ 
  scrollThreshold = 5, 
  delayMs = 500 
}: LeadCapturePopupProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [hasTriggered, setHasTriggered] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  // Check if already shown this session or has localStorage flag
  useEffect(() => {
    const hasSeenPopup = localStorage.getItem('leadPopupDismissed')
    const hasSubscribed = localStorage.getItem('leadSubscribed')
    
    if (hasSeenPopup || hasSubscribed) {
      setHasTriggered(true)
    }
  }, [])

  // Scroll trigger logic
  const handleScroll = useCallback(() => {
    if (hasTriggered) return

    const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100

    if (scrollPercent >= scrollThreshold) {
      setHasTriggered(true)
      setTimeout(() => {
        setIsVisible(true)
        // Track popup shown
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'scroll_popup_shown',
            page: window.location.pathname,
            timestamp: new Date().toISOString(),
          }),
        }).catch(() => {})
      }, delayMs)
    }
  }, [hasTriggered, scrollThreshold, delayMs])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  // Close popup
  const handleClose = () => {
    setIsVisible(false)
    localStorage.setItem('leadPopupDismissed', Date.now().toString())
    
    // Track popup closed
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'scroll_popup_closed',
        page: window.location.pathname,
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {})
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      // Get UTM params from URL
      const urlParams = new URLSearchParams(window.location.search)
      
      const response = await fetch('/api/leads/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          email,
          source: 'landing_popup',
          leadMagnet: 'inspection_checklist',
          utmSource: urlParams.get('utm_source'),
          utmMedium: urlParams.get('utm_medium'),
          utmCampaign: urlParams.get('utm_campaign'),
          utmContent: urlParams.get('utm_content'),
        }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setSubmitStatus('success')
        localStorage.setItem('leadSubscribed', 'true')
        
        // Track conversion
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'scroll_popup_converted',
            page: window.location.pathname,
            timestamp: new Date().toISOString(),
          }),
        }).catch(() => {})
      } else {
        setSubmitStatus('error')
        setErrorMessage(data.error || 'Something went wrong. Please try again.')
      }
    } catch (error) {
      setSubmitStatus('error')
      setErrorMessage('Network error. Please check your connection.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isVisible) return null

  return (
    <>
      {/* Backdrop - No click to close */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 animate-in fade-in duration-300"
      />

      {/* Popup - Larger size (max-w-3xl instead of max-w-lg) */}
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none">
        <div 
          className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl shadow-2xl max-w-3xl w-full pointer-events-auto animate-in zoom-in-95 slide-in-from-bottom-4 duration-500 border border-slate-700/50 overflow-hidden max-h-[90vh] overflow-y-auto"
        >
          {/* No X button - only "No thanks" link can close */}

          {submitStatus === 'success' ? (
            // Success State
            <div className="p-4 md:p-8 text-center">
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-in zoom-in duration-500">
                <CheckCircle className="w-10 h-10 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                Check Your Email! 📬
              </h3>
              <p className="text-slate-300 mb-6">
                We've sent a confirmation link to <span className="text-yellow-400 font-semibold">{email}</span>
              </p>
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-left">
                <p className="text-yellow-400 font-semibold text-sm mb-2">👉 Next Steps:</p>
                <ol className="text-slate-300 text-sm space-y-1">
                  <li>1. Check your inbox (and spam folder)</li>
                  <li>2. Click the confirmation link</li>
                  <li>3. Get instant access to your free checklist!</li>
                </ol>
              </div>
              <button
                onClick={handleClose}
                className="mt-6 text-slate-400 hover:text-white text-sm transition-colors"
              >
                Close this window
              </button>
            </div>
          ) : (
            // Form State
            <>
              {/* Header with gradient accent */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 via-yellow-400/10 to-yellow-500/20" />
                <div className="relative px-4 md:px-8 pt-6 md:pt-8 pb-4">
                  {/* Gift badge */}
                  <div className="flex justify-center mb-4">
                    <div className="bg-yellow-500 text-slate-900 px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg shadow-yellow-500/30">
                      <Gift className="w-4 h-4" />
                      FREE DOWNLOAD
                    </div>
                  </div>
                  
                  <h2 className="text-2xl md:text-3xl font-black text-white text-center mb-2">
                    Wait! Don't Miss This 👇
                  </h2>
                  
                  <p className="text-slate-300 text-center text-lg">
                    Get our <span className="text-yellow-400 font-semibold">FREE HQS Inspection Checklist</span> and never fail a Section 8 inspection again
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="px-4 md:px-8 pb-6 md:pb-8">
                {/* Value props */}
                <div className="bg-slate-800/50 rounded-xl p-4 mb-6 border border-slate-700/50">
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300 text-sm">
                        <strong className="text-white">Pass inspections first try</strong> — avoid costly re-inspections
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300 text-sm">
                        <strong className="text-white">30-day prep timeline</strong> — know exactly what to fix and when
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300 text-sm">
                        <strong className="text-white">Room-by-room guide</strong> — nothing gets missed
                      </span>
                    </div>
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className="w-full px-4 py-4 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-lg"
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email address"
                      required
                      className="w-full px-4 py-4 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-lg"
                    />
                  </div>

                  {errorMessage && (
                    <p className="text-red-400 text-sm text-center">{errorMessage}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting || !email || !fullName}
                    className="w-full bg-gradient-to-r from-yellow-500 to-yellow-400 hover:from-yellow-400 hover:to-yellow-300 text-slate-900 font-bold text-lg py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/30 hover:shadow-yellow-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <FileText className="w-5 h-5" />
                        GET MY FREE CHECKLIST
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </form>

                {/* Trust badges */}
                <div className="mt-4 flex items-center justify-center gap-4 text-slate-400 text-xs">
                  <div className="flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    <span>No spam, ever</span>
                  </div>
                  <span>•</span>
                  <span>Unsubscribe anytime</span>
                  <span>•</span>
                  <span>800+ students</span>
                </div>

                {/* Skip link */}
                <button
                  onClick={handleClose}
                  className="mt-4 w-full text-slate-500 hover:text-slate-300 text-sm transition-colors"
                >
                  No thanks, I'll figure it out myself
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
