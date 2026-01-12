# Mock Students - Login Credentials

## Overview
Created 20 active student accounts to make the platform look engaging and active.

---

## Login Credentials
**Password for ALL accounts**: `Student123!`

| # | Admin Number | Name | Email | Progress |
|---|--------------|------|-------|----------|
| 1 | STU-001 | Michael Anderson | michael.anderson@example.com | 40-70% |
| 2 | STU-002 | Sarah Johnson | sarah.johnson@example.com | 40-70% |
| 3 | STU-003 | David Martinez | david.martinez@example.com | 40-70% |
| 4 | STU-004 | Emily Rodriguez | emily.rodriguez@example.com | 40-70% |
| 5 | STU-005 | James Wilson | james.wilson@example.com | 40-70% |
| 6 | STU-006 | Jennifer Brown | jennifer.brown@example.com | 40-70% |
| 7 | STU-007 | Robert Davis | robert.davis@example.com | 40-70% |
| 8 | STU-008 | Lisa Thompson | lisa.thompson@example.com | 40-70% |
| 9 | STU-009 | William Garcia | william.garcia@example.com | 40-70% |
| 10 | STU-010 | Jessica Moore | jessica.moore@example.com | 40-70% |
| 11 | STU-011 | Christopher Lee | christopher.lee@example.com | 40-70% |
| 12 | STU-012 | Ashley White | ashley.white@example.com | 40-70% |
| 13 | STU-013 | Daniel Harris | daniel.harris@example.com | 40-70% |
| 14 | STU-014 | Amanda Clark | amanda.clark@example.com | 40-70% |
| 15 | STU-015 | Matthew Lewis | matthew.lewis@example.com | 40-70% |
| 16 | STU-016 | Michelle Walker | michelle.walker@example.com | 40-70% |
| 17 | STU-017 | Joshua Hall | joshua.hall@example.com | 40-70% |
| 18 | STU-018 | Stephanie Allen | stephanie.allen@example.com | 40-70% |
| 19 | STU-019 | Andrew Young | andrew.young@example.com | 40-70% |
| 20 | STU-020 | Nicole King | nicole.king@example.com | 40-70% |

---

## What Was Created

### For Each Student:
✅ **User Account**
- Realistic name and email
- Admin number (STU-001 to STU-020)
- Email verified
- Created within last 90 days

✅ **Course Progress** (40-70% completion)
- Completed 18-31 lessons (out of 47)
- Progress marked with realistic timestamps
- Varying completion rates

✅ **Quiz Attempts** (2-5 quizzes per student)
- Scores between 70-100%
- Complete with answers
- Passed/failed status

✅ **Activity Events**
- Recent lesson activity
- Engagement within last 7 days

### Discussion Engagement:

✅ **8 Discussion Topics Created** including:
- "Tips for Finding Quality Section 8 Tenants"
- "Property Inspection Checklist Discussion"
- "Managing Rent Payments with Housing Vouchers"
- "Marketing Properties to Section 8 Tenants"
- "Dealing with Failed Inspections"
- "Fair Market Rent vs Actual Rent"
- "Lease Agreement Best Practices"
- And more...

✅ **26 Comments** across discussions
- Randomized among all students
- Realistic engagement

✅ **Likes & Votes**
- 40-80% of students liked each discussion
- Upvotes and downvotes (80% upvote ratio)
- 20-70 views per discussion

---

## Testing Instructions

### Login as Any Student:
1. Go to login page
2. Email: Any from the table above
3. Password: `Student123!`
4. View their progress, discussions, quizzes

### View Active Platform:
- **Discussions**: See 8 active topics with engagement
- **Leaderboard**: See students ranked by progress
- **Activity Feed**: See recent student activity
- **Dashboard**: View overall platform engagement

---

## Re-seeding

To re-run and create fresh data:
```bash
npx tsx scripts/seed-mock-students.ts
```

This will:
1. Delete existing mock students
2. Create fresh 20 accounts
3. Generate new random progress (40-70%)
4. Create new discussions and engagement

---

## Notes

- All students have verified emails
- Progress is randomized between 40-70%
- Discussions have realistic topics about Section 8 landlording
- Comments are varied and engaging
- Quiz scores are realistic (70-100%)
- Activity is spread over last 30-90 days

**Platform now looks active and professional!** 🎉
