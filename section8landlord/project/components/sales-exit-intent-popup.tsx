'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Gift, CheckCircle, Loader2, X, Clock, DollarSign } from 'lucide-react'

interface SalesExitIntentPopupProps {
  price: number
  onEnrollClick: () => void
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

  const handleEnroll = () => {
    setIsVisible(false)
    onEnrollClick()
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
            <span className="font-black text-lg">WAIT! Don't Leave Empty-Handed</span>
          </div>
        </div>

        <div className="p-6">
          {/* Gift offer */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-500/20 rounded-full mb-4">
              <Gift className="w-8 h-8 text-yellow-400" />
            </div>
            <h3 className="text-2xl font-black text-white mb-2">
              Free Bonus Just For You
            </h3>
            <p className="text-slate-300">
              Since you're still here, we want to make this a no-brainer...
            </p>
          </div>

          {/* Bonus */}
          <div className="bg-slate-800/50 rounded-xl p-4 mb-6 border border-green-500/30">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-white font-bold text-lg">
                  FREE: 1-on-1 Strategy Call ($297 Value)
                </h4>
                <p className="text-slate-400 text-sm mt-1">
                  Enroll now and get a private 30-minute strategy session to map out YOUR first Section 8 deal
                </p>
              </div>
            </div>
          </div>

          {/* Value reminder */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6 text-center">
            <div className="text-yellow-400 font-black text-2xl mb-1">
              $10,455 Value
            </div>
            <div className="text-slate-300">
              You Save <span className="text-green-400 font-bold">91%</span> Today
            </div>
          </div>

          {/* CTA */}
          <button
            onClick={handleEnroll}
            className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-slate-900 font-black text-xl py-4 rounded-xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
          >
            <DollarSign className="w-6 h-6" />
            SECURE MY SPOT - ${price}
          </button>

          {/* Trust elements */}
          <div className="mt-4 text-center">
            <p className="text-slate-500 text-xs">
              🔒 256-bit SSL Secure • 90-Day Guarantee
            </p>
          </div>

          {/* No thanks */}
          <button
            onClick={handleClose}
            className="w-full mt-4 text-slate-500 hover:text-slate-400 text-sm underline"
          >
            No thanks, I'll pass on the free bonus
          </button>
        </div>
      </div>
    </div>
  )
}
