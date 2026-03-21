'use client'

import { useState, useEffect } from 'react'
import { DollarSign, X } from 'lucide-react'

interface StickyMobileCTAProps {
  price: number
  onEnrollClick: () => void
  showAfterScrollPercent?: number
}

export function StickyMobileCTA({ 
  price, 
  onEnrollClick,
  showAfterScrollPercent = 25 
}: StickyMobileCTAProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      if (isDismissed) return
      
      const scrollPercent = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      )
      
      // Show after user scrolls past threshold but hide near bottom (where main CTA is)
      const shouldShow = scrollPercent >= showAfterScrollPercent && scrollPercent < 85
      setIsVisible(shouldShow)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [showAfterScrollPercent, isDismissed])

  // Only show on mobile/tablet
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  if (!isMobile || !isVisible || isDismissed) return null

  return (
    <div className="fixed bottom-16 left-0 right-0 z-40 px-4 pb-2 animate-in slide-in-from-bottom duration-300">
      <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl p-3 shadow-2xl border-2 border-yellow-300/50 relative">
        <button
          onClick={() => setIsDismissed(true)}
          className="absolute -top-2 -right-2 bg-slate-900 rounded-full p-1 text-white hover:bg-slate-800"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
        
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1">
            <div className="text-slate-900 text-xs font-bold">April Cohort ⭐ - Limited Spots</div>
            <div className="text-slate-800 text-[10px]">91% savings • $10,455 value</div>
          </div>
          
          <button
            onClick={onEnrollClick}
            className="bg-slate-900 hover:bg-slate-800 text-white font-black text-sm px-4 py-2.5 rounded-lg flex items-center gap-1 transition-all shadow-lg whitespace-nowrap"
          >
            <DollarSign className="w-4 h-4" />
            SECURE MY SPOT - ${price}
          </button>
        </div>
      </div>
    </div>
  )
}
