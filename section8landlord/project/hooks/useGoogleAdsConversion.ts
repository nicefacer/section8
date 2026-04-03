/**
 * Hook for tracking Google Ads conversions
 * Uses the existing Google Ads pixel configured in the layout
 */

export const useGoogleAdsConversion = () => {
  /**
   * Report a conversion to Google Ads
   * Call this when a conversion event occurs (button click, page load, etc.)
   * 
   * @param conversionLabel - The conversion label from Google Ads
   * @param value - The conversion value in USD (e.g., 997 for a $997 purchase)
   * @param currency - The currency code (default: 'USD')
   * @param transactionId - Optional transaction ID to prevent duplicate conversions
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
      
      // Call gtag with the conversion event
      window.gtag('event', 'conversion', {
        'send_to': `${conversionId}/${conversionLabel}`,
        'value': value,
        'currency': currency,
        'transaction_id': transactionId,
        'event_callback': callback
      })

      console.log('Google Ads conversion reported:', {
        conversionId,
        conversionLabel,
        value,
        currency,
        transactionId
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
      
      const callback = () => {
        window.location.href = url
      }

      // Call gtag with the conversion event
      window.gtag('event', 'conversion', {
        'send_to': `${conversionId}/${conversionLabel}`,
        'value': 1.0,
        'currency': 'USD',
        'transaction_id': '',
        'event_callback': callback
      })

      console.log('Google Ads click conversion reported:', {
        conversionId,
        conversionLabel,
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
    reportConversion(
      '9guaCN-19ZEcEOLH-55D',
      purchaseAmount,
      'USD',
      transactionId
    )
  }

  /**
   * Report a lead generation conversion (button click)
   */
  const reportLeadConversion = () => {
    reportConversion(
      '9guaCN-19ZEcEOLH-55D',
      1.0,
      'USD',
      ''
    )
  }

  return {
    reportConversion,
    reportClickConversion,
    reportPurchaseConversion,
    reportLeadConversion
  }
}
