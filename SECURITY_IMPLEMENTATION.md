# Security Implementation Guide

## Overview
Your course platform now has comprehensive security measures to protect against:
- **Account Sharing** (users sharing credentials)
- **Brute Force Attacks** (password guessing)
- **Suspicious Activity** (IP changes, multiple devices)
- **API Abuse** (excessive requests)

---

## 🔒 Security Features Implemented

### 1. **Rate Limiting**
**Purpose**: Prevent brute force attacks and API abuse

**Configuration** (`lib/rate-limit.ts`):
- **Login Attempts**: 5 attempts per 15 minutes per IP
- **Signup**: 3 attempts per hour per IP
- **General API**: 100 requests per minute per IP
- **Sensitive API**: 20 requests per minute per IP

**How it works**:
- Tracks requests by IP address
- Returns 429 status when limit exceeded
- Automatically cleans up old entries
- Adds rate limit headers to responses

**Response Headers**:
```
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 2
X-RateLimit-Reset: 2026-01-07T10:30:00.000Z
Retry-After: 600
```

---

### 2. **Account Lockout Protection**
**Purpose**: Stop brute force password guessing

**Settings** (`lib/security.ts`):
- **Max Failed Attempts**: 5
- **Lockout Duration**: 30 minutes
- **Automatic Unlock**: After lockout expires

**Features**:
- Tracks failed login attempts per user
- Locks account after 5 failed attempts
- Sends clear error message to user
- Admin can manually unlock accounts
- Auto-resets counter on successful login

**Database Fields** (User model):
```prisma
failedLoginAttempts Int @default(0)
accountLockedUntil  DateTime?
lastLoginAt         DateTime?
lastLoginIp         String?
```

---

### 3. **Session Management (Anti Account Sharing)**
**Purpose**: Prevent multiple people using same account

**Settings**:
- **Max Concurrent Sessions**: 3 devices
- **Session Timeout**: 24 hours
- **Auto-logout**: Oldest session removed when limit reached

**Features**:
- Tracks IP address, user agent, device info
- Updates last activity timestamp
- Admin can view all active sessions
- Admin can revoke sessions remotely
- Users can logout from all devices

**How it prevents sharing**:
- Limits concurrent logins
- Detects rapid IP changes
- Logs suspicious device patterns
- Alerts admin when limits exceeded

---

### 4. **Login Attempt Tracking**
**Purpose**: Monitor all login activity

**Tracked Data**:
- Email address
- IP address
- User agent (browser/device)
- Success/failure status
- Timestamp

**Benefits**:
- Audit trail for security
- Detect unusual patterns
- Identify compromised accounts
- Track geographic anomalies

**Database Model** (LoginAttempt):
```prisma
model LoginAttempt {
  id          String   @id @default(cuid())
  userId      String?
  email       String
  ipAddress   String
  userAgent   String?
  successful  Boolean  @default(false)
  createdAt   DateTime @default(now())
  user        User?    @relation(...)
}
```

---

### 5. **Security Event Logging**
**Purpose**: Track and alert on suspicious activity

**Event Types**:
- `SUSPICIOUS_LOGIN` - Unusual login pattern
- `MULTIPLE_DEVICES` - Too many concurrent sessions
- `RAPID_IP_CHANGE` - IP changes too quickly
- `EXCESSIVE_API_CALLS` - API rate limit violations
- `ACCOUNT_LOCKED` - Account locked due to failed attempts
- `PASSWORD_CHANGED` - Password modification
- `EMAIL_CHANGED` - Email modification

**Automatic Detection**:
- 3+ different IPs in 1 hour = Suspicious
- Session count > max limit = Alert
- Failed login threshold = Lock account

---

### 6. **Suspicious Activity Detection**
**Purpose**: Identify account compromise

**Detects**:
- Rapid IP address changes (3+ IPs in 1 hour)
- Concurrent logins from different locations
- Unusual access patterns
- Multiple failed login attempts

**Actions**:
- Logs security event
- Alerts admin dashboard
- Potential account flag

---

## 🛡️ Admin Security Dashboard

**Access**: `/admin/security`

**Features**:
1. **Overview Stats**
   - Locked accounts count
   - Failed login attempts
   - Suspicious events
   - Active sessions

2. **Security Events Tab**
   - All security alerts
   - Event type badges
   - User details
   - IP addresses

3. **Login Attempts Tab**
   - Success/failed logins
   - IP addresses
   - Timestamps

4. **Locked Accounts Tab**
   - Currently locked users
   - Failed attempt count
   - Unlock button
   - Last login IP

5. **Active Sessions Tab**
   - All active users
   - IP addresses
   - Last activity time
   - Revoke session button

6. **Multiple Devices Tab**
   - Users with 2+ sessions
   - Session details
   - Revoke individual sessions

---

## 🔐 Additional Security Recommendations

### Implemented ✅
- [x] Rate limiting on login/API
- [x] Account lockout after failed attempts
- [x] Concurrent session limits
- [x] Login attempt tracking
- [x] Security event logging
- [x] Admin security dashboard
- [x] Session management
- [x] Suspicious activity detection
- [x] JWT session tokens
- [x] CSRF protection (NextAuth built-in)
- [x] SQL injection protection (Prisma ORM)

### Not Yet Implemented (Future Enhancements)
- [ ] **Two-Factor Authentication (2FA)**
  - SMS or authenticator app
  - Required for admin accounts
  
- [ ] **Email Verification**
  - Verify email on signup
  - Re-verify on email change
  
- [ ] **Password Strength Requirements**
  - Minimum 8 characters
  - Must include uppercase, lowercase, number, symbol
  
- [ ] **Geolocation Tracking**
  - Flag logins from new countries
  - Email notifications for new locations
  
- [ ] **Device Fingerprinting**
  - More accurate device tracking
  - Detect virtual machines/proxies
  
- [ ] **CAPTCHA on Login**
  - After 2-3 failed attempts
  - Prevents automated attacks
  
- [ ] **IP Whitelist/Blacklist**
  - Block specific IPs
  - Allow only certain countries
  
- [ ] **Session Encryption**
  - Encrypt session data
  - Secure cookie flags

---

## 🚀 Usage Instructions

### For Admins

**1. Monitor Security**
```
Visit: /admin/security
Review: Security events, locked accounts, active sessions
```

**2. Unlock Account**
```
1. Go to "Locked Accounts" tab
2. Click "Unlock" button
3. Account immediately unlocked
```

**3. Revoke Session (Kick User)**
```
1. Go to "Active Sessions" tab
2. Find user
3. Click "Revoke" button
4. User immediately logged out
```

**4. Check Account Sharing**
```
1. Go to "Multiple Devices" tab
2. Look for users with 3+ sessions
3. Review IP addresses
4. Revoke suspicious sessions
```

### For Developers

**1. Adjust Rate Limits**
```typescript
// lib/rate-limit.ts
export const rateLimitConfigs = {
  login: { windowMs: 15 * 60 * 1000, max: 5 }, // Change max attempts
  api: { windowMs: 60 * 1000, max: 100 }, // Change API limit
}
```

**2. Change Session Limits**
```typescript
// lib/security.ts
export const defaultSecurityConfig: SecurityConfig = {
  maxFailedAttempts: 5, // Change to 3 or 10
  lockoutDuration: 30, // Change to 60 minutes
  maxConcurrentSessions: 3, // Change to 2 or 5
  sessionTimeout: 24, // Change to 12 or 48 hours
}
```

**3. Add Custom Security Event**
```typescript
import { logSecurityEvent } from '@/lib/security'

await logSecurityEvent({
  userId: user.id,
  eventType: 'SUSPICIOUS_LOGIN',
  description: 'Login from new device',
  ipAddress: req.ip,
  userAgent: req.headers['user-agent'],
  metadata: { device: 'iPhone' }
})
```

---

## 📊 Database Schema

### New Tables

**LoginAttempt**
- Tracks every login attempt
- Indexed by email and IP
- Linked to User

**ActiveSession**
- Tracks active sessions
- Stores IP, user agent, device
- Auto-expires after timeout

**SecurityEvent**
- Logs security alerts
- Categorized by event type
- Searchable by user/date

### Updated User Model
```prisma
model User {
  // ... existing fields
  failedLoginAttempts Int       @default(0)
  accountLockedUntil  DateTime?
  lastLoginAt         DateTime?
  lastLoginIp         String?
  
  loginAttempts   LoginAttempt[]
  activeSessions  ActiveSession[]
  securityEvents  SecurityEvent[]
}
```

---

## ⚠️ Important Notes

1. **IP Address Limitation**
   - Client-side IP detection uses external API (ipify.org)
   - For production, use server-side IP from request headers
   - Consider proxy/CDN scenarios (X-Forwarded-For header)

2. **Database Connection**
   - Schema changes pending (run `npx prisma db push` when database is available)
   - Generate Prisma client after push (`npx prisma generate`)

3. **Session Cleanup**
   - Expired sessions cleaned automatically every hour
   - Old rate limit entries cleaned every 5 minutes

4. **Testing**
   - Test failed login lockout
   - Test concurrent session limits
   - Test rate limiting with rapid requests
   - Verify admin dashboard displays data

---

## 🔧 Troubleshooting

**Account Locked - Can't Login**
- Wait 30 minutes OR contact admin to unlock
- Admin: Go to `/admin/security` → Locked Accounts → Unlock

**Rate Limit Exceeded**
- Wait for reset time (shown in error)
- Adjust rate limits if legitimate use case

**Database Not Updating**
- Run: `npx prisma db push`
- Run: `npx prisma generate`
- Restart dev server

**Sessions Not Tracking**
- Check database connection
- Verify ActiveSession table created
- Check browser console for errors

---

## 📝 Next Steps

1. **Run Database Migration**
   ```bash
   npx prisma db push
   npx prisma generate
   ```

2. **Restart Development Server**
   ```bash
   npm run dev
   ```

3. **Test Security Features**
   - Try failed login 5 times
   - Check account locks
   - View admin security dashboard
   - Test rate limiting

4. **Configure for Production**
   - Set up Redis for rate limiting (optional)
   - Configure proper IP detection
   - Set up email alerts
   - Enable 2FA (future)

---

## 🎯 Summary

Your course platform is now protected against:
- ✅ Password guessing attacks (rate limiting + lockout)
- ✅ Account sharing (session limits + tracking)
- ✅ API abuse (rate limiting)
- ✅ Suspicious activity (event logging)
- ✅ Unauthorized access (authentication + authorization)

**Admin Tools**:
- Security dashboard at `/admin/security`
- Unlock accounts
- Revoke sessions
- Monitor activity

**Automatic Protection**:
- Failed logins → Account lock
- Too many devices → Oldest kicked
- API spam → Rate limited
- Suspicious activity → Logged & alerted
