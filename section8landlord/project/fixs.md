THE FUNDAMENTAL PROBLEM:
You have four different offers/prices across your materials. This creates cognitive dissonance that destroys trust. Visitors smell "marketing tricks" and bounce.

File Analysis:

1. GOOGLE_AD_DESCRIPTION.md - CONSISTENT
Price mentions: $997-$1,779 (good range) : course price is $1,497. if 3x, students pay: 510 x3

Student count: 847 students: in all documents, we will use 800+

This should be your SOURCE OF TRUTH

2. VIDEO_SCRIPT_HEYGEN.md - INCONSISTENT
Price: $997 (24-hour special), $1,779 (regular): course price is $1,497. if 3x, students pay: 510 x3

Student count: 2,000+ students : use 800+

Bonus value: $10,455: correct

Problem: Different student numbers from ads

3. page.tsx (Sales Page) - DISASTROUSLY INCONSISTENT
Price: $1,497 (Feb cohort), $2,797 (next cohort) ← MAJOR PROBLEM: course price is $1,497. if 3x, students pay: 510 x3

Student count: 2,847+ students: use 800+

Bonus value: $10,455: Correct

Cohort spots: 50 limit: correct

4. page.tsx (Landing Page) - ALSO INCONSISTENT
Price: $1,497 (mentions $2,797 next): $2,797 for March cohort

Student count: 2,847+ students: use 800+

Has Mailchimp script for lead capture (GOOD, but not connected): will fix

CRITICAL GAPS TO FIX IMMEDIATELY:
GAP 1: PRICE CONFUSION (HIGHEST PRIORITY)
Problem: Four different price points create "bullshit detector" triggers.

Google Ads: $997-$1,779

Video: $997 (special), $1,779 (regular)

Sales Page: $1,497 (Feb), $2,797 (March)

Landing Page: $1,497

Fix: Choose ONE pricing structure:

Option A (Recommended): $997 early bird → $1,497 regular → $1,779 late: no

Option B: $1,497 Feb cohort → $1,779 March cohort (drop $2,797 entirely): no

Files to fix:

page.tsx (Sales Page) - Line 93-94: Change prices to match video script

page.tsx (Landing Page) - Update price mentions

GAP 2: STUDENT COUNT INCONSISTENCY: use 800+ everywhere even in video script
Problem: 847 vs 2,000+ vs 2,847+ students creates credibility issues.

Fix: Use 2,847+ consistently OR use range (2,000-2,847+).

Files to fix:

GOOGLE_AD_DESCRIPTION.md - Update description lines

VIDEO_SCRIPT_HEYGEN.md - SCENE 2: Update to 2,847+ students

GAP 3: COHORT CONFUSION
Problem: Video says "join February cohort" but sales page says "February 2025" (future date is okay but format inconsistent).: it is february 2026

Fix: Standardize cohort language:

"February 2026 Cohort" (future-facing): correct

"Live implementation starts February 1, 2026": correct

GAP 4: MISSING EMAIL CAPTURE FLOW: i will do that. dont worry
Problem: Landing page has Mailchimp but no clear "get free training" opt-in. You're sending cold traffic straight to $1,497 offer.

Fix: Add lead magnet before sales page:

Free: "Section 8 Deal Analyzer Tool"

Free: "3 Property Analysis Templates"

Free: "Case Study: $750/mo First Deal"

Create new file: lead-magnet-page.tsx between landing and sales pages.

GAP 5: VIDEO EMBED IS PLACEHOLDER: I will do this
Problem: Sales page shows "replace with HeyGen embed" - this kills credibility.

Fix: Upload actual video to Vimeo/Wistia and embed properly.

URGENT ACTION PLAN (48 HOURS):
Step 1: Standardize Prices ⭐⭐⭐⭐⭐
Open page.tsx (Sales Page)

Change lines 93-94 to:

javascript
const price = 997;  // Changed from 1497
const nextCohortPrice = 1779;  // Changed from 2797
Update all "$1,497" mentions to "$997"

Update "$2,797" mentions to "$1,779"

Step 2: Update Student Counts
Open GOOGLE_AD_DESCRIPTION.md

Change description line 3 from "847 students" to "2,847+ students"

Open VIDEO_SCRIPT_HEYGEN.md

SCENE 2: Change "2,000+ students" to "2,847+ students"

Step 3: Fix Video Embed
Create actual HeyGen video

Upload to Vimeo (unlisted)

Replace placeholder in sales page with actual embed code

Step 4: Add Lead Capture
Create simple opt-in page at /free-tool:

Offer: "Free Section 8 Deal Calculator"

Capture email

Send to sales page after opt-in

Update landing page CTA to "Get Free Calculator →"

Step 5: Strengthen Guarantee Display
Problem: Guarantee is buried at bottom.

Fix: Add sticky guarantee bar: YES, add this

jsx
// Add to sales page above footer
<div className="fixed bottom-0 left-0 right-0 bg-green-700 text-white p-3 text-center z-50">
  <span className="font-bold">90-Day "First Deal or Refund" Guarantee</span> - 
  Complete the work, get your first deal, or 100% refund.
</div>
WHY THESE FIXES WILL BOOST CONVERSIONS:
Price consistency = Trust - Visitors won't feel manipulated

Lead magnet = Warm leads - $1,497 is high-ticket; need warming

Professional presentation = Credibility - No placeholders

Clear guarantee = Risk removal - Sticky bar reminds them

EXPECTED RESULT AFTER FIXES:
Current conversion: Likely 1-2%
After fixes: 3-4% immediately, with path to 5%+
Additional boost needed: Retargeting sequence, email nurture

NEXT LEVEL OPTIMIZATIONS (After fixing above):
Add payment plan: 3 x $510 = $1530

Add LIVE countdown timer (not fake progress bar): for the progress bar: make it to look that 15 people are enrolled. updating it via cookies stays

Add "Recently enrolled" notifications

Add exit-intent popup with special offer

Create comparison page vs competitors