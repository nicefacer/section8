# Lead Magnet Downloads

This folder was previously used for downloadable lead magnets.

## Files Moved

All toolkit files (PDFs and Excel spreadsheets) have been moved to the `/public/toolkit/` directory.

## Current Toolkit Files Location

`/public/toolkit/` contains:

**Excel Files:**
- Market_Selection_Spreadsheet.xlsx
- Deal_Analysis_Calculator.xlsx

**PDF Files:**
- PHA_Vetting_Checklist.pdf
- Inspection_Readiness_Checklist.pdf
- Entity_Structure_Diagram.pdf
- Risk_Mitigation_Framework.pdf
- Seller_Call_Scripts.pdf
- Offer_Framing_Language.pdf
- Follow_Up_Email_Templates.pdf
- Off_Market_Negotiation_Templates.pdf

## How Downloads Work

1. User enters email on landing page popup
2. Confirmation email is sent with verification link
3. User clicks verification link
4. Download email is sent with link to `/api/leads/download?magnet=inspection_checklist`
5. API redirects to `/toolkit/Inspection_Readiness_Checklist.pdf`

## Security

- Downloads are tracked in the `SentEmailLog` table
- UTM parameters are captured for attribution
- Unsubscribe links are included in all emails
