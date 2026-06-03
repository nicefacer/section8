# Section 8 Landlord Cashflow Academy — Buyer Standard Operating Procedures (SOP)

> **Version:** 1.0 — June 2026  
> **For:** New owner / acquirer  
> **Confidential:** Do not distribute outside the business

---

## Table of Contents

1. [Business Overview](#1-business-overview)
2. [Day 1 Takeover Checklist](#2-day-1-takeover-checklist)
3. [Architecture & Tech Stack](#3-architecture--tech-stack)
4. [Environment Variables — Complete Reference](#4-environment-variables--complete-reference)
5. [Deployment & Server Management](#5-deployment--server-management)
6. [Database Management (Supabase)](#6-database-management-supabase)
7. [Payment Processing](#7-payment-processing)
8. [Student Enrollment Flow](#8-student-enrollment-flow)
9. [Email System](#9-email-system)
10. [Google Ads & Attribution Tracking](#10-google-ads--attribution-tracking)
11. [Admin Panel Guide](#11-admin-panel-guide)
12. [Student Dashboard & Course Content](#12-student-dashboard--course-content)
13. [Referral System](#13-referral-system)
14. [Certificate System](#14-certificate-system)
15. [AI Tutor](#15-ai-tutor)
16. [Deal Engine](#16-deal-engine)
17. [Cron Jobs (Automation)](#17-cron-jobs-automation)
18. [File Storage (AWS S3)](#18-file-storage-aws-s3)
19. [Security & Account Protection](#19-security--account-protection)
20. [Monthly Operating Checklist](#20-monthly-operating-checklist)
21. [Hiring a Developer](#21-hiring-a-developer)
22. [Troubleshooting Common Issues](#22-troubleshooting-common-issues)

---

## 1. Business Overview

**What you bought:** A fully operational Next.js web application that sells an online course teaching Section 8 real estate investing. Students pay $997–$1,779 to enroll, gain instant access to 47+ video lessons across 12 modules, live Q&A calls, an AI tutor, deal analysis tools, a community forum, and a 3-level referral system.

**What you did NOT buy:**
- Existing students (you start with zero students — your own)
- The seller's Whop account (you set up your own)
- The seller's ad accounts, Google Analytics, or Google Ads data
- The domain (domain transfer is part of the handoff process)

**Revenue model:**
- Primary: Course enrollment ($997 special / $1,779 regular)
- Upsell: Digital certificate ($49.99) + Physical certificate ($99.99)
- Passive: 3-level referral commissions paid by students to students (no cost to you)

**Monthly operating costs: ~$6,724**
- Google Ads: $4,808
- Code maintenance: $1,779 (optional — hire developer only when needed)
- Hosting: $41
- Emailing (Mailtrap): $50
- Database (Supabase): $25
- AI API (Abacus.ai): $20
- Domain: $1

**Monthly revenue potential: ~$127,616** (128 students × $997)

---

## 2. Day 1 Takeover Checklist

Complete these in order on day of acquisition. Do not skip steps.

### A. Credentials to Receive from Seller
- [ ] GitHub repository access (full owner/admin rights to `nicefacer/section8`)
- [ ] Supabase project credentials (Project URL, anon key, service role key)
- [ ] Mailtrap account credentials (API key + SMTP credentials)
- [ ] Abacus.ai API key
- [ ] AWS credentials (access key, secret key, bucket name, region)
- [ ] HUD API token, Census API key, RapidAPI key
- [ ] Domain registrar login (to transfer `section8landlordcourse.online`)
- [ ] Current server SSH access (for transition period)
- [ ] `NEXTAUTH_SECRET` value (32-character random string)
- [ ] `CRON_SECRET` value

### B. Set Up Your Own Accounts (Do Before Going Live)
- [ ] **Whop account:** Create at whop.com. Set up a product page. Get your `WHOP_WEBHOOK_SECRET`, `WHOP_API_KEY`, and `WHOP_PRODUCT_ID`.
- [ ] **Google Ads account:** Create at ads.google.com. The seller will hand over the ad template. Get your own Conversion ID and label.
- [ ] **Mailtrap account:** Create at mailtrap.io. Get API key. Set up sending domain (`mail.yourdomain.com`). Verify DNS records.
- [ ] **New server / VPS:** Provision your own server (Contabo, DigitalOcean, or Vercel). The seller's server is not transferred.

### C. Update `.env` on Your Server
Edit `/var/www/section8/section8landlord/project/.env` and replace every value with your own credentials. See Section 4 for the complete variable reference.

Critical variables to change immediately:
```
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=<generate new 32-char random string>
WHOP_WEBHOOK_SECRET=<from your Whop dashboard>
WHOP_API_KEY=<from your Whop dashboard>
WHOP_PRODUCT_ID=<from your Whop product>
PAYMENT_LINK_STANDARD=<your Whop checkout URL>
SUPABASE_SERVICE_ROLE_KEY=<from your Supabase project>
NEXT_PUBLIC_SUPABASE_URL=<from your Supabase project>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<from your Supabase project>
ENABLE_EMAIL_SENDING=true
MAILTRAP_API_KEY=<your Mailtrap key>
```

### D. Update Hardcoded References in Code
The following values are hardcoded in source files and must be updated before launch:

| File | What to change | Current value |
|---|---|---|
| `hooks/useGoogleAdsConversion.ts` | Your Google Ads conversion ID | `AW-18050114530` |
| `hooks/useGoogleAdsConversion.ts` | Your conversion label | `9guaCN-19ZEcEOLH-55D` |
| `app/api/webhooks/whop/route.ts` | Your conversion ID (fallback) | `AW-18050114530` |
| `app/api/webhooks/whop/route.ts` | Your conversion label (fallback) | `9guaCN-19ZEcEOLH-55D` |
| `app/api/webhooks/whop/route.ts` | Thank-you page URL | `https://section8landlordcourse.online/funnel/thankyou` |
| `app/layout.tsx` | Your Google Tag Manager ID | `G-WHBYXFCXFY` |
| `app/layout.tsx` | Your Google Ads account ID | `AW-18050114530` |
| `lib/auth-options.ts` | Login page path (if rebranding) | `/auth/student-login` |

### E. Set Up Webhooks
**Whop:**  
In your Whop dashboard → Settings → Webhooks, add:  
`https://yourdomain.com/api/webhooks/whop`  
Events to subscribe: `payment.succeeded`, `membership.went_valid`, `membership.went_invalid`

**Mailtrap:**  
In Mailtrap → Email Testing → Webhooks, add:  
`https://yourdomain.com/api/webhooks/mailtrap`  
Events: delivery, open, click, bounce, spam_complaint

### F. Set Up Cron Jobs
On your server, add these to crontab (`crontab -e`):

```bash
# Email sequences — run every 30 minutes
*/30 * * * * curl -s -H "Authorization: Bearer YOUR_CRON_SECRET" https://yourdomain.com/api/cron/email-sequences

# Deal alerts — run every hour
0 * * * * curl -s -H "Authorization: Bearer YOUR_CRON_SECRET" https://yourdomain.com/api/cron/deal-alerts
```

### G. Test the Full Flow Before Going Live
1. Add yourself as a test lead at `/funnel/landing`
2. Confirm the email arrives in Mailtrap
3. Make a test payment via Whop sandbox
4. Confirm the welcome email arrives with login credentials
5. Log in as the test student — verify dashboard, course, tools work
6. Test the AI tutor with a question
7. Log in as admin at `/auth/admin-login` — verify admin panel loads

---

## 3. Architecture & Tech Stack

```
Browser → Next.js App (Port 3005, managed by PM2)
             │
             ├── Supabase (PostgreSQL database)
             ├── Mailtrap (transactional + marketing email)
             ├── Whop (payment processing + membership)
             ├── AWS S3 (file storage: portfolios, avatars)
             ├── Abacus.ai (AI tutor API)
             ├── HUD API (Fair Market Rents data)
             ├── RapidAPI/Zillow (live property search)
             └── Census Bureau API (demographics)
```

**Framework:** Next.js 16 (App Router), TypeScript, React 18  
**Styling:** Tailwind CSS  
**Auth:** NextAuth.js v4 (JWT sessions, 24-hour expiry)  
**State:** Jotai, Zustand, TanStack Query  
**Process manager:** PM2 (config: `ecosystem.config.js`)

The app runs on **port 3005** internally. Your reverse proxy (Nginx) forwards port 80/443 traffic to 3005.

---

## 4. Environment Variables — Complete Reference

Create `/var/www/section8/section8landlord/project/.env` with the following:

```bash
# === APP ===
NEXTAUTH_URL=https://yourdomain.com
NEXTAUTH_SECRET=<generate: openssl rand -base64 32>

# === DATABASE (Supabase) ===
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key from Supabase dashboard>
SUPABASE_SERVICE_ROLE_KEY=<service role key — NEVER expose to client>

# === EMAIL (Mailtrap) ===
ENABLE_EMAIL_SENDING=true               # false = no emails sent (dev mode)
MAILTRAP_MODE=production                # production | sandbox
MAILTRAP_USE_SANDBOX=false
MAILTRAP_API_KEY=<your Mailtrap API token>
MAILTRAP_API_BASE_URL=https://send.api.mailtrap.io/api
MAILTRAP_USE_API=true
MAILTRAP_ALLOW_SMTP_FALLBACK=false
MAILTRAP_SMTP_HOST=sandbox.smtp.mailtrap.io   # change to production SMTP if needed
MAILTRAP_SMTP_PORT=2525
MAILTRAP_SMTP_USER=<your SMTP user>
MAILTRAP_SMTP_PASS=<your SMTP password>
MAILTRAP_WEBHOOK_SECRET=<generate random string>
MAILTRAP_WEBHOOK_SECRET_FOR_BULK_EMAILS=<generate random string>
FROM_EMAIL=non-reply@mail.yourdomain.com
FROM_NAME=Section 8 Landlord Cashflow Academy
REPLY_TO_EMAIL=support@mail.yourdomain.com

# === PAYMENTS (Whop) ===
WHOP_WEBHOOK_SECRET=<from Whop dashboard>
WHOP_API_KEY=<from Whop dashboard>
WHOP_PRODUCT_ID=<your Whop product ID>
PAYMENT_LINK_STANDARD=https://whop.com/YOUR_PRODUCT/

# === CRON ===
CRON_SECRET=<generate random string — use in crontab>
LEAD_AUTO_CONFIRM_TEST_MODE=false       # true = skip email confirmation for QA
EMAIL_SEQUENCE_FAST_MODE=false          # true = ignore delay timers for QA

# === AI TUTOR ===
ABACUSAI_API_KEY=<your Abacus.ai API key>

# === AWS S3 (file storage) ===
AWS_ACCESS_KEY_ID=<your AWS access key>
AWS_SECRET_ACCESS_KEY=<your AWS secret>
AWS_REGION=us-east-1
AWS_BUCKET_NAME=<your bucket name>
AWS_FOLDER_PREFIX=section8/

# === DEAL ENGINE APIs (free tiers) ===
HUD_API_TOKEN=<JWT from huduser.gov — FREE to register>
CENSUS_API_KEY=<from api.census.gov — FREE to register>
RAPIDAPI_KEY=<from rapidapi.com — 50 free calls/day on Zillow56>

# === GOOGLE ADS ===
GOOGLE_ADS_CONVERSION_ID=AW-XXXXXXXXXX         # your conversion ID
GOOGLE_ADS_CONVERSION_LABEL=XXXXXXXXXXXXXXXXXXXX # your conversion label
GOOGLE_ADS_API_TOKEN=                           # optional server-side API token

# === LEGACY (keep but not active) ===
DODO_WEBHOOK_SECRET=<any string — Dodo is not used>
ENABLE_TEST_WEBHOOKS=false
TEST_WEBHOOK_TOKEN=<any string>
```

---

## 5. Deployment & Server Management

### Server Stack
The app runs on a Linux VPS. The seller used **Contabo** but any Ubuntu/Debian VPS works.

**Recommended minimum spec:** 2 vCPU, 4GB RAM, 50GB SSD

### PM2 Process Manager
The app is managed by PM2. Config is in `ecosystem.config.js`:
- App name: `section8-course`
- Port: `3005`
- Env file: `.env.production` (rename your `.env` to `.env.production`)
- Logs: `./logs/err.log` and `./logs/out.log`

**Common PM2 commands:**
```bash
pm2 list                        # see running apps
pm2 logs section8-course        # live logs
pm2 restart section8-course     # restart app
pm2 stop section8-course        # stop app
pm2 start ecosystem.config.js   # start from config
pm2 save                        # persist on reboot
pm2 startup                     # auto-start PM2 on server restart
```

### Deploying a Code Update
```bash
cd /var/www/section8
git pull origin main
cd section8landlord/project
npm install --legacy-peer-deps   # only needed if package.json changed
npm run build
pm2 restart section8-course
```

### Nginx Reverse Proxy
Nginx forwards HTTPS traffic to port 3005. Config location: `/etc/nginx/sites-available/section8`.

**Key config:**
```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Reload Nginx after config changes:**
```bash
sudo nginx -t && sudo systemctl reload nginx
```

### SSL Certificate (Let's Encrypt)
```bash
sudo certbot --nginx -d yourdomain.com
# Auto-renewal is handled by certbot's cron job
```

---

## 6. Database Management (Supabase)

### What Supabase Hosts
All application data: users, lessons, progress, quizzes, certificates, referrals, sales, leads, email events, chat messages, deal engine data.

### Key Tables to Know

| Table | Purpose |
|---|---|
| `User` | All accounts — students, admins, staff |
| `Module` / `Lesson` | Course content structure |
| `Progress` | Per-student lesson completion |
| `QuizAttempt` | Quiz results |
| `Certificate` | Issued certificates (require admin activation) |
| `Sale` | Every payment record |
| `Referral` / `ReferralEarning` | Referral tree and unpaid commissions |
| `EmailLead` | Lead magnet signups |
| `LeadSequenceProgress` | Where each lead is in the nurture sequence |
| `EmailSuppressionList` | Hard bounces + unsubscribes (never email these) |
| `ActiveSession` | Live session tracking |
| `LoginAttempt` | Failed login log (used for account lockout) |
| `DealEngineProperty` | Properties in the deal finder tool |

### Accessing the Database
1. Go to supabase.com → your project → Table Editor
2. For raw SQL: use the SQL Editor tab
3. For backups: Database → Backups (Pro plan enables daily backups)

### Checking for New Students
```sql
SELECT id, email, name, "createdAt", "hasPaid", "serialId"
FROM "User"
WHERE "hasPaid" = true
ORDER BY "createdAt" DESC
LIMIT 20;
```

### Unlocking a Locked Account (if locked out by failed logins)
Either use the Admin Panel → Security → Unlock Account, or directly in SQL:
```sql
UPDATE "User" SET "lockedUntil" = NULL WHERE email = 'student@email.com';
```

### Resetting a Student's Password
1. Generate a temporary password
2. Hash it with bcrypt (cost 12) — your developer can do this
3. Update in SQL:
```sql
UPDATE "User"
SET password = '<bcrypt_hash>', "mustChangePassword" = true
WHERE email = 'student@email.com';
```

Or use the Admin Panel → Users → [student] → Reset Password.

### Important: Row Level Security (RLS)
Supabase RLS is configured so that students can only see their own data. The app uses the **service role key** (`SUPABASE_SERVICE_ROLE_KEY`) for all server-side operations, which bypasses RLS. Never expose this key to the client/browser.

---

## 7. Payment Processing

### Primary Processor: Whop

Whop handles all payments. When a student pays on Whop:
1. Whop sends a webhook to `POST /api/webhooks/whop`
2. The app verifies the HMAC-SHA256 signature using `WHOP_WEBHOOK_SECRET`
3. Enrollment is triggered (see Section 8)

**Your Whop checklist:**
- [ ] Create a product listing at whop.com
- [ ] Set price: $997 (special cohort) or $1,779 (standard)
- [ ] Configure webhook URL: `https://yourdomain.com/api/webhooks/whop`
- [ ] Copy `WHOP_WEBHOOK_SECRET` to your `.env`
- [ ] Copy `WHOP_API_KEY` to your `.env`
- [ ] Copy `WHOP_PRODUCT_ID` to your `.env`
- [ ] Set `PAYMENT_LINK_STANDARD` in `.env` to your Whop checkout URL

**Testing a Whop payment:** Use Whop's test mode with a test card. Monitor your server logs with `pm2 logs section8-course` to see the webhook being received.

### Viewing Sales Records
- Admin Panel → Sales
- Or Supabase: `SELECT * FROM "Sale" ORDER BY "createdAt" DESC`

---

## 8. Student Enrollment Flow

This is what happens automatically every time a student pays:

```
Student pays on Whop
    ↓
Whop fires POST /api/webhooks/whop
    ↓
App verifies signature
    ↓
New student? → Create User row
  - Role: STUDENT
  - hasPaid: true
  - mustChangePassword: true
  - serialId: SLCA/F26/00XXX (auto-incremented)
  - Auto-generated temporary password
    ↓
Send welcome email (Mailtrap)
  - Contains temporary password + login link
    ↓
Process referral commissions (if referral_code in webhook)
    ↓
Record Sale in database
    ↓
Fire Google Ads server-side conversion
    ↓
Student logs in → forced password change → course access
```

**Existing student re-purchase:** If the email already exists in the DB, the app sends an "access restored" email instead of creating a new account.

**Serial ID format:** `SLCA/F26/00100` — `SLCA` = Section 8 Landlord Cashflow Academy, `F26` = Founding Class 2026, `00100` = sequential number starting at 100.

**If a student didn't receive their welcome email:**
1. Check Mailtrap → Sending → Logs for the email
2. Check `EmailSuppressionList` — they may be suppressed
3. Admin Panel → Users → find student → Resend Welcome Email (if that button exists), OR manually reset their password and send them the login URL: `https://yourdomain.com/auth/student-login`

---

## 9. Email System

### How Emails Are Sent
All emails go through **Mailtrap's Email API**. The app never sends directly via Gmail or your personal email.

**Critical env var:** `ENABLE_EMAIL_SENDING=true` — if this is `false`, NO emails are sent. Double-check this is `true` in production.

### Email Types

**Transactional (automatic, triggered by events):**
| Email | Trigger | Template location |
|---|---|---|
| Welcome email | New student enrolls | `lib/mailtrap-client.ts` |
| Access email | Existing student re-purchases | `lib/mailtrap-client.ts` |
| Lead confirmation | Lead submits email on landing page | `lib/email-sequences.ts` |
| Download delivery | Lead confirms email | `lib/email-sequences.ts` |
| Deal alert | Cron job finds matching properties | `app/api/cron/deal-alerts/route.ts` |

**Lead nurture sequence (7 emails, fully automated):**

| # | Delay | Subject |
|---|---|---|
| 1 | Immediate | Confirmation request |
| 2 | 1 day | "The #1 reason investors FAIL inspections" |
| 3 | 2 days | "How Marcus turned $40K into $6,200/month" |
| 4 | 3 days | "Why most investors leave $50K+ on the table" |
| 5 | 4 days | "800+ investors can't be wrong" |
| 6 | 5 days | Soft pitch at $997 |
| 7 | 7 days | Urgency — price increases at midnight |

These sequences process automatically when the email sequence cron job runs. You do not need to do anything manually.

### Sending a Bulk Email to Leads
Admin Panel → Leads → Select leads → Bulk Email

Or via API:  
`POST /api/admin/leads/bulk-email` with `{ subject, body, leadIds[] }`

### Exporting Your Lead List
Admin Panel → Leads → Export CSV  
Or: `GET /api/admin/leads/export`

### Checking Bounce/Unsubscribe Status
Admin Panel → Email Analytics — shows opens, clicks, bounces, unsubscribes.

**Important:** Never manually email anyone on the `EmailSuppressionList` table. Sending to hard bounces or complainers will damage your sending reputation and may get your Mailtrap account suspended.

### Mailtrap Domain Setup
You must verify a sending domain in Mailtrap. Add these DNS records to your domain:

- SPF record: `v=spf1 include:_spf.mailtrap.io ~all`
- DKIM records: provided by Mailtrap dashboard
- DMARC record: `v=DMARC1; p=none; rua=mailto:dmarc@yourdomain.com`

Without proper DNS records, emails go to spam.

---

## 10. Google Ads & Attribution Tracking

### How the Attribution System Works

```
Visitor arrives from Google Ad (with ?gclid=XXX in URL)
    ↓
Middleware sets httpOnly cookie: s8_tid (UUID, persistent)
    ↓
Client fires POST /api/attribution/capture
  → Saves: tid, gclid, UTM params, IP, landing page
    ↓
Visitor clicks "Enroll" → POST /api/payment-link
  → Appends ?metadata[s8_tid]=<tid> to Whop checkout URL
    ↓
Student completes payment on Whop
    ↓
Whop webhook includes metadata.s8_tid
  → App looks up AttributionMap by tid
  → Retrieves original gclid
  → Fires Google Ads server-side conversion with gclid
```

This 4-strategy attribution recovery means you get credit for conversions even if the browser cookie was cleared.

### Setting Up Your Google Ads
1. Create a Google Ads account at ads.google.com
2. Create a conversion action (type: Purchase)
3. Copy your **Conversion ID** (format: `AW-XXXXXXXXXX`) and **Conversion Label**
4. Update these in:
   - `hooks/useGoogleAdsConversion.ts` (lines 3–4)
   - `app/api/webhooks/whop/route.ts` (search for `AW-18050114530`)
   - `app/layout.tsx` (search for `G-WHBYXFCXFY` and `AW-18050114530`)
   - Your `.env`: `GOOGLE_ADS_CONVERSION_ID` and `GOOGLE_ADS_CONVERSION_LABEL`
5. The seller will hand over the Google Ads template (targeting, copy, landing page URL)

### UTM Parameter Tracking
Append UTM parameters to all ad destination URLs:
```
https://yourdomain.com/funnel/landing?utm_source=google&utm_medium=cpc&utm_campaign=section8-main&gclid={gclid}
```
`{gclid}` is automatically injected by Google Ads. Do not hard-code it.

---

## 11. Admin Panel Guide

**URL:** `/admin`  
**Login:** `/auth/admin-login`  
**Who can access:** Roles `ADMIN`, `INSTRUCTOR`, `TEACHING_ASSISTANT`

### Creating an Admin Account
Only an existing `ADMIN` can promote another user. In Supabase SQL:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your@email.com';
```
Or use Admin Panel → Staff → Add Staff Member.

### Key Admin Functions

**Dashboard (`/admin`)**
- Overview of total students, active sessions, recent enrollments
- Quick stats: completion rate, quiz pass rate, certificates issued

**Students (`/admin/students`)**
- View all students with progress stats
- Click any student → see their exact lesson progress, quiz attempts, deal submissions
- Reset password, send message, ban account

**Sales (`/admin/sales`)**
- Every sale with amount, date, UTM source, referral code
- Attribution data — which Google Ad drove the sale

**Certificates (`/admin/certificates`)**
- Students who have completed all lessons + quizzes appear here
- You must **manually activate** each certificate before the student can download it
- After activating, student gets download access to the PDF
- Physical certificate requests also appear here — you mail these yourself

**Referrals (`/admin/referrals`)**
- See all pending commission payouts
- When a student earns a commission, it sits as `PENDING` until you pay it
- Click "Mark as Paid" after sending the payment, enter payment method + reference
- Referral Tree (`/admin/referrals/tree`) shows the full MLM structure visually

**Portfolios (`/admin/portfolios`)**
- Students submit deal analyses for instructor review
- You (or a TA) review each submission and either Approve or Request Revision
- Add written feedback — student sees it in their dashboard

**Discussions (`/admin/discussions`)**
- Moderate community posts — delete spam, pin important threads
- Approve/reject flagged content

**Security (`/admin/security`)**
- Live view of all active sessions
- Revoke any session (logs that user out immediately)
- Unlock accounts locked by failed login attempts (locked for 30 min after 5 failures)
- Ban accounts (blocks login)

**Announcements (`/admin/announcements`)**
- Send platform-wide announcements — appear as a bell notification + banner for all students
- Announcement history tab shows what was sent and when

**Email Analytics (`/admin/email-analytics`)**
- Open rates, click rates, bounce rates, unsubscribes
- Per-email-type breakdown

**Leads (`/admin/leads`)**
- Every email captured via lead magnet
- Bulk email, export to CSV, see sequence progress

**Blog (`/admin/blog`)**
- Create, edit, publish blog posts
- 40 pre-written SEO articles are ready — publish one per week for organic traffic

---

## 12. Student Dashboard & Course Content

### Student Login Flow
1. Student goes to `yourdomain.com/auth/student-login`
2. Enters email + temporary password from welcome email
3. Forced to change password on first login (`mustChangePassword: true`)
4. Lands on `/dashboard`

### What Students See
- **Progress overview:** lessons completed, quiz scores, completion percentage
- **90-day tracker:** weekly goals and task checklist
- **Course content** (`/course`): 12 modules, 47+ video lessons, quizzes per module
- **AI Tutor:** ask any Section 8 question
- **Deal Engine:** search, analyze, save Section 8 investment properties
- **Community:** discussion forums, study groups, leaderboard
- **Portfolio:** submit deal analyses for instructor review
- **Certificates:** generate and download upon completion
- **Referrals:** get their referral link, track earnings

### Adding / Editing Course Content
Admin Panel → Lessons → Edit Lesson  
Or via API: `PUT /api/admin/lessons/[id]`

**Lesson fields:** title, description, video URL (YouTube/Vimeo embed), order index, transcript, module.

**Adding a new module:** Admin Panel → (module management if exposed) or directly in Supabase → `Module` table.

### Quiz Management
Admin Panel → Quizzes → Add/Edit Questions  
Each lesson can have a quiz. Students must pass all quizzes to earn a certificate.

---

## 13. Referral System

### Structure
- **Level 1:** You refer someone → they buy → you earn **20%** ($199 at $997 / $356 at $1,779)
- **Level 2:** Your referral refers someone → they buy → you earn **10%**
- **Level 3:** Their referral refers someone → they buy → you earn **5%**

### How Students Get Their Link
Student Dashboard → Referrals → Copy referral link  
Format: `https://yourdomain.com/funnel/landing?ref=REFXXXXXXXX`

### Your Role as Owner
1. **Commissions are your money first:** Referral earnings come out of your revenue. You collect the full $997 or $1,779 from Whop, then owe the referrer their commission.
2. **Commissions sit as PENDING** in the DB until you manually pay and mark them paid.
3. Admin Panel → Referrals → select pending earnings → Mark as Paid (enter your payment method: PayPal, bank transfer, etc.)
4. **Payout frequency:** Decide a policy (e.g., "Commissions paid on the 1st of each month for previous month"). Communicate this to your students.

### Important: Referral Fraud Prevention
The system only awards commissions when a sale is recorded via the webhook. There is no way for a student to fake a referral. Referral codes are unique per student and verified on purchase.

---

## 14. Certificate System

### Eligibility
A student earns a certificate when:
1. All lessons are completed (progress tracked per lesson)
2. All quizzes are passed (one attempt minimum per quiz, passing score required)

### Certificate Flow
1. Student clicks "Generate Certificate" in their dashboard
2. `POST /api/certificates/generate` — creates a `Certificate` row with `isActive: false`
3. Admin Panel → Certificates → Review the request
4. **Admin manually activates** the certificate (`isActive: true`)
5. Student can now download the PDF

### Physical Certificates
Students can request a physical certificate. They pay via `POST /api/certificates/payment` (digital: $49.99, physical: $99.99). Once payment is confirmed, admin activates it, then mails the physical certificate to the address provided.

**You mail physical certificates yourself** (or via a print-on-demand service). There is no automated printing integration.

### Certificate Verification
Anyone can verify a certificate at: `GET /api/certificates/verify/[code]`  
Share this URL on the certificate for LinkedIn verification.

---

## 15. AI Tutor

### How It Works
- Student asks a question in the chat interface
- Request goes to `POST /api/chat`
- App calls Abacus.ai proxy at `https://apps.abacus.ai/v1/chat/completions`
- Model: `gpt-4.1-mini`
- System prompt scopes it to Section 8 investing topics
- If `/public/Section8_Cashflow_System_English_UPDATED.pdf` exists on the server, it's injected as context
- Response is streamed back to the student
- All messages saved to `ChatMessage` table

### Configuration
- `ABACUSAI_API_KEY` — get from abacus.ai dashboard
- Cost: ~$20/month at current usage (tracked in your dashboard)
- Max tokens per response: 3,000

### If AI Tutor Stops Working
1. Check `ABACUSAI_API_KEY` is correct in `.env`
2. Check Abacus.ai account for usage limits or billing issues
3. Check server logs: `pm2 logs section8-course | grep chat`

---

## 16. Deal Engine

### What It Does
The Deal Engine is an interactive tool that lets students:
1. Search live Section 8 property listings (via Zillow/RapidAPI — 50 free calls/day)
2. Analyze any property's cash flow, ROI, cap rate
3. Save deals to their personal deal list
4. Set search alerts (daily/weekly email notifications for new matching listings)
5. Pull HUD Fair Market Rents for any ZIP code
6. Pull Census demographic data for a market

### API Keys Required
- `RAPIDAPI_KEY` — subscribe to "Zillow56" on rapidapi.com (free tier: 50 calls/day)
- `HUD_API_TOKEN` — register FREE at huduser.gov (JWT Bearer token)
- `CENSUS_API_KEY` — register FREE at api.census.gov

### Admin Deal Engine Management
Admin Panel → Deal Engine — seed or manage properties in the database manually (for offline/demo mode).

---

## 17. Cron Jobs (Automation)

Two automated jobs run on a schedule. You must set them up on your server.

### Email Sequence Processor
**Endpoint:** `GET /api/cron/email-sequences`  
**Auth:** `Authorization: Bearer YOUR_CRON_SECRET`  
**Frequency:** Every 30 minutes  
**What it does:** Checks all active leads in the nurture sequence. If enough time has elapsed since the last email, sends the next email in the sequence.

### Deal Alert Processor
**Endpoint:** `GET /api/cron/deal-alerts`  
**Auth:** `Authorization: Bearer YOUR_CRON_SECRET`  
**Frequency:** Every hour  
**What it does:** For each student with an active search alert, queries the deal engine for new matching properties and sends an email digest.

### Setting Up Cron (on your VPS)
```bash
crontab -e
# Add these lines:
*/30 * * * * curl -sf -H "Authorization: Bearer YOUR_CRON_SECRET" https://yourdomain.com/api/cron/email-sequences >> /var/log/section8-cron.log 2>&1
0 * * * *   curl -sf -H "Authorization: Bearer YOUR_CRON_SECRET" https://yourdomain.com/api/cron/deal-alerts >> /var/log/section8-cron.log 2>&1
```

Replace `YOUR_CRON_SECRET` with the value from your `.env`.

### Verifying Cron is Working
```bash
tail -f /var/log/section8-cron.log
```
Should show HTTP 200 responses every 30 minutes.

---

## 18. File Storage (AWS S3)

### What Goes in S3
- Student portfolio documents (deal analyses uploaded for instructor review)
- Instructor reply attachments
- Student avatars

### Setup
1. Create an S3 bucket in AWS console
2. Set bucket policy to private (app generates pre-signed URLs for downloads)
3. Create an IAM user with `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` permissions on your bucket
4. Copy the Access Key ID and Secret Access Key to `.env`

### Required env vars:
```
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_BUCKET_NAME=your-bucket-name
AWS_FOLDER_PREFIX=section8/
```

---

## 19. Security & Account Protection

### Account Lockout Policy
- 5 failed login attempts → account locked for **30 minutes**
- Unlock via Admin Panel → Security → Unlock Account
- Or via SQL: `UPDATE "User" SET "lockedUntil" = NULL WHERE email = '...'`

### Session Management
- Sessions expire after **24 hours**
- Max **3 concurrent sessions** per account (anti-sharing)
- Admin can revoke any active session: Admin Panel → Security → Revoke Session

### Suspicious Activity Detection
The app automatically flags:
- Login from a new country
- Multiple devices within 1 hour
- Rapid IP changes

Flagged events appear in the `SecurityEvent` table. Monitor Admin Panel → Security for unusual activity.

### Banning an Account
Admin Panel → Users → [student] → Ban Account  
Banned accounts cannot log in. Use for payment disputes, chargebacks, or ToS violations.

### Protecting Your Admin Account
1. Use a strong, unique password (16+ characters)
2. Never share admin credentials
3. Create separate staff accounts for teaching assistants — role `TEACHING_ASSISTANT`
4. Regularly review Admin Panel → Security for active sessions

---

## 20. Monthly Operating Checklist

Run through this every 1st of the month:

### Revenue & Finance
- [ ] Check Whop dashboard — total sales for the month
- [ ] Cross-check against Admin Panel → Sales
- [ ] Export sales CSV for accounting
- [ ] Pay pending referral commissions (Admin Panel → Referrals → Pending)
- [ ] Review Google Ads spend vs. revenue — adjust budget if needed

### Student Management
- [ ] Check new enrollments — verify welcome emails were delivered
- [ ] Review Admin Panel → Certificates — activate any pending certificate requests
- [ ] Review Admin Panel → Portfolios — respond to any pending deal submissions
- [ ] Check Admin Panel → Security — any suspicious activity or locked accounts

### Email & Leads
- [ ] Check email bounce rate in Admin Panel → Email Analytics (should be < 2%)
- [ ] Review suppression list — are any active students accidentally suppressed?
- [ ] Publish a new blog post (40 pre-written articles are ready — go to Admin → Blog)
- [ ] Review lead sequence stats — how many leads are converting?

### Technical Health
- [ ] Run `pm2 logs section8-course | tail -100` — check for errors
- [ ] Verify cron jobs ran: `tail -100 /var/log/section8-cron.log`
- [ ] Check Supabase dashboard — database size, connection count
- [ ] Check Mailtrap sending volume vs. plan limits
- [ ] Verify SSL certificate expiry: `sudo certbot certificates`

### Content
- [ ] Post one pre-written blog article (Admin Panel → Blog → Publish)
- [ ] Announce next cohort date via Admin Panel → Announcements
- [ ] Post the Q&A call recording link for students who missed it

---

## 21. Hiring a Developer

When you need code changes, share this brief with a Next.js developer:

> "This is a Next.js 16 app with the App Router, TypeScript, Supabase (PostgreSQL), NextAuth v4, Tailwind CSS, and Mailtrap for email. It runs on PM2 on a Linux VPS behind Nginx. The repository is at github.com/nicefacer/section8. Here is the task: [describe your task]."

**Tasks that need a developer:**
- Updating prices in the sales funnel (hardcoded in `app/funnel/sales/page.tsx`)
- Adding new lessons or modules (Admin Panel handles this, but bulk imports need code)
- Integrating a new payment processor
- Changing the referral commission percentages (`lib/referral-utils.ts`)
- Adding new email templates (`lib/mailtrap-client.ts`)
- Custom integrations (Zapier, Slack, Notion, etc.)

**Cost estimate:** $500–$1,500 for most changes. Available on Upwork or Contra.

**Optional retainer:** The original developer offers ongoing maintenance at $1,779/month.

---

## 22. Troubleshooting Common Issues

### Students Can't Log In
1. Check the email is in the `User` table in Supabase
2. Check `hasPaid = true`
3. Check `lockedUntil` — unlock if needed
4. Check `NEXTAUTH_URL` matches the current domain exactly (including https://)
5. Check `NEXTAUTH_SECRET` is set in `.env`

### Welcome Email Not Received
1. Check `ENABLE_EMAIL_SENDING=true` in `.env`
2. Check Mailtrap sending logs
3. Check `EmailSuppressionList` — student's email may be suppressed
4. Check SPF/DKIM DNS records with `mxtoolbox.com`
5. Ask student to check spam folder and add your domain to safe senders

### Webhook Not Processing (Student Paid but No Account Created)
1. Check server logs: `pm2 logs section8-course | grep webhook`
2. Verify `WHOP_WEBHOOK_SECRET` matches what's in Whop dashboard
3. Confirm webhook URL is correct: `https://yourdomain.com/api/webhooks/whop`
4. Check Whop dashboard → Webhooks → Event History for delivery status
5. Manually create the student account: Admin Panel → Users → Add User, set `hasPaid = true`

### Cron Emails Not Sending
1. Check crontab: `crontab -l`
2. Manually test: `curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://yourdomain.com/api/cron/email-sequences`
3. Check `EMAIL_SEQUENCE_FAST_MODE=false` (if true, it ignores delays — useful for testing)
4. Check `ENABLE_EMAIL_SENDING=true`

### Server Returns 500 Error
1. Check PM2 logs: `pm2 logs section8-course --lines 200`
2. Check for missing env vars: compare your `.env` against Section 4 of this SOP
3. Rebuild the app: `npm run build` then `pm2 restart section8-course`
4. Check Supabase status at status.supabase.com

### AI Tutor Returns Error
1. Verify `ABACUSAI_API_KEY` is in `.env`
2. Log into Abacus.ai — check for quota exceeded or billing issue
3. Test the key: `curl -H "Authorization: Bearer YOUR_KEY" https://apps.abacus.ai/v1/models`

### Deal Engine Shows No Results
1. Verify `RAPIDAPI_KEY` — may have hit 50 calls/day free limit
2. Check `HUD_API_TOKEN` — register at huduser.gov if expired
3. Check `CENSUS_API_KEY` — register at api.census.gov if missing

### Certificate Won't Generate
Student sees "not eligible" error — check:
1. All lessons marked complete in `Progress` table
2. All quizzes passed in `QuizAttempt` table
3. No duplicate quiz IDs in the lesson content

---

## Appendix A: File Structure Quick Reference

```
section8landlord/project/
├── app/                        # Next.js App Router pages and API routes
│   ├── admin/                  # Admin panel UI
│   ├── api/                    # All API endpoints
│   │   ├── admin/              # Admin-only APIs
│   │   ├── auth/               # Authentication
│   │   ├── cron/               # Automated jobs
│   │   ├── webhooks/           # Payment + email webhooks
│   │   └── ...                 # Course, referral, deal engine APIs
│   ├── auth/                   # Login pages
│   ├── dashboard/              # Student dashboard
│   ├── course/                 # Course content viewer
│   ├── funnel/                 # Marketing pages (sales, landing, pricing)
│   └── buy/                    # Business-for-sale page
├── components/                 # Reusable React components
├── hooks/                      # Custom React hooks (Google Ads, etc.)
├── lib/                        # Server-side utilities
│   ├── auth-options.ts         # NextAuth configuration
│   ├── cohort-schedule.ts      # Auto-rotating cohort date logic
│   ├── email-sequences.ts      # Lead nurture email templates
│   ├── mailtrap-client.ts      # Email sending functions
│   ├── referral-utils.ts       # Referral commission calculations
│   ├── security.ts             # Account lockout and session security
│   └── supabase-db.ts          # Supabase admin client
├── public/                     # Static files (images, PDFs)
├── supabase/                   # Database configuration
├── .env                        # Your environment variables (never commit)
├── ecosystem.config.js         # PM2 process manager config
├── next.config.js              # Next.js configuration
└── package.json                # Dependencies
```

---

## Appendix B: Important URLs

| URL | Purpose |
|---|---|
| `https://yourdomain.com` | Public homepage (redirects to sales funnel) |
| `https://yourdomain.com/funnel/sales` | Main sales page |
| `https://yourdomain.com/funnel/landing` | Lead magnet landing page |
| `https://yourdomain.com/auth/student-login` | Student login |
| `https://yourdomain.com/auth/admin-login` | Admin login |
| `https://yourdomain.com/dashboard` | Student dashboard |
| `https://yourdomain.com/admin` | Admin panel |
| `https://yourdomain.com/buy` | Business-for-sale page |

---

*This SOP was generated from a full audit of the codebase. Keep it updated as you make changes to the platform.*

*Last updated: June 2026*
