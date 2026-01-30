'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { AlertTriangle, CheckCircle, Gift, FileText, Loader2, ArrowRight, Shield, XCircle, DollarSign, Clock, Ban } from 'lucide-react'

interface ExitIntentPopupProps {
  onSubscribed?: () => void
  mobileDelaySeconds?: number // Show on mobile after X seconds of engagement
}

export function ExitIntentPopup({ onSubscribed, mobileDelaySeconds = 45 }: ExitIntentPopupProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [hasTriggered, setHasTriggered] = useState(false)
  const [isEnabled, setIsEnabled] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const triggerRef = useRef(false)

  // Check if already shown or subscribed, and detect mobile
  useEffect(() => {
    const hasSeenExitPopup = localStorage.getItem('exitPopupDismissed')
    const hasSubscribed = localStorage.getItem('leadSubscribed')
    
    // Don't show if already dismissed exit popup or already subscribed
    if (hasSeenExitPopup || hasSubscribed) {
      setHasTriggered(true)
    }
    
    // Detect mobile/touch device
    const checkMobile = () => {
      return (
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 768
      )
    }
    setIsMobile(checkMobile())
    
    // Enable after a short delay to avoid triggering immediately on page load
    const timer = setTimeout(() => {
      setIsEnabled(true)
    }, 3000) // 3 second delay
    
    return () => clearTimeout(timer)
  }, [])

  // Trigger popup function
  const triggerPopup = useCallback(() => {
    if (triggerRef.current || hasTriggered || !isEnabled) return
    
    triggerRef.current = true
    setHasTriggered(true)
    setIsVisible(true)
    
    // Track exit intent trigger
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'exit_intent_triggered',
        page: window.location.pathname,
        timestamp: new Date().toISOString(),
        isMobile,
      }),
    }).catch(() => {})
  }, [hasTriggered, isEnabled, isMobile])

  // Desktop: Exit intent detection via mouse events
  useEffect(() => {
    if (!isEnabled || isMobile) return
    
    // Method 1: mouseout from document (when cursor leaves page toward top)
    const handleMouseOut = (e: MouseEvent) => {
      // Check if mouse actually left the document toward the top
      if (!e.relatedTarget && e.clientY <= 0) {
        triggerPopup()
      }
    }
    
    // Method 2: mouseleave on document element
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) {
        triggerPopup()
      }
    }
    
    document.addEventListener('mouseout', handleMouseOut)
    document.documentElement.addEventListener('mouseleave', handleMouseLeave)
    
    return () => {
      document.removeEventListener('mouseout', handleMouseOut)
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [isEnabled, isMobile, triggerPopup])

  // Mobile: Timer-based trigger after user has engaged with page
  useEffect(() => {
    if (!isEnabled || !isMobile || hasTriggered) return
    
    // On mobile, show after X seconds if user scrolled past 30%
    let hasScrolled = false
    const handleScroll = () => {
      const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      if (scrollPercent >= 30) {
        hasScrolled = true
      }
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    
    // Timer to show popup after delay if user engaged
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

  // Close popup
  const handleClose = () => {
    setIsVisible(false)
    localStorage.setItem('exitPopupDismissed', Date.now().toString())
    
    // Track close
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'exit_intent_closed',
        page: window.location.pathname,
        timestamp: new Date().toISOString(),
      }),
    }).catch(() => {})
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !fullName || isSubmitting) return

    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const urlParams = new URLSearchParams(window.location.search)
      
      const response = await fetch('/api/leads/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName,
          email,
          source: 'exit_intent_popup',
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
        onSubscribed?.()
        
        // Track conversion
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'exit_intent_converted',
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
        className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] animate-in fade-in duration-300"
      />

      {/* Popup */}
      <div className="fixed inset-0 flex items-center justify-center z-[100] p-4 pointer-events-none">
        <div 
          className="bg-gradient-to-br from-red-950 via-slate-900 to-slate-900 rounded-2xl shadow-2xl max-w-3xl w-full pointer-events-auto animate-in zoom-in-95 slide-in-from-top-4 duration-500 border border-red-500/30 overflow-hidden max-h-[90vh] overflow-y-auto"
        >
          {submitStatus === 'success' ? (
            // Success State
            <div className="p-4 md:p-8 text-center">
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-in zoom-in duration-500">
                <CheckCircle className="w-10 h-10 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                Great Decision! 🎉
              </h3>
              <p className="text-slate-300 mb-6">
                Check your email at <span className="text-yellow-400 font-semibold">{email}</span> for the confirmation link.
              </p>
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-left">
                <p className="text-green-400 font-semibold text-sm mb-2">👉 What happens next:</p>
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
            // Exit Intent Form State
            <>
              {/* Warning Header */}
              <div className="relative bg-gradient-to-r from-red-600/30 via-red-500/20 to-red-600/30 border-b border-red-500/30">
                <div className="px-4 md:px-8 pt-5 md:pt-6 pb-4">
                  {/* Warning badge */}
                  <div className="flex justify-center mb-4">
                    <div className="bg-red-500 text-white px-4 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg shadow-red-500/30 animate-pulse">
                      <AlertTriangle className="w-4 h-4" />
                      WAIT! DON'T LEAVE YET
                    </div>
                  </div>
                  
                  <h2 className="text-2xl md:text-3xl font-black text-white text-center mb-2">
                    Are You Sure About This? 🤔
                  </h2>
                  
                  <p className="text-slate-300 text-center text-lg">
                    You're about to leave without your <span className="text-yellow-400 font-semibold">FREE HQS Inspection Checklist</span>
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="px-4 md:px-8 pb-6 md:pb-8 pt-4 md:pt-6">
                {/* What they'll lose */}
                <div className="bg-red-950/50 rounded-xl p-5 mb-6 border border-red-500/30">
                  <h3 className="text-red-400 font-bold text-lg mb-4 flex items-center gap-2">
                    <XCircle className="w-5 h-5" />
                    Here's What You'll Miss Out On:
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <DollarSign className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white block">$200-$500 in failed inspection costs</strong>
                        <span className="text-slate-400 text-sm">Each re-inspection costs time and money</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white block">30-45 days of lost rent</strong>
                        <span className="text-slate-400 text-sm">Waiting for re-inspection delays move-in</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Ban className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white block">Lost tenants to other properties</strong>
                        <span className="text-slate-400 text-sm">Tenants won't wait for your failed inspection</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white block">Stress and frustration</strong>
                        <span className="text-slate-400 text-sm">Not knowing what inspectors look for</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* What they'll get */}
                <div className="bg-green-950/30 rounded-xl p-5 mb-6 border border-green-500/30">
                  <h3 className="text-green-400 font-bold text-lg mb-4 flex items-center gap-2">
                    <Gift className="w-5 h-5" />
                    Get This FREE Instead (Takes 30 Seconds):
                  </h3>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300">
                        <strong className="text-white">Complete HQS Checklist</strong> — Know exactly what inspectors check
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300">
                        <strong className="text-white">30-Day Prep Timeline</strong> — Never scramble last minute
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-300">
                        <strong className="text-white">Top 5 Fail Points</strong> — What inspectors ALWAYS catch
                      </span>
                    </div>
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      required
                      className="w-full px-4 py-4 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-lg"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Your email address"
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
                    className="w-full bg-gradient-to-r from-yellow-500 to-yellow-400 hover:from-yellow-400 hover:to-yellow-300 text-slate-900 font-bold text-xl py-5 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/30 hover:shadow-yellow-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <FileText className="w-6 h-6" />
                        YES! SEND ME THE FREE CHECKLIST
                        <ArrowRight className="w-6 h-6" />
                      </>
                    )}
                  </button>
                </form>

                {/* Trust badges */}
                <div className="mt-4 flex items-center justify-center gap-4 text-slate-400 text-xs">
                  <div className="flex items-center gap-1">
                    <Shield className="w-3 h-3" />
                    <span>100% Free</span>
                  </div>
                  <span>•</span>
                  <span>No spam, ever</span>
                  <span>•</span>
                  <span>Unsubscribe anytime</span>
                </div>

                {/* Skip link - only way to close */}
                <button
                  onClick={handleClose}
                  className="mt-6 w-full text-red-400/70 hover:text-red-300 text-sm transition-colors"
                >
                  No thanks, I'll risk failing my inspection
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
