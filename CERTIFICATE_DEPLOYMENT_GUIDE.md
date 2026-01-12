# Certificate System - Deployment Guide

## 🚀 Step-by-Step Deployment

### 1. Update Database Schema

Run the following commands in the terminal:

```bash
cd section8landlord/nextjs_space

# Generate Prisma migration
npx prisma migrate dev --name add_certificate_payment_tracking

# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push
```

### 2. Verify Schema Changes

Check that the Certificate table has the new fields:
- hasPaid
- paymentDate
- paymentAmount
- paymentMethod
- isActive
- activatedBy
- activatedAt
- verificationCode (unique)
- downloadCount
- lastDownloaded
- updatedAt

### 3. Test the System

#### As a Student:

1. **Navigate to Certificates Page**
   - Go to `/certificates`
   - Should see your name on the certificate preview
   - Should see completion progress

2. **Complete Requirements** (if not already done)
   - Finish all lessons
   - Pass all quizzes

3. **Request Certificate**
   - Click "Get Certificate" button
   - Choose Digital ($49.99) or Physical ($99.99)
   - Fill in payment details:
     - Card Name
     - Card Number
     - Expiry (MM/YY)
     - CVV
     - Shipping address (if physical)
   - Click "Complete Payment"

4. **Wait for Activation**
   - You should see "Pending Activation" status
   - Admin has 24 hours to activate

5. **Download Certificate**
   - Once activated, click "Print Certificate"
   - Certificate opens in new window
   - Print dialog appears automatically
   - Certificate matches the design with your name in bold

6. **Share on LinkedIn**
   - Click "Share on LinkedIn"
   - LinkedIn opens with pre-filled certification form
   - Your certificate is added to your profile

#### As an Admin:

1. **Navigate to Admin Certificates**
   - Go to `/admin/certificates`
   - Should see dashboard with statistics

2. **Review Pending Certificates**
   - Filter by "Pending" status
   - See list of paid certificates awaiting activation

3. **View Certificate Details**
   - Click "View Details" (eye icon)
   - Review:
     - Student information
     - Payment details
     - Certificate ID

4. **Activate Certificate**
   - Click "Activate Certificate" button
   - Confirmation message appears
   - Student can now download

5. **Verify Download Tracking**
   - After student downloads, check download count
   - Should increment each time

#### Public Verification:

1. **Get Verification Link**
   - From student certificate page, copy verification link
   - Or use format: `/certificates/verify/[verificationCode]`

2. **Open Verification Page**
   - Paste link in new browser (or incognito)
   - Should show:
     - ✅ Certificate Verified (if active)
     - Student name and details
     - Issue date
     - Certificate ID

3. **Test Invalid Code**
   - Try random verification code
   - Should show ❌ Certificate Not Valid

## 🧪 Testing Checklist

### Student Flow:
- [ ] Can see certificate preview with name
- [ ] Cannot print without completing modules
- [ ] Cannot print without payment
- [ ] Payment form appears when clicking "Get Certificate"
- [ ] Can choose digital or physical option
- [ ] Payment processes successfully
- [ ] Shows "Pending Activation" after payment
- [ ] Cannot download until admin activates
- [ ] Can download after activation
- [ ] Download opens in new window
- [ ] Print dialog appears automatically
- [ ] Certificate design matches template
- [ ] Student name is very bold and big
- [ ] Can share on LinkedIn
- [ ] Verification link works

### Admin Flow:
- [ ] Can access `/admin/certificates`
- [ ] Dashboard shows correct statistics
- [ ] Can search by name/email/ID
- [ ] Can filter by status
- [ ] Can view certificate details
- [ ] Can activate certificates
- [ ] Can deactivate certificates
- [ ] Download count updates correctly
- [ ] Activation timestamp recorded

### Verification:
- [ ] Valid certificates show as verified
- [ ] Invalid codes show error
- [ ] Inactive certificates show error
- [ ] Details display correctly
- [ ] LinkedIn sharing works
- [ ] Link copying works

## 🐛 Common Issues & Solutions

### Issue: "Certificate not found"
**Solution**: Make sure you've run the database migration

### Issue: "Payment fails"
**Solution**: This is a demo payment - it should always succeed. Check console for errors.

### Issue: "Cannot activate certificate"
**Solution**: Make sure you're logged in as ADMIN role

### Issue: "Certificate doesn't show student name"
**Solution**: Check that `userName` prop is passed correctly from server component

### Issue: "Verification page shows 404"
**Solution**: Make sure the dynamic route folder is named `[code]` with brackets

## 📧 Email Notifications (TODO)

To add email notifications when certificates are activated:

1. Install email service (e.g., Resend, SendGrid)
2. Add email template
3. Update `/api/admin/certificates/[id]/activate/route.ts`:
   ```typescript
   // After activation, send email
   await sendEmail({
     to: certificate.user.email,
     subject: 'Your Certificate is Ready!',
     html: `Your certificate has been activated...`
   })
   ```

## 💳 Real Payment Integration (TODO)

To integrate real payment processing:

1. **Install Stripe**
   ```bash
   npm install @stripe/stripe-js stripe
   ```

2. **Add Environment Variables**
   ```env
   STRIPE_SECRET_KEY=sk_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_...
   ```

3. **Update Payment API**
   - Replace mock payment with Stripe Checkout
   - Add webhook for payment confirmation
   - Update certificate activation after successful payment

## 🎨 Customization

### Certificate Design
Edit in `/app/certificates/certificates-client.tsx`:
- Search for the `printWindow.document.write` section
- Modify HTML/CSS as needed
- Colors are defined in the style section

### Pricing
Edit in `/app/certificates/certificates-client.tsx`:
- Digital: Line with `49.99`
- Physical: Line with `99.99`
- Update both in the form and payment processing

### Completion Requirements
Edit in `/app/api/certificates/payment/route.ts`:
- Modify the completion check logic
- Add additional requirements if needed

## ✅ Deployment Complete!

Once all tests pass, your certificate system is ready for production!

### Key URLs:
- Student Certificates: `https://yourdomain.com/certificates`
- Admin Management: `https://yourdomain.com/admin/certificates`
- Verification: `https://yourdomain.com/certificates/verify/[code]`
