# Lead Magnet Downloads

This folder contains downloadable lead magnets (PDF files) for email captures.

## Required Files

Place the following PDF files in this directory:

1. **Inspection_Readiness_Checklist.pdf** - The HQS Inspection Readiness Checklist
2. **PHA_Vetting_Checklist.pdf** - The PHA Vetting Checklist

## How Downloads Work

1. User enters email on landing page popup
2. Confirmation email is sent with verification link
3. User clicks verification link
4. Download email is sent with link to `/api/leads/download?magnet=inspection_checklist`
5. API redirects to `/downloads/Inspection_Readiness_Checklist.pdf`

## Security

- Downloads are tracked in the `SentEmailLog` table
- UTM parameters are captured for attribution
- Unsubscribe links are included in all emails
