/**
 * 90-Day Property Acquisition System Types
 * Type definitions for the student progress tracking system
 */

export type TaskCategory = 'video' | 'tool' | 'action' | 'milestone';

export interface WeeklyTask {
  id: string;
  week: number;
  title: string;
  description: string;
  category: TaskCategory;
  moduleId?: string;
  lessonId?: string;
  toolName?: string;
  estimatedMinutes?: number;
  sortOrder: number;
  isRequired: boolean;
  createdAt: string;
}

export interface StudentTaskCompletion {
  id: string;
  userId: string;
  taskId: string;
  week: number;
  isCompleted: boolean;
  completedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Student90DayProgress {
  id: string;
  userId: string;
  startDate: string;
  endDate?: string;
  currentWeek: number;
  overallProgress: number; // 0-100
  daysActive: number;
  lastActiveAt: string;
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  requirement: string;
  requirementType: 'weeks_completed' | 'tasks_count' | 'milestone' | 'streak';
  requirementValue: number;
  createdAt: string;
}

export interface StudentBadge {
  id: string;
  userId: string;
  badgeId: string;
  badge?: Badge;
  earnedAt: string;
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
  requirement?: string;
  requirementType?: 'weeks_completed' | 'tasks_count' | 'milestone' | 'streak';
  requirementValue?: number;
  isEarned?: boolean;
}

export interface StudentReminder {
  id: string;
  userId: string;
  emailEnabled: boolean;
  browserEnabled: boolean;
  reminderFrequency: 'daily' | 'weekly' | 'none';
  lastReminderSent?: string;
  nextReminderAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentActivity {
  id: string;
  userId: string;
  activityType: 'video_watch' | 'tool_download' | 'quiz_complete' | 'login' | 'task_complete' | 'milestone_reached';
  activityData?: Record<string, any>;
  createdAt: string;
}

export interface WeekProgress {
  week: number;
  tasks: TaskWithCompletion[];
  completedCount: number;
  totalCount: number;
  percentage: number;
}

export interface TaskWithCompletion extends WeeklyTask {
  completion?: StudentTaskCompletion;
  isCompleted: boolean;
}

export interface ProgressDashboardData {
  progress: Student90DayProgress;
  weeks: WeekProgress[];
  badges: StudentBadge[];
  recentActivity: StudentActivity[];
  nextTasks: TaskWithCompletion[];
}

export interface ReminderSettings {
  emailEnabled: boolean;
  browserEnabled: boolean;
  reminderFrequency: 'daily' | 'weekly' | 'none';
}

// Week themes for the 90-day journey
export const WEEK_THEMES: Record<number, { title: string; focus: string; color: string }> = {
  1: { title: 'Foundation Week', focus: 'Understanding Section 8', color: 'bg-blue-500' },
  2: { title: 'Business Setup', focus: 'Building Your Entity', color: 'bg-indigo-500' },
  3: { title: 'Market Analysis', focus: 'Selecting Your Market', color: 'bg-purple-500' },
  4: { title: 'Risk Management', focus: 'Legal & Compliance', color: 'bg-pink-500' },
  5: { title: 'Property Hunt Begins', focus: 'Finding Deals', color: 'bg-rose-500' },
  6: { title: 'Acquisition Deep Dive', focus: 'Making Offers', color: 'bg-orange-500' },
  7: { title: 'Inspection Prep', focus: 'HQS Requirements', color: 'bg-amber-500' },
  8: { title: 'Property Ready', focus: 'Renovations', color: 'bg-yellow-500' },
  9: { title: 'Tenant Relations', focus: 'Screening & Management', color: 'bg-lime-500' },
  10: { title: 'Lease Up', focus: 'Moving Tenants In', color: 'bg-green-500' },
  11: { title: 'Scale Mode', focus: 'Portfolio Growth', color: 'bg-emerald-500' },
  12: { title: 'Graduation', focus: 'Next Property Ready', color: 'bg-teal-500' },
};

// Encouragement messages for the banner
export const ENCOURAGEMENT_MESSAGES = [
  "You're building wealth one step at a time!",
  "Every task completed brings you closer to your first property!",
  "Section 8 success is a journey - you're on the right path!",
  "Your future tenants are waiting - keep going!",
  "Small steps today, massive cashflow tomorrow!",
  "You're investing in your family's future - amazing work!",
  "The best time to start was yesterday. The second best time is now!",
  "Your Section 8 empire starts with these 90 days!",
  "You're not just learning - you're building generational wealth!",
  "Keep the momentum! Your first property is closer than you think!",
];

// Achievement thresholds
export const ACHIEVEMENT_THRESHOLDS = {
  FIRST_TASK: 1,
  WEEK_COMPLETE: 1,
  THREE_WEEKS: 3,
  HALFWAY: 6,
  NINE_WEEKS: 9,
  FULL_PROGRAM: 12,
  DAILY_STREAK: 7,
  TOOL_MASTERY: 12,
};
