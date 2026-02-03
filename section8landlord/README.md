# Section 8 Landlord Cashflow Academy

A comprehensive Next.js-based online course platform for mastering Section 8 real estate investing. This platform provides an end-to-end learning experience with video courses, quizzes, community features, and powerful deal analysis tools.

![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3-38B2AC?logo=tailwind-css)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase)
![Prisma](https://img.shields.io/badge/Prisma-6.7-2D3748?logo=prisma)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Deployment](#deployment)
- [API Routes](#api-routes)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### 🎓 Learning Management System
- **Video Courses**: Structured curriculum with 12+ comprehensive modules
- **Progress Tracking**: Real-time course completion tracking
- **Quizzes & Assessments**: Interactive quizzes with instant feedback
- **Certificates**: Digital certificates upon course completion

### 💼 Investment Tools
- **Deal Calculator**: Comprehensive Section 8 property analysis tool
  - Cash flow projections
  - ROI calculations
  - Sensitivity analysis
  - Financing scenarios
- **Market Selection Tools**: Data-driven market analysis
- **Property Compliance Checklist**: HUD inspection readiness

### 👥 Community Features
- **Discussion Forums**: Community discussions with voting system
- **Study Groups**: Collaborative learning groups
- **Leaderboard**: Gamified progress tracking
- **Activity Feed**: Real-time community updates

### 📊 Admin Dashboard
- **User Management**: Complete student administration
- **Analytics**: Course engagement and sales metrics
- **Content Management**: Lesson and quiz management
- **Support Tickets**: Integrated support system
- **Referral System**: Track and manage referrals

### 🔐 Security & Authentication
- **NextAuth.js**: Secure authentication system
- **Role-Based Access**: Admin, Staff, and Student roles
- **Rate Limiting**: API protection
- **Session Management**: Secure session handling

### 📧 Communication
- **AWS SES Integration**: Transactional emails
- **Email Sequences**: Automated drip campaigns
- **Lead Capture**: Marketing funnel integration

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | Next.js 16.1 (App Router) |
| **Language** | TypeScript 5.2 |
| **Styling** | Tailwind CSS 3.3 |
| **UI Components** | Radix UI, shadcn/ui |
| **Database** | Supabase (PostgreSQL) |
| **ORM** | Prisma 6.7 |
| **Authentication** | NextAuth.js 4.24 |
| **State Management** | Zustand, Jotai, React Query |
| **File Storage** | AWS S3 |
| **Email** | AWS SES |
| **Charts** | Recharts, Chart.js, Plotly |
| **Forms** | React Hook Form, Zod |
| **Animation** | Framer Motion |

## 📁 Project Structure

```
section8landlord/
├── project/                    # Main Next.js application
│   ├── app/                    # App Router pages and routes
│   │   ├── admin/              # Admin dashboard pages
│   │   ├── api/                # API route handlers
│   │   ├── auth/               # Authentication pages
│   │   ├── certificates/       # Certificate pages
│   │   ├── course/             # Course viewing pages
│   │   ├── dashboard/          # Student dashboard
│   │   ├── deal-review/        # Deal review feature
│   │   ├── discussions/        # Community forums
│   │   ├── funnel/             # Marketing funnel pages
│   │   ├── groups/             # Study groups
│   │   ├── home/               # Landing page
│   │   ├── leaderboard/        # Gamification
│   │   ├── portfolio/          # Student portfolios
│   │   ├── profile/            # User profile
│   │   ├── quiz/               # Quiz pages
│   │   ├── resources/          # Downloadable resources
│   │   ├── support/            # Support tickets
│   │   └── toolkits/           # Investment tools
│   ├── components/             # Reusable React components
│   │   └── ui/                 # shadcn/ui components
│   ├── hooks/                  # Custom React hooks
│   ├── lib/                    # Utility functions and configs
│   │   └── supabase/           # Supabase client configuration
│   ├── public/                 # Static assets
│   ├── scripts/                # Database seeding scripts
│   └── supabase/               # SQL migration files
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- AWS account (for S3 and SES)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/nicefacer/section8.git
   cd section8/section8landlord/project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration (see [Environment Variables](#environment-variables))

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Seed the database (optional)**
   ```bash
   npm run prisma:seed
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Environment Variables

Create a `.env` file in the `project` directory with the following variables:

```env
# Database
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# Supabase
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# AWS S3
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="your-bucket-name"

# AWS SES
SES_FROM_EMAIL="noreply@yourdomain.com"

# Payment (DodoPayments)
DODO_API_KEY="your-dodo-api-key"
DODO_WEBHOOK_SECRET="your-webhook-secret"

# Optional
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID="G-XXXXXXXXXX"
```

## 🗃️ Database Setup

### Supabase Configuration

1. Create a new Supabase project
2. Run the SQL migrations in `supabase/` folder:
   - `rls-policies.sql` - Row Level Security policies
   - `add-lead-system.sql` - Lead management tables
   - `add-page-analytics.sql` - Analytics tracking
   - `add-portfolio-replies.sql` - Portfolio features
   - `add-sales-tracking.sql` - Sales tracking
   - `add-ses-events.sql` - Email event tracking

### Prisma Commands

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Open Prisma Studio
npx prisma studio

# Seed database
npx prisma db seed
```

## 🚢 Deployment

### Production Build

```bash
npm run build
npm run start
```

### PM2 Deployment

```bash
pm2 start ecosystem.config.js
```

### Environment Configuration

For production, set:
```env
NEXT_OUTPUT_MODE="standalone"
NODE_ENV="production"
```

## 🔌 API Routes

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/[...nextauth]` - NextAuth handlers
- `POST /api/auth/change-password` - Password change

### Course & Progress
- `GET /api/modules` - Get course modules
- `POST /api/progress` - Update progress
- `GET /api/quizzes/[quizId]` - Get quiz
- `POST /api/quizzes/submit` - Submit quiz

### Community
- `GET/POST /api/discussions` - Discussion CRUD
- `POST /api/discussions/[id]/comments` - Add comments
- `POST /api/discussions/[id]/vote` - Vote on discussions

### Admin
- `GET/POST /api/admin/users` - User management
- `GET/POST /api/admin/lessons` - Lesson management
- `GET/POST /api/admin/quizzes` - Quiz management
- `GET /api/admin/analytics` - Dashboard analytics

### Utilities
- `POST /api/leads/capture` - Lead capture
- `POST /api/checkout` - Payment processing
- `POST /api/upload/presigned` - S3 upload URLs

## 📜 Scripts

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint"
}
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

## 📞 Support

For support, email support@section8landlord.com or open an issue in this repository.

---

**Built with ❤️ for Section 8 Real Estate Investors**