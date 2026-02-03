# 3-Level Referral System Implementation

## Overview
This referral system allows students to earn commissions on 3 levels:
- **Level 1 (Direct Referral)**: 20% commission
- **Level 2 (Indirect Referral)**: 10% commission  
- **Level 3 (Third Tier)**: 5% commission

## Database Schema

### Models Added
1. **Referral** - Tracks individual referral relationships
2. **ReferralEarning** - Tracks commission earnings per user
3. **UserReferralSettings** - Stores user's referral code and aggregate stats

### Key Fields
- `referralCode`: Unique code for each user to share
- `level`: 1, 2, or 3 indicating referral depth
- `parentReferralId`: Links to parent referral for multi-level tracking
- `status`: PENDING, PAID, or CANCELLED

## How It Works

### 1. User Registration
When a new user registers with a referral code:
- System finds the referrer by their referral code
- Creates Level 1 referral record
- Checks if referrer was also referred (creates Level 2)
- Checks if Level 2 referrer was referred (creates Level 3)

### 2. Payment Processing
When a referred user completes payment:
- Updates referral status to PAID
- Calculates commissions for all 3 levels:
  - Level 1: 20% of payment amount
  - Level 2: 10% of payment amount
  - Level 3: 5% of payment amount
- Creates ReferralEarning records for each level
- Updates UserReferralSettings stats

### 3. Commission Calculation Example
If someone pays **$1,000**:
- Level 1 earner: $200 (20%)
- Level 2 earner: $100 (10%)
- Level 3 earner: $50 (5%)

## API Endpoints

### Student Endpoints
- `GET /api/referrals` - Get user's referral data, stats, and earnings
- `POST /api/referrals` - Add a new referral by email

### Admin Endpoints
- `GET /api/admin/referrals` - View all referrals with filters
- `GET /api/admin/referrals/tree?userId=X` - View specific user's referral tree
- `POST /api/admin/referrals/payout` - Mark earnings as paid

### Webhook Endpoints
- `POST /api/webhooks/payment` - Process payment and calculate commissions
- `POST /api/auth/register` - Register user with referral tracking

## User Interfaces

### Student Dashboard (`/profile/referrals`)
Students can:
- View their unique referral code and link
- See all Level 1, 2, and 3 referrals
- Track who has paid vs pending
- View earnings breakdown by level
- Access 5 email templates for follow-ups
- Add new referrals manually
- Share on social media

### Admin Dashboard (`/admin/referrals`)
Admins can:
- View all referrals system-wide
- See top referrers leaderboard
- Filter by status (PENDING, PAID, CANCELLED)
- View detailed referral trees
- Process payouts
- Export data

## Email Templates
5 pre-written email templates are provided for students:
1. Initial introduction email
2. Value proposition email
3. Quick question follow-up
4. Progress update email
5. Last chance urgency email

Students can copy these templates with their referral link auto-inserted.

## Integration Points

### Registration Flow
Update your signup page to:
```typescript
// Capture referral code from URL
const { ref } = router.query

// Pass to registration API
fetch('/api/auth/register', {
  method: 'POST',
  body: JSON.stringify({
    email,
    password,
    name,
    referralCode: ref
  })
})
```

### Payment Webhook
After successful payment:
```typescript
fetch('/api/webhooks/payment', {
  method: 'POST',
  body: JSON.stringify({
    userId,
    email,
    paymentAmount: 997, // or 1779
    referralCode: userReferralCode
  })
})
```

## Database Migration

Run the migration:
```bash
npx prisma migrate dev --name add_referral_system
```

Or apply the SQL manually from:
`prisma/migrations/add_referral_system.sql`

## Security Considerations

1. **Unique Referral Codes**: Each user gets a unique code
2. **Duplicate Prevention**: System checks for existing referrals by email
3. **Cascade Deletes**: Referrals are deleted if user is deleted
4. **Admin-Only Payouts**: Only admins can mark earnings as paid

## Performance Optimization

- Indexed fields: `referralCode`, `referrerId`, `referredUserId`, `status`
- Efficient tree traversal with parent/child relationships
- Aggregate stats stored in UserReferralSettings (no need to count on each request)

## Current Pricing
Based on your pricing structure:
- **Special Price**: $997
- **Standard Price**: $1,779

Commissions calculated automatically based on actual payment amount.

## Testing Checklist

- [ ] User registers with referral code
- [ ] Referral code appears in their profile
- [ ] Level 1 referral tracks correctly
- [ ] Payment webhook triggers commission calculation
- [ ] Level 2 and 3 referrals created automatically
- [ ] Earnings appear in student dashboard
- [ ] Admin can view referral tree
- [ ] Email templates copy correctly
- [ ] Social sharing buttons work
- [ ] Payout processing updates stats

## Future Enhancements

1. Automated email sending (integrate with SendGrid/Mailgun)
2. Referral leaderboard for students
3. Bonus tiers for top referrers
4. Referral contest functionality
5. Analytics dashboard with graphs
6. Export referral data to CSV
7. Automated payout via PayPal API
8. SMS referral invitations
