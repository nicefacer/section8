'use client'

import { useEffect, useRef, useCallback } from 'react'

// Simple UUID generator
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

interface PageTrackerProps {
  pageType?: 'landing' | 'sales' | 'thankyou' | 'other'
}

// Get or create persistent visitor ID
function getVisitorId(): string {
  if (typeof window === 'undefined') return ''
  
  let visitorId = localStorage.getItem('visitorId')
  if (!visitorId) {
    visitorId = generateUUID()
    localStorage.setItem('visitorId', visitorId)
  }
  return visitorId
}

// Get or create session ID (cleared on browser close)
function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  
  let sessionId = sessionStorage.getItem('sessionId')
  if (!sessionId) {
    sessionId = generateUUID()
    sessionStorage.setItem('sessionId', sessionId)
  }
  return sessionId
}

export function PageTracker({ pageType = 'other' }: PageTrackerProps) {
  const visitIdRef = useRef<string | null>(null)
  const startTimeRef = useRef<number>(Date.now())
  const lastScrollRef = useRef<number>(0)
  const heartbeatRef = useRef<NodeJS.Timeout | null>(null)
  const scrollMilestonesRef = useRef<Set<number>>(new Set())

  // Track function
  const track = useCallback(async (event: string, data: Record<string, any> = {}) => {
    try {
      const visitorId = getVisitorId()
      const sessionId = getSessionId()
      
      const urlParams = new URLSearchParams(window.location.search)
      
      await fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event,
          visitorId,
          sessionId,
          visitId: visitIdRef.current,
          page: window.location.pathname,
          pageType,
          referrer: document.referrer || null,
          utmSource: urlParams.get('utm_source'),
          utmMedium: urlParams.get('utm_medium'),
          utmCampaign: urlParams.get('utm_campaign'),
          utmContent: urlParams.get('utm_content'),
          utmTerm: urlParams.get('utm_term'),
          deviceType: getDeviceType(),
          screenWidth: window.innerWidth,
          screenHeight: window.innerHeight,
          timestamp: new Date().toISOString(),
          ...data,
        }),
      })
    } catch (error) {
      console.error('Tracking error:', error)
    }
  }, [pageType])

  // Initialize visit on mount
  useEffect(() => {
    const initVisit = async () => {
      try {
        startTimeRef.current = Date.now()
        
        await track('page_view', {})
        
        // Try to get visitId from response
        const visitorId = getVisitorId()
        const sessionId = getSessionId()
        const urlParams = new URLSearchParams(window.location.search)
        
        const res = await fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'visit_start',
            visitorId,
            sessionId,
            page: window.location.pathname,
            pageType,
            referrer: document.referrer || null,
            utmSource: urlParams.get('utm_source'),
            utmMedium: urlParams.get('utm_medium'),
            utmCampaign: urlParams.get('utm_campaign'),
            utmContent: urlParams.get('utm_content'),
            utmTerm: urlParams.get('utm_term'),
            deviceType: getDeviceType(),
            screenWidth: window.innerWidth,
            screenHeight: window.innerHeight,
            timestamp: new Date().toISOString(),
          }),
        })
        
        if (res.ok) {
          const data = await res.json()
          if (data.visitId) {
            visitIdRef.current = data.visitId
          }
        }
      } catch (error) {
        // Silently fail - analytics errors should not break the page
        if (process.env.NODE_ENV === 'development') {
          console.warn('Analytics tracking failed (this is normal during development):', error)
        }
      }
    }

    initVisit()

    // Cleanup on unmount
    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current)
      }
    }
  }, [track, pageType])

  // Scroll tracking
  useEffect(() => {
    const handleScroll = () => {
      const scrollPercent = Math.round(
        (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
      )
      
      // Throttle to significant changes
      if (Math.abs(scrollPercent - lastScrollRef.current) >= 5) {
        lastScrollRef.current = scrollPercent
        
        // Track scroll
        track('scroll', { scrollPercent })
        
        // Track milestones
        const milestones = [25, 50, 75, 100]
        milestones.forEach(milestone => {
          if (scrollPercent >= milestone && !scrollMilestonesRef.current.has(milestone)) {
            scrollMilestonesRef.current.add(milestone)
            track('scroll_milestone', { scrollPercent: milestone })
          }
        })
      }
    }

    // Throttled scroll handler
    let ticking = false
    const throttledScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll()
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', throttledScroll, { passive: true })
    return () => window.removeEventListener('scroll', throttledScroll)
  }, [track])

  // Heartbeat for time on page
  useEffect(() => {
    heartbeatRef.current = setInterval(() => {
      const timeOnPage = Math.round((Date.now() - startTimeRef.current) / 1000)
      track('heartbeat', { 
        data: { timeOnPageSeconds: timeOnPage },
        scrollPercent: lastScrollRef.current,
      })
    }, 30000) // Every 30 seconds

    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current)
      }
    }
  }, [track])

  // Track page unload
  useEffect(() => {
    const handleUnload = () => {
      const timeOnPage = Math.round((Date.now() - startTimeRef.current) / 1000)
      
      // Use sendBeacon for reliable tracking on page close
      const visitorId = getVisitorId()
      const sessionId = getSessionId()
      
      const data = JSON.stringify({
        event: 'visit_end',
        visitorId,
        sessionId,
        visitId: visitIdRef.current,
        page: window.location.pathname,
        pageType,
        scrollPercent: lastScrollRef.current,
        timestamp: new Date().toISOString(),
        data: { timeOnPageSeconds: timeOnPage },
      })
      
      navigator.sendBeacon('/api/analytics/track', data)
    }

    window.addEventListener('beforeunload', handleUnload)
    window.addEventListener('pagehide', handleUnload)
    
    return () => {
      window.removeEventListener('beforeunload', handleUnload)
      window.removeEventListener('pagehide', handleUnload)
    }
  }, [pageType])

  // Track visibility changes (tab switching)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        const timeOnPage = Math.round((Date.now() - startTimeRef.current) / 1000)
        track('tab_hidden', { data: { timeOnPageSeconds: timeOnPage } })
      } else {
        track('tab_visible', {})
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [track])

  return null // This component doesn't render anything
}

// Helper: Get device type
function getDeviceType(): string {
  if (typeof window === 'undefined') return 'unknown'
  
  const ua = navigator.userAgent
  if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet'
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'mobile'
  return 'desktop'
}

// Export tracking function for use in other components
export function trackEvent(event: string, data: Record<string, any> = {}) {
  if (typeof window === 'undefined') return
  
  const visitorId = getVisitorId()
  const sessionId = getSessionId()
  const visitId = sessionStorage.getItem('currentVisitId') || undefined
  
  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event,
      visitorId,
      sessionId,
      visitId,
      page: window.location.pathname,
      timestamp: new Date().toISOString(),
      ...data,
    }),
  }).catch(() => {})
}
