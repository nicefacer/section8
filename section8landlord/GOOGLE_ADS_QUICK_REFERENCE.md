# Google Ads Conversion Tracking - Quick Reference

## What Was Implemented

✅ **Lead Conversions**: Tracked when users click CTAs on landing and sales pages  
✅ **Purchase Conversions**: Tracked when users reach the thank you page after buying  
✅ **Automatic Reporting**: No manual implementation needed on each page

---

## The Events Being Tracked

### 1. Landing Page CTA Clicks
**Buttons:**
- "I'M READY - SHOW ME THE SYSTEM →"
- "ACCESS THE COMPLETE TRAINING NOW →"

**Google Ads Reports:** Lead conversion (value: 1.0)

### 2. Sales Page Enrollment Clicks  
**Buttons:**
- "JOIN APRIL COHORT - $997" (all instances)
- Various CTA buttons throughout the page

**Google Ads Reports:** Lead conversion (value: 1.0)

### 3. Thank You Page Load
**URL:** `section8landlordcourse.online/funnel/thankyou`

**Google Ads Reports:** Purchase conversion (value: 997)

---

## File Locations

```
section8landlord/project/
├── hooks/
│   └── useGoogleAdsConversion.ts          [NEW] - Conversion tracking hook
├── app/funnel/
│   ├── landing/page.tsx                   [UPDATED] - Added CTA tracking
│   ├── sales/page.tsx                     [UPDATED] - Added enrollment tracking
│   └── thankyou/page.tsx                  [UPDATED] - Added purchase tracking
└── (layout.tsx already has Google Tag Manager configured)
```

---

## Conversion IDs

**Google Ads Account**: AW-18050114530  
**Conversion Label**: 9guaCN-19ZEcEOLH-55D  
**Currency**: USD  
**Standard Value**: $997

---

## How to Verify It's Working

### In Your Website
1. Open browser DevTools (F12)
2. Click a CTA button
3. Check Console - should see: `Google Ads conversion reported: {...}`

### In Google Ads
1. Go to **Tools → Conversions**
2. Select the conversion action
3. Check conversion count in the last 24 hours
4. Look for the conversion label in recent conversions

### In Google Analytics
1. Go to **Events**
2. Look for events containing "AW-18050114530"
3. Should show up within 1-2 hours

---

## Configuration Checklist

- [ ] Google Ads account has conversion label `9guaCN-19ZEcEOLH-55D` created
- [ ] Conversion label is active and tracking
- [ ] Domain is verified in Google Ads
- [ ] Google Tag Manager snippet is in your layout (✅ already done)
- [ ] Allow 24-48 hours for data to appear

---

## Customization

### Change Purchase Amount
Edit `hooks/useGoogleAdsConversion.ts`:
```typescript
const reportPurchaseConversion = (
  purchaseAmount: number = 997  // Change this number
)
```

### Change Conversion Label
If you have multiple labels, pass as parameter:
```typescript
reportLeadConversion('YOUR_NEW_LABEL')
```

### Add Dynamic Transaction ID
To prevent duplicate conversions from same user:
```typescript
const transactionId = `order_${Date.now()}_${Math.random()}`
reportPurchaseConversion(997, transactionId)
```

---

## Deployment Steps

1. ✅ All changes are in place
2. Deploy to production
3. Test by clicking through the funnel
4. Monitor Google Ads conversion tracking for the next few days
5. Create conversion-based campaigns in Google Ads

---

## Troubleshooting

### Conversions Not Showing?
- [ ] Check Google Tag Manager is enabled in browser
- [ ] Check browser console for JavaScript errors
- [ ] Verify conversion label exists in Google Ads
- [ ] Check if ad blocker is enabled
- [ ] Wait 24-48 hours for data to sync

### Wrong Conversion Values?
- Check the reportPurchaseConversion() parameters
- Verify the price hasn't changed ($997)
- Check if you're in test mode in Google Ads

### Conversions Showing Double?
- Your thank you page might have multiple tracking pixels
- Or thank you page loads twice in your funnel
- Check for duplicate conversion reporting in code

---

## Support Resources

- Google Ads Conversion Tracking: https://support.google.com/google-ads/answer/7014069
- Google Tag Manager Help: https://support.google.com/tagmanager
- Conversion Label Setup: https://support.google.com/google-ads/answer/3103387

---

**Status**: ✅ Ready to Deploy  
**Last Updated**: April 3, 2026
