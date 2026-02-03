# AWS SES + Namecheap Email Setup Checklist

## Your Email Architecture
```
RECEIVING: Customer → yourdomain.com → ImprovMX → Gmail (free)
SENDING:   Next.js App → AWS SES API → Customer
REPLIES:   Gmail → AWS SES SMTP → Customer
```

---

## STEP 1: AWS SES Setup ⬜

### 1.1 Verify Domain in AWS SES
- [ ] Login to AWS Console → Search "SES"
- [ ] Go to Configuration → Verified identities
- [ ] Click "Create identity" → Select "Domain"
- [ ] Enter: `yourdomain.com`
- [ ] Optional: Check "Use custom MAIL FROM domain" → Enter: `mail.yourdomain.com`
- [ ] Click "Create identity"
- [ ] **COPY ALL DNS RECORDS** shown (DKIM CNAMEs, SPF TXT, etc.)

### 1.2 Get SMTP Credentials
- [ ] Go to SES → SMTP settings
- [ ] Click "Create SMTP credentials"
- [ ] Name: `ses-smtp-user`
- [ ] Click "Create"
- [ ] **SAVE credentials** (shown only once!):
  - SMTP Username: ____________________
  - SMTP Password: ____________________
- [ ] Note SMTP Server: `email-smtp.us-east-1.amazonaws.com`
- [ ] Note Port: `587`

---

## STEP 2: Namecheap DNS Records ⬜

### 2.1 Login & Access DNS
- [ ] Login to Namecheap
- [ ] Domain List → Click "Manage" on your domain
- [ ] Click "Advanced DNS" tab
- [ ] **DELETE existing MX records** (if any)

### 2.2 Add These Records

#### Email Receiving (ImprovMX)
| Type | Host | Value | Priority |
|------|------|-------|----------|
| MX | @ | `mx1.improvmx.com` | 10 |
| MX | @ | `mx2.improvmx.com` | 20 |

#### Email Sending (AWS SES) - SPF
| Type | Host | Value |
|------|------|-------|
| TXT | @ | `v=spf1 include:amazonses.com include:improvmx.com ~all` |

#### DKIM (from AWS SES - you'll have 3 records)
| Type | Host | Value |
|------|------|-------|
| CNAME | `[token1]._domainkey` | `[token1].dkim.amazonses.com` |
| CNAME | `[token2]._domainkey` | `[token2].dkim.amazonses.com` |
| CNAME | `[token3]._domainkey` | `[token3].dkim.amazonses.com` |

#### DMARC (Spam Protection)
| Type | Host | Value |
|------|------|-------|
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:admin@yourdomain.com` |

#### MAIL FROM (if using custom)
| Type | Host | Value | Priority |
|------|------|-------|----------|
| MX | mail | `feedback-smtp.us-east-1.amazonses.com` | 10 |
| TXT | mail | `v=spf1 include:amazonses.com ~all` | - |

---

## STEP 3: ImprovMX Setup ⬜

- [ ] Go to https://improvmx.com → Sign up (free)
- [ ] Add domain: `yourdomain.com`
- [ ] Add forwarding aliases:
  - [ ] `support@yourdomain.com` → `your@gmail.com`
  - [ ] `info@yourdomain.com` → `your@gmail.com`
  - [ ] `admin@yourdomain.com` → `your@gmail.com`
- [ ] Optional: Enable catch-all `*@yourdomain.com` → `your@gmail.com`

---

## STEP 4: Gmail "Send As" Setup ⬜

- [ ] Open Gmail → ⚙️ → See all settings
- [ ] Go to "Accounts and Import" tab
- [ ] Find "Send mail as" → Click "Add another email address"
- [ ] Enter:
  - Name: `Section 8 Landlord Academy` (or your brand)
  - Email: `support@yourdomain.com`
  - [ ] **Uncheck** "Treat as an alias"
- [ ] Click "Next Step"
- [ ] Enter SMTP settings:
  - Server: `email-smtp.us-east-1.amazonaws.com`
  - Port: `587`
  - Username: (your SMTP username from Step 1.2)
  - Password: (your SMTP password from Step 1.2)
  - [ ] Select "Secured connection using TLS"
- [ ] Click "Add Account"
- [ ] Check Gmail for verification code (forwarded from ImprovMX)
- [ ] Enter code to confirm

---

## STEP 5: Request AWS SES Production Access ⬜

- [ ] AWS SES → Account dashboard
- [ ] Click "Request production access"
- [ ] Fill form:
  - Mail type: **Transactional and Marketing**
  - Website URL: `https://yourdomain.com`
  - Use case: (copy from guide below)
- [ ] Submit and wait 24-48 hours

### Use Case Template:
```
We operate an online education platform for real estate investors at [yourdomain.com].

Emails we send:
1. Transactional: Account creation, password resets, purchase receipts
2. Educational: Course welcome emails, lesson notifications, certificates
3. Marketing: Only to opted-in leads from our website (double opt-in)

Anti-spam measures:
- Double opt-in for marketing emails
- One-click unsubscribe in all emails
- Regular list cleaning (removing bounces/unsubscribes)
- We monitor bounce rate (<2%) and complaint rate (<0.1%)

Expected volume: 100-500 emails/day initially, scaling to 5,000/day over 3 months.
```

---

## STEP 6: Update Your .env File ⬜

```env
# AWS SES Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key

# Email Settings
FROM_EMAIL=support@yourdomain.com
FROM_NAME=Section 8 Landlord Academy
REPLY_TO_EMAIL=support@yourdomain.com
ENABLE_EMAIL_SENDING=true
```

---

## STEP 7: Verify Everything Works ⬜

### DNS Propagation (wait 1-24 hours)
- [ ] Check DNS: https://mxtoolbox.com/SuperTool.aspx
  - Enter `yourdomain.com` and check:
  - [ ] MX records show ImprovMX
  - [ ] SPF record is valid
  - [ ] DKIM records are valid

### AWS SES Verification
- [ ] AWS SES → Verified identities → Your domain shows "Verified" ✓

### Test Receiving
- [ ] Send test email TO `support@yourdomain.com`
- [ ] Check it arrives in Gmail

### Test Sending (from Gmail)
- [ ] In Gmail, compose new email
- [ ] Click "From" dropdown → Select `support@yourdomain.com`
- [ ] Send to yourself
- [ ] Check it arrives and shows from your domain

### Test App Sending
- [ ] Trigger a test email from your app (password reset, etc.)
- [ ] Verify it's received

---

## Email Sending Limits (Built-in Rate Limiting)

| Email Type | Hourly Limit | Daily Limit |
|------------|--------------|-------------|
| Transactional | 500 | 2,000 |
| Marketing | 100* | 500* |
| Sequences | 200 | 1,000 |

*Start low, increase as domain reputation builds

### Domain Warm-up Schedule

| Week | Daily Marketing Limit |
|------|----------------------|
| 1 | 50-100 |
| 2 | 200 |
| 3 | 500 |
| 4+ | 1,000-2,000 |

---

## Monitoring Checklist (Weekly)

- [ ] AWS SES → Reputation dashboard
  - Bounce rate < 2%
  - Complaint rate < 0.1%
- [ ] Review unsubscribes
- [ ] Clean bounced emails from lists

---

## Troubleshooting

### Emails not arriving?
1. Check spam folder
2. Verify DNS records: https://mxtoolbox.com
3. Check AWS SES → Sending statistics for errors

### Gmail "Send As" not working?
1. Re-verify SMTP credentials
2. Make sure AWS SES is in production mode (not sandbox)
3. Check if recipient is a verified email (required in sandbox)

### High bounce rate?
1. Remove invalid emails from your list
2. Use email validation before adding to list
3. Implement double opt-in

---

## Files Updated in Your App

- `lib/email-rate-limit.ts` - Rate limiting for email sending
- `lib/email-service.ts` - Updated with rate limiting integration

These files automatically enforce safe sending limits to protect your domain reputation.
