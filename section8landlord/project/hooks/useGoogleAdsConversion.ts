/**
 * Hook for tracking Google Ads conversions
 * Uses the existing Google Ads pixel configured in the layout
 */

// Generate a unique transaction ID
const generateTransactionId = (): string => {
  if (typeof window === 'undefined') return ''
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  const visitorId = typeof window !== 'undefined' && window.localStorage 
    ? (window.localStorage.getItem('visitorId') || Math.random().toString(36).substring(2))
    : Math.random().toString(36).substring(2)
  return `txn_${timestamp}_${visitorId}_${random}`
}

export const useGoogleAdsConversion = () => {
  /**
   * Report a conversion to Google Ads
   * Call this when a conversion event occurs (button click, page load, etc.)
   * 
   * @param conversionLabel - The conversion label from Google Ads
   * @param value - The conversion value in USD (e.g., 997 for a $997 purchase)
   * @param currency - The currency code (default: 'USD')
   * @param transactionId - Optional transaction ID to prevent duplicate conversions (auto-generated if not provided)
   * @param callback - Optional callback to execute after conversion is reported (e.g., for navigation)
   */
  const reportConversion = async (
    conversionLabel: string = '9guaCN-19ZEcEOLH-55D',
    value: number = 1.0,
    currency: string = 'USD',
    transactionId: string = '',
    callback?: () => void
  ) => {
    // Check if gtag is available
    if (typeof window === 'undefined' || typeof window.gtag === 'undefined') {
      console.warn('Google Tag Manager (gtag) is not available')
      if (callback) callback()
      return
    }

    try {
      const conversionId = 'AW-18050114530'
      // Generate transaction ID if not provided
      const finalTransactionId = transactionId || generateTransactionId()
      
      // Call gtag with the conversion event
      window.gtag('event', 'conversion', {
        'send_to': `${conversionId}/${conversionLabel}`,
        'value': value,
        'currency': currency,
        'transaction_id': finalTransactionId,
        'event_callback': callback
      })

      console.log('Google Ads conversion reported:', {
        conversionId,
        conversionLabel,
        value,
        currency,
        transactionId: finalTransactionId
      })
    } catch (error) {
      console.error('Error reporting Google Ads conversion:', error)
      if (callback) callback()
    }
  }

  /**
   * Report a conversion for a button click (lead generation)
   * This will report the conversion and then navigate to the URL
   * 
   * @param url - The URL to navigate to after conversion is reported
   * @param conversionLabel - The conversion label from Google Ads
   */
  const reportClickConversion = (
    url: string,
    conversionLabel: string = '9guaCN-19ZEcEOLH-55D'
  ) => {
    // Check if gtag is available
    if (typeof window === 'undefined' || typeof window.gtag === 'undefined') {
      console.warn('Google Tag Manager (gtag) is not available, navigating directly')
      window.location.href = url
      return
    }

    try {
      const conversionId = 'AW-18050114530'
      const transactionId = generateTransactionId()
      
      const callback = () => {
        window.location.href = url
      }

      // Call gtag with the conversion event
      window.gtag('event', 'conversion', {
        'send_to': `${conversionId}/${conversionLabel}`,
        'value': 1.0,
        'currency': 'USD',
        'transaction_id': transactionId,
        'event_callback': callback
      })

      console.log('Google Ads click conversion reported:', {
        conversionId,
        conversionLabel,
        transactionId,
        url
      })

      // Fallback: navigate after 1 second if callback wasn't called
      setTimeout(() => {
        window.location.href = url
      }, 1000)
    } catch (error) {
      console.error('Error reporting Google Ads click conversion:', error)
      window.location.href = url
    }
  }

  /**
   * Report a purchase conversion on the thank you page
   */
  const reportPurchaseConversion = (
    purchaseAmount: number = 997,
    transactionId: string = ''
  ) => {
    const finalTransactionId = transactionId || generateTransactionId()
    reportConversion(
      '9guaCN-19ZEcEOLH-55D',
      purchaseAmount,
      'USD',
      finalTransactionId
    )
  }

  /**
   * Report a lead generation conversion (button click)
   */
  const reportLeadConversion = () => {
    const transactionId = generateTransactionId()
    reportConversion(
      '9guaCN-19ZEcEOLH-55D',
      1.0,
      'USD',
      transactionId
    )
  }

  return {
    reportConversion,
    reportClickConversion,
    reportPurchaseConversion,
    reportLeadConversion
  }
}
