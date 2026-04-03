'use client'

import { useEffect } from 'react'
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion'

interface PageTrackerProps {
  pageType: string
  pageName?: string
}

/**
 * PageTracker component for Google Ads conversion tracking
 * Use this in any public page to automatically track page views
 * 
 * Example:
 * <PageTracker pageType="blog" pageName="Blog - Expert Guides" />
 */
export function PageViewTracker({ pageType, pageName }: PageTrackerProps) {
  const { reportConversion } = useGoogleAdsConversion()

  useEffect(() => {
    // Report page view to Google Ads
    const transactionId = `pageview_${pageType}_${Date.now()}`
    
    reportConversion(
      '9guaCN-19ZEcEOLH-55D',
      1.0,
      'USD',
      transactionId
    )

    // Log for debugging
    console.log(`PageViewTracker: ${pageType}${pageName ? ` (${pageName})` : ''}`)
  }, [pageType, pageName, reportConversion])

  // This component doesn't render anything
  return null
}
