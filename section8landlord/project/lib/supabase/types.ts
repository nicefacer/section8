/**
 * Database types for Supabase
 * Generated from Prisma schema
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Enums
export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'TEACHING_ASSISTANT' | 'ADMIN' | 'ASSOCIATE_REVIEWER'
export type QuestionType = 'MULTIPLE_CHOICE' | 'TRUE_FALSE'
export type TicketCategory = 'TECHNICAL' | 'COURSE_CONTENT' | 'BILLING' | 'OTHER'
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
export type GroupRole = 'MEMBER' | 'ADMIN'
export type ActivityEventType = 'MODULE_COMPLETED' | 'CERTIFICATE_EARNED' | 'MILESTONE_REACHED' | 'DISCUSSION_POST' | 'GROUP_CREATED' | 'LEADERBOARD_TOP10'
export type CertificateStyle = 'STANDARD' | 'PREMIUM'
export type RequestStatus = 'PENDING' | 'APPROVED' | 'PRINTING' | 'SHIPPED' | 'DELIVERED'
export type SecurityEventType = 'SUSPICIOUS_LOGIN' | 'MULTIPLE_DEVICES' | 'RAPID_IP_CHANGE' | 'EXCESSIVE_API_CALLS' | 'ACCOUNT_LOCKED' | 'PASSWORD_CHANGED' | 'EMAIL_CHANGED'
export type PortfolioStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'NEEDS_REVISION'
export type ReferralStatus = 'PENDING' | 'PAID' | 'CANCELLED'
export type PaymentStatus = 'PENDING' | 'PAID' | 'CANCELLED'

// V2 Sprint 3 enums (added 2026-06-15)
export type DealReviewStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'AUTO_SCORED'
  | 'AUTO_APPROVED'
  | 'AUTO_REJECTED'
  | 'NEEDS_HUMAN'
  | 'CLAIMED'
  | 'IN_REVIEW'
  | 'DECIDED'
  | 'NEEDS_REVISION'
  | 'WITHDRAWN'

export type DealReviewDecision = 'PURSUE' | 'CAUTION' | 'REJECT' | 'REVISION_REQUESTED'

export type DealReviewCriterion = 'LOCATION' | 'CASH_FLOW' | 'CONDITION' | 'WAITLIST'

export type DealReviewMediaSlot =
  | 'EXTERIOR_FRONT'
  | 'EXTERIOR_BACK'
  | 'KITCHEN'
  | 'BATHROOM'
  | 'ELECTRICAL_PANEL'
  | 'WALKTHROUGH_VIDEO'
  | 'EXTRA_PHOTO'

export type DealReviewEventType =
  | 'CREATED'
  | 'MEDIA_UPLOADED'
  | 'AUTO_SCORED'
  | 'ROUTED_TO_HUMAN'
  | 'CLAIMED'
  | 'RELEASED'
  | 'DECISION_SUBMITTED'
  | 'REVISION_REQUESTED'
  | 'REVISION_RESUBMITTED'
  | 'WITHDRAWN'
  | 'SLA_WARN_36H'
  | 'SLA_BREACH_48H'
  | 'NOTE'

export type PropertyConditionGrade = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR'

// V2 Sprint 2 enums (added 2026-06-15)
export type OfflineTaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE' | 'CANCELLED'
export type OfflineTaskPhase =
  | 'PHASE_0_FOUNDATION'
  | 'PHASE_1_FOUNDER_INDEPENDENCE'
  | 'PHASE_2_RECURRING_REVENUE'
  | 'PHASE_3_INTEGRATIONS'
  | 'PHASE_4_TAM_EXPANSION'
  | 'PHASE_5_EXIT_DOCS'
  | 'PHASE_6_OUTREACH'
  | 'CROSS_CUTTING'

// V2 plan/subscription enums (added 2026-06-15)
export type PlanSlug = 'FREE' | 'STANDARD' | 'STANDARD_3X' | 'PRO' | 'ELITE'
export type BillingCadence = 'free' | 'one_time' | 'installment_3x' | 'monthly' | 'annual'
export type SubscriptionStatus =
  | 'TRIALING'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'PENDING'
export type SubscriptionEventType =
  | 'CREATED'
  | 'ACTIVATED'
  | 'RENEWED'
  | 'PAYMENT_FAILED'
  | 'CANCELLED'
  | 'REACTIVATED'
  | 'EXPIRED'
  | 'UPGRADED'
  | 'DOWNGRADED'
  | 'GRANT_MANUAL'

export interface Database {
  public: {
    Tables: {
      User: {
        Row: {
          id: string
          name: string | null
          email: string | null
          emailVerified: string | null
          image: string | null
          password: string | null
          role: UserRole
          showInActivityFeed: boolean
          failedLoginAttempts: number
          accountLockedUntil: string | null
          lastLoginAt: string | null
          lastLoginIp: string | null
          // Payment / serial / password-flow fields (added in V2 migration; written by webhooks since v1)
          hasPaid: boolean
          paidAt: string | null
          paymentAmount: number | null
          paymentReference: string | null
          serialId: string | null
          mustChangePassword: boolean
          // V2 plan tracking
          activePlan: PlanSlug | null
          activeSubscriptionId: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          name?: string | null
          email?: string | null
          emailVerified?: string | null
          image?: string | null
          password?: string | null
          role?: UserRole
          showInActivityFeed?: boolean
          failedLoginAttempts?: number
          accountLockedUntil?: string | null
          lastLoginAt?: string | null
          lastLoginIp?: string | null
          hasPaid?: boolean
          paidAt?: string | null
          paymentAmount?: number | null
          paymentReference?: string | null
          serialId?: string | null
          mustChangePassword?: boolean
          activePlan?: PlanSlug | null
          activeSubscriptionId?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          name?: string | null
          email?: string | null
          emailVerified?: string | null
          image?: string | null
          password?: string | null
          role?: UserRole
          showInActivityFeed?: boolean
          failedLoginAttempts?: number
          accountLockedUntil?: string | null
          lastLoginAt?: string | null
          lastLoginIp?: string | null
          hasPaid?: boolean
          paidAt?: string | null
          paymentAmount?: number | null
          paymentReference?: string | null
          serialId?: string | null
          mustChangePassword?: boolean
          activePlan?: PlanSlug | null
          activeSubscriptionId?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
      Plan: {
        Row: {
          id: string
          slug: PlanSlug
          name: string
          description: string | null
          priceCents: number
          cadence: BillingCadence
          isActive: boolean
          whopProductId: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          slug: PlanSlug
          name: string
          description?: string | null
          priceCents: number
          cadence: BillingCadence
          isActive?: boolean
          whopProductId?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          slug?: PlanSlug
          name?: string
          description?: string | null
          priceCents?: number
          cadence?: BillingCadence
          isActive?: boolean
          whopProductId?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
      Subscription: {
        Row: {
          id: string
          userId: string
          planSlug: PlanSlug
          status: SubscriptionStatus
          whopMembershipId: string | null
          whopProductId: string | null
          lastPaymentReference: string | null
          lastPaymentAmountCents: number | null
          currentPeriodStart: string | null
          currentPeriodEnd: string | null
          cancelAt: string | null
          cancelledAt: string | null
          trialEndsAt: string | null
          installmentNumber: number | null
          installmentTotal: number | null
          metadata: Json | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          userId: string
          planSlug: PlanSlug
          status?: SubscriptionStatus
          whopMembershipId?: string | null
          whopProductId?: string | null
          lastPaymentReference?: string | null
          lastPaymentAmountCents?: number | null
          currentPeriodStart?: string | null
          currentPeriodEnd?: string | null
          cancelAt?: string | null
          cancelledAt?: string | null
          trialEndsAt?: string | null
          installmentNumber?: number | null
          installmentTotal?: number | null
          metadata?: Json | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          planSlug?: PlanSlug
          status?: SubscriptionStatus
          whopMembershipId?: string | null
          whopProductId?: string | null
          lastPaymentReference?: string | null
          lastPaymentAmountCents?: number | null
          currentPeriodStart?: string | null
          currentPeriodEnd?: string | null
          cancelAt?: string | null
          cancelledAt?: string | null
          trialEndsAt?: string | null
          installmentNumber?: number | null
          installmentTotal?: number | null
          metadata?: Json | null
          createdAt?: string
          updatedAt?: string
        }
      }
      SubscriptionEvent: {
        Row: {
          id: string
          subscriptionId: string
          userId: string
          eventType: SubscriptionEventType
          fromPlanSlug: PlanSlug | null
          toPlanSlug: PlanSlug | null
          amountCents: number | null
          source: string | null
          notes: string | null
          metadata: Json | null
          createdAt: string
        }
        Insert: {
          id?: string
          subscriptionId: string
          userId: string
          eventType: SubscriptionEventType
          fromPlanSlug?: PlanSlug | null
          toPlanSlug?: PlanSlug | null
          amountCents?: number | null
          source?: string | null
          notes?: string | null
          metadata?: Json | null
          createdAt?: string
        }
        Update: {
          id?: string
          subscriptionId?: string
          userId?: string
          eventType?: SubscriptionEventType
          fromPlanSlug?: PlanSlug | null
          toPlanSlug?: PlanSlug | null
          amountCents?: number | null
          source?: string | null
          notes?: string | null
          metadata?: Json | null
          createdAt?: string
        }
      }
      OfflineTask: {
        Row: {
          id: string
          phase: OfflineTaskPhase
          title: string
          description: string | null
          status: OfflineTaskStatus
          owner: string | null
          dueDate: string | null
          notes: string | null
          orderIndex: number
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          phase: OfflineTaskPhase
          title: string
          description?: string | null
          status?: OfflineTaskStatus
          owner?: string | null
          dueDate?: string | null
          notes?: string | null
          orderIndex?: number
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          phase?: OfflineTaskPhase
          title?: string
          description?: string | null
          status?: OfflineTaskStatus
          owner?: string | null
          dueDate?: string | null
          notes?: string | null
          orderIndex?: number
          createdAt?: string
          updatedAt?: string
        }
      }
      PHAData: {
        Row: {
          id: string
          phaName: string
          phaCode: string | null
          state: string
          city: string | null
          zipCodes: string[] | null
          voucherDemandScore: number
          waitlistMonths: number | null
          paymentStandardLowPct: number
          paymentStandardHighPct: number
          fmrYear: number | null
          notes: string | null
          lastUpdated: string
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          phaName: string
          phaCode?: string | null
          state: string
          city?: string | null
          zipCodes?: string[] | null
          voucherDemandScore?: number
          waitlistMonths?: number | null
          paymentStandardLowPct?: number
          paymentStandardHighPct?: number
          fmrYear?: number | null
          notes?: string | null
          lastUpdated?: string
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          phaName?: string
          phaCode?: string | null
          state?: string
          city?: string | null
          zipCodes?: string[] | null
          voucherDemandScore?: number
          waitlistMonths?: number | null
          paymentStandardLowPct?: number
          paymentStandardHighPct?: number
          fmrYear?: number | null
          notes?: string | null
          lastUpdated?: string
          createdAt?: string
          updatedAt?: string
        }
      }
      DealReview: {
        Row: {
          id: string
          userId: string
          status: DealReviewStatus
          propertyAddress: string
          city: string
          state: string
          zipCode: string | null
          askingPrice: number | null
          estimatedRehab: number | null
          estimatedFmr: number | null
          propertyType: string | null
          bedrooms: number | null
          bathrooms: number | null
          squareFootage: number | null
          yearBuilt: number | null
          currentCondition: PropertyConditionGrade | null
          additionalNotes: string | null
          conditionChecklist: Json | null
          locationScore: number | null
          cashFlowScore: number | null
          conditionScore: number | null
          waitlistScore: number | null
          autoScore: number | null
          autoScoreReasons: Json | null
          calculatedMetrics: Json | null
          phaDataId: string | null
          phaSnapshot: Json | null
          assigneeId: string | null
          claimedAt: string | null
          reviewStartedAt: string | null
          decision: DealReviewDecision | null
          decisionFeedback: string | null
          decisionRationale: Json | null
          decisionSubmittedAt: string | null
          humanScore: number | null
          slaDeadline: string | null
          slaWarnedAt: string | null
          slaBreachedAt: string | null
          billedQuotaPeriod: string | null
          quotaConsumed: boolean
          revisionParentId: string | null
          revisionDeadline: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          userId: string
          status?: DealReviewStatus
          propertyAddress: string
          city: string
          state: string
          zipCode?: string | null
          askingPrice?: number | null
          estimatedRehab?: number | null
          estimatedFmr?: number | null
          propertyType?: string | null
          bedrooms?: number | null
          bathrooms?: number | null
          squareFootage?: number | null
          yearBuilt?: number | null
          currentCondition?: PropertyConditionGrade | null
          additionalNotes?: string | null
          conditionChecklist?: Json | null
          locationScore?: number | null
          cashFlowScore?: number | null
          conditionScore?: number | null
          waitlistScore?: number | null
          autoScore?: number | null
          autoScoreReasons?: Json | null
          calculatedMetrics?: Json | null
          phaDataId?: string | null
          phaSnapshot?: Json | null
          assigneeId?: string | null
          claimedAt?: string | null
          reviewStartedAt?: string | null
          decision?: DealReviewDecision | null
          decisionFeedback?: string | null
          decisionRationale?: Json | null
          decisionSubmittedAt?: string | null
          humanScore?: number | null
          slaDeadline?: string | null
          slaWarnedAt?: string | null
          slaBreachedAt?: string | null
          billedQuotaPeriod?: string | null
          quotaConsumed?: boolean
          revisionParentId?: string | null
          revisionDeadline?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: Partial<{
          id: string
          userId: string
          status: DealReviewStatus
          propertyAddress: string
          city: string
          state: string
          zipCode: string | null
          askingPrice: number | null
          estimatedRehab: number | null
          estimatedFmr: number | null
          propertyType: string | null
          bedrooms: number | null
          bathrooms: number | null
          squareFootage: number | null
          yearBuilt: number | null
          currentCondition: PropertyConditionGrade | null
          additionalNotes: string | null
          conditionChecklist: Json | null
          locationScore: number | null
          cashFlowScore: number | null
          conditionScore: number | null
          waitlistScore: number | null
          autoScore: number | null
          autoScoreReasons: Json | null
          calculatedMetrics: Json | null
          phaDataId: string | null
          phaSnapshot: Json | null
          assigneeId: string | null
          claimedAt: string | null
          reviewStartedAt: string | null
          decision: DealReviewDecision | null
          decisionFeedback: string | null
          decisionRationale: Json | null
          decisionSubmittedAt: string | null
          humanScore: number | null
          slaDeadline: string | null
          slaWarnedAt: string | null
          slaBreachedAt: string | null
          billedQuotaPeriod: string | null
          quotaConsumed: boolean
          revisionParentId: string | null
          revisionDeadline: string | null
          createdAt: string
          updatedAt: string
        }>
      }
      DealReviewMedia: {
        Row: {
          id: string
          dealReviewId: string
          slot: DealReviewMediaSlot
          fileUrl: string
          cloudKey: string | null
          fileName: string
          fileSize: number
          mimeType: string
          width: number | null
          height: number | null
          durationSec: number | null
          uploadedAt: string
        }
        Insert: {
          id?: string
          dealReviewId: string
          slot: DealReviewMediaSlot
          fileUrl: string
          cloudKey?: string | null
          fileName: string
          fileSize: number
          mimeType: string
          width?: number | null
          height?: number | null
          durationSec?: number | null
          uploadedAt?: string
        }
        Update: Partial<{
          id: string
          dealReviewId: string
          slot: DealReviewMediaSlot
          fileUrl: string
          cloudKey: string | null
          fileName: string
          fileSize: number
          mimeType: string
          width: number | null
          height: number | null
          durationSec: number | null
          uploadedAt: string
        }>
      }
      DealReviewEvent: {
        Row: {
          id: string
          dealReviewId: string
          actorUserId: string | null
          eventType: DealReviewEventType
          fromStatus: DealReviewStatus | null
          toStatus: DealReviewStatus | null
          metadata: Json | null
          createdAt: string
        }
        Insert: {
          id?: string
          dealReviewId: string
          actorUserId?: string | null
          eventType: DealReviewEventType
          fromStatus?: DealReviewStatus | null
          toStatus?: DealReviewStatus | null
          metadata?: Json | null
          createdAt?: string
        }
        Update: Partial<{
          id: string
          dealReviewId: string
          actorUserId: string | null
          eventType: DealReviewEventType
          fromStatus: DealReviewStatus | null
          toStatus: DealReviewStatus | null
          metadata: Json | null
          createdAt: string
        }>
      }
      Account: {
        Row: {
          id: string
          userId: string
          type: string
          provider: string
          providerAccountId: string
          refresh_token: string | null
          access_token: string | null
          expires_at: number | null
          token_type: string | null
          scope: string | null
          id_token: string | null
          session_state: string | null
        }
        Insert: {
          id?: string
          userId: string
          type: string
          provider: string
          providerAccountId: string
          refresh_token?: string | null
          access_token?: string | null
          expires_at?: number | null
          token_type?: string | null
          scope?: string | null
          id_token?: string | null
          session_state?: string | null
        }
        Update: {
          id?: string
          userId?: string
          type?: string
          provider?: string
          providerAccountId?: string
          refresh_token?: string | null
          access_token?: string | null
          expires_at?: number | null
          token_type?: string | null
          scope?: string | null
          id_token?: string | null
          session_state?: string | null
        }
      }
      Session: {
        Row: {
          id: string
          sessionToken: string
          userId: string
          expires: string
        }
        Insert: {
          id?: string
          sessionToken: string
          userId: string
          expires: string
        }
        Update: {
          id?: string
          sessionToken?: string
          userId?: string
          expires?: string
        }
      }
      VerificationToken: {
        Row: {
          identifier: string
          token: string
          expires: string
        }
        Insert: {
          identifier: string
          token: string
          expires: string
        }
        Update: {
          identifier?: string
          token?: string
          expires?: string
        }
      }
      Module: {
        Row: {
          id: string
          title: string
          description: string | null
          chapterNumber: number
          orderIndex: number
          recommendsForCriterion: DealReviewCriterion | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          chapterNumber: number
          orderIndex?: number
          recommendsForCriterion?: DealReviewCriterion | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          chapterNumber?: number
          orderIndex?: number
          recommendsForCriterion?: DealReviewCriterion | null
          createdAt?: string
          updatedAt?: string
        }
      }
      Lesson: {
        Row: {
          id: string
          title: string
          description: string | null
          videoUrl: string | null
          cloudStoragePath: string | null
          duration: number | null
          orderIndex: number
          moduleId: string
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          videoUrl?: string | null
          cloudStoragePath?: string | null
          duration?: number | null
          orderIndex?: number
          moduleId: string
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          videoUrl?: string | null
          cloudStoragePath?: string | null
          duration?: number | null
          orderIndex?: number
          moduleId?: string
          createdAt?: string
          updatedAt?: string
        }
      }
      Progress: {
        Row: {
          id: string
          userId: string
          lessonId: string
          completed: boolean
          watchTime: number
          lastPosition: number
          completedAt: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          userId: string
          lessonId: string
          completed?: boolean
          watchTime?: number
          lastPosition?: number
          completedAt?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          lessonId?: string
          completed?: boolean
          watchTime?: number
          lastPosition?: number
          completedAt?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
      Quiz: {
        Row: {
          id: string
          title: string
          description: string | null
          moduleId: string
          passingScore: number
          orderIndex: number
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          moduleId: string
          passingScore?: number
          orderIndex?: number
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          moduleId?: string
          passingScore?: number
          orderIndex?: number
          createdAt?: string
          updatedAt?: string
        }
      }
      Question: {
        Row: {
          id: string
          quizId: string
          question: string
          type: QuestionType
          options: string[]
          correctAnswer: string
          explanation: string | null
          orderIndex: number
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          quizId: string
          question: string
          type?: QuestionType
          options: string[]
          correctAnswer: string
          explanation?: string | null
          orderIndex?: number
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          quizId?: string
          question?: string
          type?: QuestionType
          options?: string[]
          correctAnswer?: string
          explanation?: string | null
          orderIndex?: number
          createdAt?: string
          updatedAt?: string
        }
      }
      QuizAttempt: {
        Row: {
          id: string
          userId: string
          quizId: string
          score: number
          passed: boolean
          completedAt: string
          createdAt: string
        }
        Insert: {
          id?: string
          userId: string
          quizId: string
          score: number
          passed?: boolean
          completedAt?: string
          createdAt?: string
        }
        Update: {
          id?: string
          userId?: string
          quizId?: string
          score?: number
          passed?: boolean
          completedAt?: string
          createdAt?: string
        }
      }
      Answer: {
        Row: {
          id: string
          attemptId: string
          questionId: string
          selectedAnswer: string
          isCorrect: boolean
          createdAt: string
        }
        Insert: {
          id?: string
          attemptId: string
          questionId: string
          selectedAnswer: string
          isCorrect?: boolean
          createdAt?: string
        }
        Update: {
          id?: string
          attemptId?: string
          questionId?: string
          selectedAnswer?: string
          isCorrect?: boolean
          createdAt?: string
        }
      }
      Discussion: {
        Row: {
          id: string
          title: string
          content: string
          lessonId: string | null
          userId: string
          isPinned: boolean
          isHidden: boolean
          viewCount: number
          upvotes: number
          downvotes: number
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          title: string
          content: string
          lessonId?: string | null
          userId: string
          isPinned?: boolean
          isHidden?: boolean
          viewCount?: number
          upvotes?: number
          downvotes?: number
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          title?: string
          content?: string
          lessonId?: string | null
          userId?: string
          isPinned?: boolean
          isHidden?: boolean
          viewCount?: number
          upvotes?: number
          downvotes?: number
          createdAt?: string
          updatedAt?: string
        }
      }
      DiscussionVote: {
        Row: {
          id: string
          discussionId: string
          userId: string
          value: number
          createdAt: string
        }
        Insert: {
          id?: string
          discussionId: string
          userId: string
          value: number
          createdAt?: string
        }
        Update: {
          id?: string
          discussionId?: string
          userId?: string
          value?: number
          createdAt?: string
        }
      }
      DiscussionLike: {
        Row: {
          id: string
          discussionId: string
          userId: string
          createdAt: string
        }
        Insert: {
          id?: string
          discussionId: string
          userId: string
          createdAt?: string
        }
        Update: {
          id?: string
          discussionId?: string
          userId?: string
          createdAt?: string
        }
      }
      Comment: {
        Row: {
          id: string
          content: string
          discussionId: string
          userId: string
          parentId: string | null
          isVerified: boolean
          isHelpful: boolean
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          content: string
          discussionId: string
          userId: string
          parentId?: string | null
          isVerified?: boolean
          isHelpful?: boolean
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          content?: string
          discussionId?: string
          userId?: string
          parentId?: string | null
          isVerified?: boolean
          isHelpful?: boolean
          createdAt?: string
          updatedAt?: string
        }
      }
      Vote: {
        Row: {
          id: string
          commentId: string
          userId: string
          value: number
          createdAt: string
        }
        Insert: {
          id?: string
          commentId: string
          userId: string
          value: number
          createdAt?: string
        }
        Update: {
          id?: string
          commentId?: string
          userId?: string
          value?: number
          createdAt?: string
        }
      }
      Certificate: {
        Row: {
          id: string
          userId: string
          certificateId: string
          courseName: string
          studentName: string
          completionDate: string
          linkedInShared: boolean
          hasPaid: boolean
          paymentDate: string | null
          paymentAmount: number | null
          paymentMethod: string | null
          isActive: boolean
          activatedBy: string | null
          activatedAt: string | null
          verificationCode: string | null
          downloadCount: number
          lastDownloaded: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          userId: string
          certificateId: string
          courseName?: string
          studentName: string
          completionDate?: string
          linkedInShared?: boolean
          hasPaid?: boolean
          paymentDate?: string | null
          paymentAmount?: number | null
          paymentMethod?: string | null
          isActive?: boolean
          activatedBy?: string | null
          activatedAt?: string | null
          verificationCode?: string | null
          downloadCount?: number
          lastDownloaded?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          certificateId?: string
          courseName?: string
          studentName?: string
          completionDate?: string
          linkedInShared?: boolean
          hasPaid?: boolean
          paymentDate?: string | null
          paymentAmount?: number | null
          paymentMethod?: string | null
          isActive?: boolean
          activatedBy?: string | null
          activatedAt?: string | null
          verificationCode?: string | null
          downloadCount?: number
          lastDownloaded?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
      ChatMessage: {
        Row: {
          id: string
          userId: string
          role: string
          content: string
          createdAt: string
        }
        Insert: {
          id?: string
          userId: string
          role: string
          content: string
          createdAt?: string
        }
        Update: {
          id?: string
          userId?: string
          role?: string
          content?: string
          createdAt?: string
        }
      }
      SupportTicket: {
        Row: {
          id: string
          userId: string
          category: TicketCategory
          subject: string
          description: string
          status: TicketStatus
          priority: number
          assignedToId: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          userId: string
          category?: TicketCategory
          subject: string
          description: string
          status?: TicketStatus
          priority?: number
          assignedToId?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          category?: TicketCategory
          subject?: string
          description?: string
          status?: TicketStatus
          priority?: number
          assignedToId?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
      SupportTicketReply: {
        Row: {
          id: string
          ticketId: string
          userId: string
          message: string
          isStaffReply: boolean
          createdAt: string
        }
        Insert: {
          id?: string
          ticketId: string
          userId: string
          message: string
          isStaffReply?: boolean
          createdAt?: string
        }
        Update: {
          id?: string
          ticketId?: string
          userId?: string
          message?: string
          isStaffReply?: boolean
          createdAt?: string
        }
      }
      GlobalSettings: {
        Row: {
          id: string
          offlineModeEnabled: boolean
          updatedAt: string
        }
        Insert: {
          id?: string
          offlineModeEnabled?: boolean
          updatedAt?: string
        }
        Update: {
          id?: string
          offlineModeEnabled?: boolean
          updatedAt?: string
        }
      }
      LessonDownload: {
        Row: {
          id: string
          userId: string
          lessonId: string
          fileSize: number | null
          downloadedAt: string
        }
        Insert: {
          id?: string
          userId: string
          lessonId: string
          fileSize?: number | null
          downloadedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          lessonId?: string
          fileSize?: number | null
          downloadedAt?: string
        }
      }
      PeerReviewAssignment: {
        Row: {
          id: string
          moduleId: string
          title: string
          description: string
          rubric: string
          dueDate: string
          reviewsPerSubmission: number
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          moduleId: string
          title: string
          description: string
          rubric: string
          dueDate: string
          reviewsPerSubmission?: number
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          moduleId?: string
          title?: string
          description?: string
          rubric?: string
          dueDate?: string
          reviewsPerSubmission?: number
          createdAt?: string
          updatedAt?: string
        }
      }
      PeerReviewSubmission: {
        Row: {
          id: string
          assignmentId: string
          userId: string
          submissionText: string
          fileUrl: string | null
          submittedAt: string
        }
        Insert: {
          id?: string
          assignmentId: string
          userId: string
          submissionText: string
          fileUrl?: string | null
          submittedAt?: string
        }
        Update: {
          id?: string
          assignmentId?: string
          userId?: string
          submissionText?: string
          fileUrl?: string | null
          submittedAt?: string
        }
      }
      PeerReview: {
        Row: {
          id: string
          submissionId: string
          reviewerId: string
          scores: string
          feedback: string
          submittedAt: string
        }
        Insert: {
          id?: string
          submissionId: string
          reviewerId: string
          scores: string
          feedback: string
          submittedAt?: string
        }
        Update: {
          id?: string
          submissionId?: string
          reviewerId?: string
          scores?: string
          feedback?: string
          submittedAt?: string
        }
      }
      StudyGroup: {
        Row: {
          id: string
          name: string
          description: string | null
          isPublic: boolean
          maxMembers: number
          createdById: string
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          isPublic?: boolean
          maxMembers?: number
          createdById: string
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          isPublic?: boolean
          maxMembers?: number
          createdById?: string
          createdAt?: string
          updatedAt?: string
        }
      }
      StudyGroupMembership: {
        Row: {
          id: string
          groupId: string
          userId: string
          role: GroupRole
          joinedAt: string
        }
        Insert: {
          id?: string
          groupId: string
          userId: string
          role?: GroupRole
          joinedAt?: string
        }
        Update: {
          id?: string
          groupId?: string
          userId?: string
          role?: GroupRole
          joinedAt?: string
        }
      }
      StudyGroupPost: {
        Row: {
          id: string
          groupId: string
          userId: string
          content: string
          createdAt: string
        }
        Insert: {
          id?: string
          groupId: string
          userId: string
          content: string
          createdAt?: string
        }
        Update: {
          id?: string
          groupId?: string
          userId?: string
          content?: string
          createdAt?: string
        }
      }
      UserAchievement: {
        Row: {
          id: string
          userId: string
          achievement: string
          category: string
          earnedAt: string
        }
        Insert: {
          id?: string
          userId: string
          achievement: string
          category: string
          earnedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          achievement?: string
          category?: string
          earnedAt?: string
        }
      }
      ActivityEvent: {
        Row: {
          id: string
          userId: string
          eventType: ActivityEventType
          eventData: string
          createdAt: string
        }
        Insert: {
          id?: string
          userId: string
          eventType: ActivityEventType
          eventData: string
          createdAt?: string
        }
        Update: {
          id?: string
          userId?: string
          eventType?: ActivityEventType
          eventData?: string
          createdAt?: string
        }
      }
      ActivityLike: {
        Row: {
          id: string
          activityId: string
          userId: string
          createdAt: string
        }
        Insert: {
          id?: string
          activityId: string
          userId: string
          createdAt?: string
        }
        Update: {
          id?: string
          activityId?: string
          userId?: string
          createdAt?: string
        }
      }
      PhysicalCertificateRequest: {
        Row: {
          id: string
          userId: string
          certificateId: string
          fullName: string
          addressLine1: string
          addressLine2: string | null
          city: string
          state: string
          zipCode: string
          country: string
          style: CertificateStyle
          additionalMessage: string | null
          status: RequestStatus
          trackingNumber: string | null
          requestedAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          userId: string
          certificateId: string
          fullName: string
          addressLine1: string
          addressLine2?: string | null
          city: string
          state: string
          zipCode: string
          country?: string
          style?: CertificateStyle
          additionalMessage?: string | null
          status?: RequestStatus
          trackingNumber?: string | null
          requestedAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          certificateId?: string
          fullName?: string
          addressLine1?: string
          addressLine2?: string | null
          city?: string
          state?: string
          zipCode?: string
          country?: string
          style?: CertificateStyle
          additionalMessage?: string | null
          status?: RequestStatus
          trackingNumber?: string | null
          requestedAt?: string
          updatedAt?: string
        }
      }
      Product: {
        Row: {
          id: string
          name: string
          description: string | null
          price: number
          link: string | null
          imageUrl: string | null
          isActive: boolean
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          price: number
          link?: string | null
          imageUrl?: string | null
          isActive?: boolean
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          price?: number
          link?: string | null
          imageUrl?: string | null
          isActive?: boolean
          createdAt?: string
          updatedAt?: string
        }
      }
      LoginAttempt: {
        Row: {
          id: string
          userId: string | null
          email: string
          ipAddress: string
          userAgent: string | null
          successful: boolean
          createdAt: string
        }
        Insert: {
          id?: string
          userId?: string | null
          email: string
          ipAddress: string
          userAgent?: string | null
          successful?: boolean
          createdAt?: string
        }
        Update: {
          id?: string
          userId?: string | null
          email?: string
          ipAddress?: string
          userAgent?: string | null
          successful?: boolean
          createdAt?: string
        }
      }
      ActiveSession: {
        Row: {
          id: string
          userId: string
          sessionToken: string
          ipAddress: string
          userAgent: string | null
          deviceInfo: string | null
          lastActivity: string
          expiresAt: string
          createdAt: string
        }
        Insert: {
          id?: string
          userId: string
          sessionToken: string
          ipAddress: string
          userAgent?: string | null
          deviceInfo?: string | null
          lastActivity?: string
          expiresAt: string
          createdAt?: string
        }
        Update: {
          id?: string
          userId?: string
          sessionToken?: string
          ipAddress?: string
          userAgent?: string | null
          deviceInfo?: string | null
          lastActivity?: string
          expiresAt?: string
          createdAt?: string
        }
      }
      SecurityEvent: {
        Row: {
          id: string
          userId: string
          eventType: SecurityEventType
          description: string
          ipAddress: string | null
          userAgent: string | null
          metadata: Json | null
          createdAt: string
        }
        Insert: {
          id?: string
          userId: string
          eventType: SecurityEventType
          description: string
          ipAddress?: string | null
          userAgent?: string | null
          metadata?: Json | null
          createdAt?: string
        }
        Update: {
          id?: string
          userId?: string
          eventType?: SecurityEventType
          description?: string
          ipAddress?: string | null
          userAgent?: string | null
          metadata?: Json | null
          createdAt?: string
        }
      }
      PortfolioSubmission: {
        Row: {
          id: string
          userId: string
          title: string
          description: string | null
          propertyAddress: string | null
          propertyType: string | null
          dealValue: number | null
          status: PortfolioStatus
          submittedAt: string | null
          reviewedAt: string | null
          reviewedBy: string | null
          feedback: string | null
          score: number | null
          contributes: boolean
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          userId: string
          title: string
          description?: string | null
          propertyAddress?: string | null
          propertyType?: string | null
          dealValue?: number | null
          status?: PortfolioStatus
          submittedAt?: string | null
          reviewedAt?: string | null
          reviewedBy?: string | null
          feedback?: string | null
          score?: number | null
          contributes?: boolean
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          title?: string
          description?: string | null
          propertyAddress?: string | null
          propertyType?: string | null
          dealValue?: number | null
          status?: PortfolioStatus
          submittedAt?: string | null
          reviewedAt?: string | null
          reviewedBy?: string | null
          feedback?: string | null
          score?: number | null
          contributes?: boolean
          createdAt?: string
          updatedAt?: string
        }
      }
      PortfolioFile: {
        Row: {
          id: string
          submissionId: string
          fileName: string
          fileUrl: string
          fileType: string
          fileSize: number
          description: string | null
          uploadedAt: string
        }
        Insert: {
          id?: string
          submissionId: string
          fileName: string
          fileUrl: string
          fileType: string
          fileSize: number
          description?: string | null
          uploadedAt?: string
        }
        Update: {
          id?: string
          submissionId?: string
          fileName?: string
          fileUrl?: string
          fileType?: string
          fileSize?: number
          description?: string | null
          uploadedAt?: string
        }
      }
      PortfolioReply: {
        Row: {
          id: string
          submissionId: string
          userId: string
          message: string
          isAdminReply: boolean
          createdAt: string
        }
        Insert: {
          id?: string
          submissionId: string
          userId: string
          message: string
          isAdminReply?: boolean
          createdAt?: string
        }
        Update: {
          id?: string
          submissionId?: string
          userId?: string
          message?: string
          isAdminReply?: boolean
          createdAt?: string
        }
      }
      PortfolioReplyFile: {
        Row: {
          id: string
          replyId: string
          fileName: string
          fileUrl: string
          fileType: string
          fileSize: number
          uploadedAt: string
        }
        Insert: {
          id?: string
          replyId: string
          fileName: string
          fileUrl: string
          fileType: string
          fileSize: number
          uploadedAt?: string
        }
        Update: {
          id?: string
          replyId?: string
          fileName?: string
          fileUrl?: string
          fileType?: string
          fileSize?: number
          uploadedAt?: string
        }
      }
      Referral: {
        Row: {
          id: string
          referrerId: string
          referredUserId: string | null
          referredEmail: string
          referredName: string | null
          referralCode: string
          level: number
          parentReferralId: string | null
          status: ReferralStatus
          registeredAt: string | null
          paidAt: string | null
          paymentAmount: number | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          referrerId: string
          referredUserId?: string | null
          referredEmail: string
          referredName?: string | null
          referralCode: string
          level?: number
          parentReferralId?: string | null
          status?: ReferralStatus
          registeredAt?: string | null
          paidAt?: string | null
          paymentAmount?: number | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          referrerId?: string
          referredUserId?: string | null
          referredEmail?: string
          referredName?: string | null
          referralCode?: string
          level?: number
          parentReferralId?: string | null
          status?: ReferralStatus
          registeredAt?: string | null
          paidAt?: string | null
          paymentAmount?: number | null
          createdAt?: string
          updatedAt?: string
        }
      }
      ReferralEarning: {
        Row: {
          id: string
          userId: string
          referralId: string
          level: number
          percentage: number
          amount: number
          baseAmount: number
          status: PaymentStatus
          paidAt: string | null
          paymentMethod: string | null
          paymentReference: string | null
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          userId: string
          referralId: string
          level: number
          percentage: number
          amount: number
          baseAmount: number
          status?: PaymentStatus
          paidAt?: string | null
          paymentMethod?: string | null
          paymentReference?: string | null
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          referralId?: string
          level?: number
          percentage?: number
          amount?: number
          baseAmount?: number
          status?: PaymentStatus
          paidAt?: string | null
          paymentMethod?: string | null
          paymentReference?: string | null
          createdAt?: string
          updatedAt?: string
        }
      }
      UserReferralSettings: {
        Row: {
          id: string
          userId: string
          referralCode: string
          totalReferrals: number
          paidReferrals: number
          pendingReferrals: number
          totalEarnings: number
          pendingEarnings: number
          paidEarnings: number
          createdAt: string
          updatedAt: string
        }
        Insert: {
          id?: string
          userId: string
          referralCode: string
          totalReferrals?: number
          paidReferrals?: number
          pendingReferrals?: number
          totalEarnings?: number
          pendingEarnings?: number
          paidEarnings?: number
          createdAt?: string
          updatedAt?: string
        }
        Update: {
          id?: string
          userId?: string
          referralCode?: string
          totalReferrals?: number
          paidReferrals?: number
          pendingReferrals?: number
          totalEarnings?: number
          pendingEarnings?: number
          paidEarnings?: number
          createdAt?: string
          updatedAt?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      UserRole: UserRole
      QuestionType: QuestionType
      TicketCategory: TicketCategory
      TicketStatus: TicketStatus
      GroupRole: GroupRole
      ActivityEventType: ActivityEventType
      CertificateStyle: CertificateStyle
      RequestStatus: RequestStatus
      SecurityEventType: SecurityEventType
      PortfolioStatus: PortfolioStatus
      ReferralStatus: ReferralStatus
      PaymentStatus: PaymentStatus
      PlanSlug: PlanSlug
      BillingCadence: BillingCadence
      SubscriptionStatus: SubscriptionStatus
      SubscriptionEventType: SubscriptionEventType
      OfflineTaskStatus: OfflineTaskStatus
      OfflineTaskPhase: OfflineTaskPhase
      DealReviewStatus: DealReviewStatus
      DealReviewDecision: DealReviewDecision
      DealReviewCriterion: DealReviewCriterion
      DealReviewMediaSlot: DealReviewMediaSlot
      DealReviewEventType: DealReviewEventType
      PropertyConditionGrade: PropertyConditionGrade
    }
  }
}

// Helper types
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Common table row types
export type User = Tables<'User'>
export type Module = Tables<'Module'>
export type Lesson = Tables<'Lesson'>
export type Progress = Tables<'Progress'>
export type Quiz = Tables<'Quiz'>
export type Question = Tables<'Question'>
export type QuizAttempt = Tables<'QuizAttempt'>
export type Discussion = Tables<'Discussion'>
export type Comment = Tables<'Comment'>
export type Certificate = Tables<'Certificate'>
export type SupportTicket = Tables<'SupportTicket'>
export type StudyGroup = Tables<'StudyGroup'>
export type Referral = Tables<'Referral'>
export type ReferralEarning = Tables<'ReferralEarning'>
export type PortfolioSubmission = Tables<'PortfolioSubmission'>
export type PortfolioFile = Tables<'PortfolioFile'>
export type PortfolioReply = Tables<'PortfolioReply'>
export type PortfolioReplyFile = Tables<'PortfolioReplyFile'>
export type Plan = Tables<'Plan'>
export type Subscription = Tables<'Subscription'>
export type SubscriptionEvent = Tables<'SubscriptionEvent'>
export type OfflineTask = Tables<'OfflineTask'>
export type PHAData = Tables<'PHAData'>
export type DealReview = Tables<'DealReview'>
export type DealReviewMedia = Tables<'DealReviewMedia'>
export type DealReviewEvent = Tables<'DealReviewEvent'>
