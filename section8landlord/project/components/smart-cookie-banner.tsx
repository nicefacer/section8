'use client'

import { useState, useEffect, useCallback } from 'react'
import { Cookie, X, Shield, Eye, Target, Settings } from 'lucide-react'
import Link from 'next/link'

interface CookiePreferences {
  essential: boolean
  analytics: boolean
  marketing: boolean
  functional: boolean
}

interface SmartCookieBannerProps {
  className?: string
}

export function SmartCookieBanner({ className = '' }: SmartCookieBannerProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isCookieSupported, setIsCookieSupported] = useState(true)
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    analytics: false,
    marketing: false,
    functional: false
  })
  const [showDetails, setShowDetails] = useState(false)

  // Check if cookies are supported on this device
  const checkCookieSupport = useCallback(() => {
    try {
      // Try to set a test cookie
      document.cookie = 'testcookie=1; max-age=60'
      const cookiesEnabled = document.cookie.indexOf('testcookie') !== -1
      
      // Clean up test cookie
      document.cookie = 'testcookie=1; max-age=-1'
      
      return cookiesEnabled
    } catch (error) {
      console.warn('Cookie support check failed:', error)
      return false
    }
  }, [])

  // Check if user has already made a choice
  const hasUserChoice = useCallback(() => {
    if (typeof window === 'undefined') return true
    
    try {
      return localStorage.getItem('cookieConsent') !== null
    } catch (error) {
      // If localStorage is not available, check cookies
      return document.cookie.indexOf('cookieConsent=') !== -1
    }
  }, [])

  // Save user preferences
  const savePreferences = useCallback((prefs: CookiePreferences) => {
    try {
      localStorage.setItem('cookieConsent', JSON.stringify(prefs))
      localStorage.setItem('cookieConsentDate', new Date().toISOString())
    } catch (error) {
      // Fallback to cookies if localStorage fails
      document.cookie = `cookieConsent=${JSON.stringify(prefs)}; max-age=31536000; path=/`
      document.cookie = `cookieConsentDate=${new Date().toISOString()}; max-age=31536000; path=/`
    }
  }, [])

  // Check if this should be shown (first visit to landing/sales/home pages)
  const shouldShowBanner = useCallback(() => {
    if (typeof window === 'undefined') return false
    
    // Check if user already made a choice
    if (hasUserChoice()) return false
    
    // Check if this is one of the target pages
    const path = window.location.pathname
    const targetPages = ['/funnel/landing', '/funnel/sales', '/']
    
    return targetPages.includes(path)
  }, [hasUserChoice])

  // Initialize on mount
  useEffect(() => {
    const cookieSupported = checkCookieSupport()
    setIsCookieSupported(cookieSupported)
    
    if (shouldShowBanner()) {
      setIsVisible(true)
    }
  }, [checkCookieSupport, shouldShowBanner])

  // Handle accept all
  const handleAcceptAll = () => {
    const allPrefs = {
      essential: true,
      analytics: true,
      marketing: true,
      functional: true
    }
    setPreferences(allPrefs)
    savePreferences(allPrefs)
    setIsVisible(false)
    
    // Trigger analytics if accepted
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('consent', 'update', {
        'analytics_storage': 'granted',
        'ad_storage': 'granted',
        'functionality_storage': 'granted'
      })
    }
  }

  // Handle deny all (except essential)
  const handleDenyAll = () => {
    const denyPrefs = {
      essential: true,
      analytics: false,
      marketing: false,
      functional: false
    }
    setPreferences(denyPrefs)
    savePreferences(denyPrefs)
    setIsVisible(false)
    
    // Update analytics consent
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('consent', 'update', {
        'analytics_storage': 'denied',
        'ad_storage': 'denied',
        'functionality_storage': 'denied'
      })
    }
  }

  // Handle custom preferences
  const handleCustomSave = () => {
    savePreferences(preferences)
    setIsVisible(false)
    
    // Update analytics based on preferences
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('consent', 'update', {
        'analytics_storage': preferences.analytics ? 'granted' : 'denied',
        'ad_storage': preferences.marketing ? 'granted' : 'denied',
        'functionality_storage': preferences.functional ? 'granted' : 'denied'
      })
    }
  }

  // Toggle preference
  const togglePreference = (key: keyof CookiePreferences) => {
    if (key === 'essential') return // Essential cookies cannot be disabled
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }))
  }

  if (!isVisible) return null

  // Button labels swap based on cookie support
  const acceptButtonLabel = isCookieSupported ? 'Accept All' : 'Deny All'
  const denyButtonLabel = isCookieSupported ? 'Deny All' : 'Accept All'
  const acceptButtonAction = isCookieSupported ? handleAcceptAll : handleDenyAll
  const denyButtonAction = isCookieSupported ? handleDenyAll : handleAcceptAll

  return (
    <div className={`fixed bottom-4 left-4 z-50 max-w-sm ${className}`}>
      <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-2xl p-4 text-white">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <Cookie className="w-5 h-5 text-yellow-400" />
            <h3 className="font-semibold text-sm">Cookie Preferences</h3>
          </div>
          <button
            onClick={() => setIsVisible(false)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main message */}
        <p className="text-xs text-slate-300 mb-3 leading-relaxed">
          We use cookies to enhance your experience, analyze traffic, and personalize content. 
          {!isCookieSupported && (
            <span className="text-yellow-400 block mt-1">
              ⚠️ Cookies appear to be disabled on your device.
            </span>
          )}
        </p>

        {/* Cookie support indicator */}
        <div className={`text-xs px-2 py-1 rounded mb-3 inline-block ${
          isCookieSupported 
            ? 'bg-green-900/50 text-green-400 border border-green-700/50' 
            : 'bg-yellow-900/50 text-yellow-400 border border-yellow-700/50'
        }`}>
          {isCookieSupported ? '✓ Cookies Supported' : '⚠ Cookies Limited'}
        </div>

        {/* Quick actions */}
        {!showDetails && (
          <div className="flex gap-2 mb-3">
            <button
              onClick={acceptButtonAction}
              className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-semibold text-xs px-3 py-2 rounded transition-colors"
            >
              {acceptButtonLabel}
            </button>
            <button
              onClick={denyButtonAction}
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs px-3 py-2 rounded transition-colors"
            >
              {denyButtonLabel}
            </button>
          </div>
        )}

        {/* Details section */}
        <div className={`space-y-2 ${showDetails ? 'block' : 'hidden'}`}>
          <div className="space-y-2 text-xs">
            {/* Essential */}
            <div className="flex items-center justify-between p-2 bg-slate-800 rounded">
              <div className="flex items-center gap-2">
                <Shield className="w-3 h-3 text-green-400" />
                <span>Essential</span>
              </div>
              <input
                type="checkbox"
                checked={preferences.essential}
                disabled
                className="w-3 h-3 text-green-500 bg-slate-700 border-slate-600 rounded"
              />
            </div>

            {/* Analytics */}
            <div className="flex items-center justify-between p-2 bg-slate-800 rounded">
              <div className="flex items-center gap-2">
                <Eye className="w-3 h-3 text-blue-400" />
                <span>Analytics</span>
              </div>
              <input
                type="checkbox"
                checked={preferences.analytics}
                onChange={() => togglePreference('analytics')}
                className="w-3 h-3 text-blue-500 bg-slate-700 border-slate-600 rounded"
              />
            </div>

            {/* Marketing */}
            <div className="flex items-center justify-between p-2 bg-slate-800 rounded">
              <div className="flex items-center gap-2">
                <Target className="w-3 h-3 text-purple-400" />
                <span>Marketing</span>
              </div>
              <input
                type="checkbox"
                checked={preferences.marketing}
                onChange={() => togglePreference('marketing')}
                className="w-3 h-3 text-purple-500 bg-slate-700 border-slate-600 rounded"
              />
            </div>

            {/* Functional */}
            <div className="flex items-center justify-between p-2 bg-slate-800 rounded">
              <div className="flex items-center gap-2">
                <Settings className="w-3 h-3 text-yellow-400" />
                <span>Functional</span>
              </div>
              <input
                type="checkbox"
                checked={preferences.functional}
                onChange={() => togglePreference('functional')}
                className="w-3 h-3 text-yellow-500 bg-slate-700 border-slate-600 rounded"
              />
            </div>
          </div>

          <button
            onClick={handleCustomSave}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3 py-2 rounded transition-colors"
          >
            Save Preferences
          </button>
        </div>

        {/* Toggle details */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors mt-2"
        >
          {showDetails ? 'Hide details' : 'Customize preferences'}
        </button>

        {/* Cookie policy link */}
        <div className="mt-3 pt-3 border-t border-slate-700">
          <Link 
            href="/cookie-policy" 
            className="text-xs text-slate-400 hover:text-yellow-400 transition-colors"
            target="_blank"
          >
            Read our Cookie Policy →
          </Link>
        </div>
      </div>
    </div>
  )
}

// Type declaration for gtag
declare global {
  interface Window {
    gtag?: (command: string, action: string, options?: any) => void
  }
}
