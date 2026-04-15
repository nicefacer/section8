'use client'

import { useEffect, useState, useCallback } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Users, 
  BarChart3, 
  Upload, 
  FileText, 
  Trophy,
  MessageSquare,
  Ban,
  Trash2,
  Mail,
  Eye,
  EyeOff,
  Send,
  Plus,
  Bell,
  ShoppingBag,
  Award,
  ExternalLink,
  Edit,
  Copy,
  Video,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  LifeBuoy,
  Gift,
  UserPlus,
  Shield,
  Briefcase,
  Target,
  UsersRound,
  DollarSign,
  CreditCard,
  ShoppingCart,
  TrendingUp,
  Home,
  MousePointer,
  Phone,
  MapPin,
  Calendar,
  Search,
  RefreshCw,
  Hash
} from 'lucide-react'
import { toast } from 'sonner'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { LeadsManagement } from './components/leads-management'
import { AdminBlogManager } from './components/blog-manager'

type Props = {
  userRole: string
}

interface User {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
  serialId?: string
  phone?: string
  address?: string
  zipCode?: string
  _count: {
    progress: number
    quizAttempts: number
    discussions: number
  }
}

interface Discussion {
  id: string
  title: string
  content: string
  isPinned: boolean
  isHidden?: boolean
  createdAt: string
  user: { name: string; email: string }
  _count: { comments: number }
  comments?: any[]
}

interface Question {
  id: string
  question: string
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE'
  options: string[]
  correctAnswer: string
  explanation?: string
  orderIndex: number
}

interface Quiz {
  id: string
  title: string
  description?: string
  moduleId: string
  passingScore: number
  orderIndex: number
  module: { id: string; title: string; chapterNumber?: number }
  questions: Question[]
  _count: { attempts: number }
}

interface Lesson {
  id: string
  title: string
  description?: string
  videoUrl?: string
  cloudStoragePath?: string
  duration?: number
  orderIndex: number
}

interface Module {
  id: string
  title: string
  chapterNumber: number
  lessons: Lesson[]
}

type SupportStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
type SupportFilter = SupportStatus | 'ALL'

interface SupportReply {
  id: string
  message: string
  createdAt: string
  isStaffReply: boolean
  user: { name: string; role: string }
}

interface SupportTicket {
  id: string
  subject: string
  description: string
  category: string
  status: SupportStatus
  createdAt: string
  user: { name: string; email: string }
  replies: SupportReply[]
}

// Community dropdown component for grouping Support, Discussions, and Leaderboard
function CommunityDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  
  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="text-xs sm:text-sm h-9 px-3 data-[state=open]:bg-accent">
          <UsersRound className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Community</span>
          <ChevronDown className="h-3 w-3 ml-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuItem asChild>
          <a href="/admin/support" className="w-full flex items-center cursor-pointer" onClick={() => setIsOpen(false)}>
            <LifeBuoy className="h-4 w-4 mr-2" />
            Support
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/admin/discussions" className="w-full flex items-center cursor-pointer" onClick={() => setIsOpen(false)}>
            <MessageSquare className="h-4 w-4 mr-2" />
            Discussions
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href="/admin/leaderboard" className="w-full flex items-center cursor-pointer" onClick={() => setIsOpen(false)}>
            <Trophy className="h-4 w-4 mr-2" />
            Leaderboard
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Metrics dropdown component for grouping Email, Leads, and Funnel Tracking
function MetricsDropdown({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="text-xs sm:text-sm h-9 px-3 data-[state=open]:bg-accent">
          <TrendingUp className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Metrics</span>
          <ChevronDown className="h-3 w-3 ml-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuItem asChild>
          <a href="/admin/email-analytics" className="w-full flex items-center cursor-pointer" onClick={() => setIsOpen(false)}>
            <Mail className="h-4 w-4 mr-2" />
            Email Analytics
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="flex items-center cursor-pointer"
          onClick={() => { setActiveTab('leads'); setIsOpen(false) }}
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Leads
        </DropdownMenuItem>
        <DropdownMenuItem
          className="flex items-center cursor-pointer"
          onClick={() => { setActiveTab('funnel-tracking'); setIsOpen(false) }}
        >
          <Target className="h-4 w-4 mr-2" />
          Funnel Tracking
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Demo sales stats for "ALL TIME" filter - showing profitability metrics
const DEMO_SALES_STATS = {
  totalStudents: 100,
  totalVisitors: 3334, // For ~3% conversion from 100 students
  totalButtonClicks: 4500,
  uniqueClickers: 2800,
  totalSales: 100,
  totalRevenue: '99700.00', // 100 students × $997 = $99,700
  averageOrderValue: '997.00',
  conversionRate: '3.0', // Between 2.5-3.5%
  totalAbandoned: 187,
  recoveredCount: 12,
  topButtons: [
    { position: 'hero-section', clicks: 1580 },
    { position: 'pricing-table', clicks: 1245 },
    { position: 'testimonial-section', clicks: 892 },
    { position: 'faq-section', clicks: 483 },
    { position: 'footer-cta', clicks: 300 }
  ],
  salesBySource: {
    'Direct': 35,
    'Google': 28,
    'Facebook': 18,
    'Instagram': 12,
    'YouTube': 5,
    'Referral': 2
  },
  recentSales: Array.from({ length: 10 }, (_, i) => ({
    id: `demo-sale-${i + 1}`,
    customerEmail: `customer${i + 1}@example.com`,
    customerName: ['John D.', 'Sarah M.', 'Mike R.', 'Lisa K.', 'David W.', 'Emma S.', 'James B.', 'Anna P.', 'Chris L.', 'Maria G.'][i],
    amount: '997',
    paidAt: new Date(Date.now() - i * 86400000 * 2).toISOString(),
    utmSource: ['Direct', 'Google', 'Facebook', 'Instagram', 'Direct'][i % 5]
  })),
  highEngagementAbandonments: Array.from({ length: 8 }, (_, i) => ({
    id: `demo-abandon-${i + 1}`,
    email: i % 2 === 0 ? `interested${i + 1}@email.com` : null,
    lastButtonPosition: ['pricing-table', 'hero-section', 'testimonial-section', 'faq-section'][i % 4],
    totalButtonClicks: Math.floor(Math.random() * 5) + 3,
    maxScrollPercent: Math.floor(Math.random() * 30) + 70,
    lastSeenAt: new Date(Date.now() - i * 3600000 * 4).toISOString(),
    deviceType: i % 3 === 0 ? 'mobile' : 'desktop',
    utmSource: ['Google', 'Facebook', 'Direct', 'Instagram'][i % 4]
  }))
}

export function AdminClient({ userRole }: Props) {
  const [analytics, setAnalytics] = useState<any>(null)
  const [users, setUsers] = useState<User[]>([])
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showUserModal, setShowUserModal] = useState(false)
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false)
  const [showProductModal, setShowProductModal] = useState(false)
  const [messageContent, setMessageContent] = useState('')
  const [announcement, setAnnouncement] = useState({ title: '', content: '', sendToAll: true })
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', link: '', imageUrl: '' })
  const [uploadingProductImage, setUploadingProductImage] = useState(false)
  const [replyingToDiscussion, setReplyingToDiscussion] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [submittingReply, setSubmittingReply] = useState(false)
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([])
  const [supportFilter, setSupportFilter] = useState<SupportFilter>('ALL')
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [updatingTicketId, setUpdatingTicketId] = useState<string | null>(null)
  const [replyingTicketId, setReplyingTicketId] = useState<string | null>(null)
  const [sendingAnnouncement, setSendingAnnouncement] = useState(false)
  const [announcementHistory, setAnnouncementHistory] = useState<any[]>([])
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(false)
  const [expandedAnnouncementId, setExpandedAnnouncementId] = useState<string | null>(null)
  
  // Sales tracking state
  const [salesData, setSalesData] = useState<any>(null)
  const [salesPeriod, setSalesPeriod] = useState<'today' | 'week' | 'month' | 'year' | 'all'>('month')
  
  // User filter state
  const [userPeriod, setUserPeriod] = useState<'today' | 'week' | 'month' | 'year' | 'all'>('all')
  const [userSearch, setUserSearch] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all')
  const [loadingUsers, setLoadingUsers] = useState(false)
  
  // Content management state
  const [modules, setModules] = useState<Module[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [showLessonModal, setShowLessonModal] = useState(false)
  const [showQuizModal, setShowQuizModal] = useState(false)
  const [showQuestionModal, setShowQuestionModal] = useState(false)
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [savingLesson, setSavingLesson] = useState(false)
  const [expandedModule, setExpandedModule] = useState<string | null>(null)
  const [expandedQuiz, setExpandedQuiz] = useState<string | null>(null)
  const [contentTab, setContentTab] = useState<'lessons' | 'quizzes'>('lessons')
  const [activeTab, setActiveTab] = useState('analytics')
  
  // Form states
  const [lessonForm, setLessonForm] = useState({
    title: '',
    description: '',
    moduleId: '',
    videoUrl: '',
    duration: 0
  })
  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    moduleId: '',
    passingScore: 80
  })
  const [questionForm, setQuestionForm] = useState({
    question: '',
    type: 'MULTIPLE_CHOICE' as 'MULTIPLE_CHOICE' | 'TRUE_FALSE',
    options: ['', '', '', ''],
    correctAnswer: '',
    explanation: ''
  })
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null)

  // Create Student state
  const [showCreateStudentModal, setShowCreateStudentModal] = useState(false)
  const [creatingStudent, setCreatingStudent] = useState(false)
  const [newStudent, setNewStudent] = useState({ name: '', email: '', hasPaid: true, sendEmail: true })
  const [createdStudentCredentials, setCreatedStudentCredentials] = useState<{
    email: string
    password: string
    loginUrl: string
  } | null>(null)
  const [studentCopied, setStudentCopied] = useState(false)

  const isFullAdmin = userRole === 'INSTRUCTOR' || userRole === 'ADMIN'
  const isAdmin = userRole === 'ADMIN'

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (activeTab === 'announcements' && announcementHistory.length === 0) {
      fetchAnnouncementHistory()
    }
  }, [activeTab])

  // Dedicated user fetch with filters
  const fetchUsers = useCallback(async (period?: string, search?: string, role?: string) => {
    if (!isFullAdmin) return
    try {
      setLoadingUsers(true)
      const params = new URLSearchParams()
      params.set('period', period || userPeriod)
      if (search || userSearch) params.set('search', search ?? userSearch)
      if ((role || userRoleFilter) !== 'all') params.set('role', role || userRoleFilter)
      const res = await fetch(`/api/admin/users?${params}`)
      const data = await res.json()
      setUsers(data.users || [])
    } catch (error) {
      console.error('Failed to fetch users:', error)
    } finally {
      setLoadingUsers(false)
    }
  }, [isFullAdmin, userPeriod, userSearch, userRoleFilter])

  const fetchData = async () => {
    try {
      const [analyticsRes, usersRes, discussionsRes, modulesRes, quizzesRes, supportRes, salesRes] = await Promise.all([
        fetch('/api/admin/analytics'),
        isFullAdmin ? fetch('/api/admin/users?period=all') : Promise.resolve({ json: () => ({ users: [] }) }),
        fetch('/api/discussions'),
        isFullAdmin ? fetch('/api/admin/lessons') : Promise.resolve({ json: () => ({ modules: [] }) }),
        isFullAdmin ? fetch('/api/admin/quizzes') : Promise.resolve({ json: () => ({ quizzes: [] }) }),
        fetch('/api/support/tickets'),
        isFullAdmin ? fetch(`/api/admin/sales?period=${salesPeriod}`) : Promise.resolve({ json: () => ({}) }),
      ])

      const analyticsData = await analyticsRes.json()
      const usersData = isFullAdmin ? await usersRes.json() : { users: [] }
      const discussionsData = await discussionsRes.json()
      const modulesData = isFullAdmin ? await modulesRes.json() : { modules: [] }
      const quizzesData = isFullAdmin ? await quizzesRes.json() : { quizzes: [] }
      const supportData = await supportRes.json()
      const salesDataRes = isFullAdmin ? await salesRes.json() : {}

      setAnalytics(analyticsData)
      setUsers(usersData.users || [])
      setDiscussions(discussionsData.discussions || [])
      setModules(modulesData.modules || [])
      setQuizzes(quizzesData.quizzes || [])
      setSupportTickets(supportData.tickets || [])
      setSalesData(salesDataRes)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleBanUser = async (userId: string) => {
    if (!confirm('Are you sure you want to ban this user?')) return
    try {
      const res = await fetch(`/api/admin/users/${userId}/ban`, { method: 'POST' })
      if (res.ok) {
        toast.success('User banned successfully')
        fetchData()
      }
    } catch {
      toast.error('Failed to ban user')
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('User deleted successfully')
        fetchData()
      } else {
        const data = await res.json()
        toast.error(data.error || 'Failed to delete user')
      }
    } catch {
      toast.error('Failed to delete user')
    }
  }

  const handleCreateStudent = async () => {
    if (!newStudent.name || !newStudent.email) {
      toast.error('Please fill in name and email')
      return
    }
    try {
      setCreatingStudent(true)
      const response = await fetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStudent),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create student')
      }
      setCreatedStudentCredentials({
        email: newStudent.email,
        password: data.tempPassword,
        loginUrl: data.loginUrl,
      })
      toast.success(data.emailSent ? 'Student created! Welcome email sent.' : 'Student created! (Email not sent)')
      fetchData()
      setNewStudent({ name: '', email: '', hasPaid: true, sendEmail: true })
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setCreatingStudent(false)
    }
  }

  const copyStudentCredentials = () => {
    if (!createdStudentCredentials) return
    const text = `Email: ${createdStudentCredentials.email}\nPassword: ${createdStudentCredentials.password}\nLogin: ${createdStudentCredentials.loginUrl}`
    navigator.clipboard.writeText(text)
    setStudentCopied(true)
    setTimeout(() => setStudentCopied(false), 2000)
  }

  const handleDeleteDiscussion = async (discussionId: string) => {
    if (!confirm('Are you sure you want to delete this discussion?')) return
    try {
      const res = await fetch(`/api/discussions/${discussionId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Discussion deleted')
        fetchData()
      }
    } catch {
      toast.error('Failed to delete discussion')
    }
  }

  const handleToggleHideDiscussion = async (discussionId: string, currentlyHidden: boolean) => {
    try {
      const res = await fetch(`/api/discussions/${discussionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isHidden: !currentlyHidden }),
      })
      if (res.ok) {
        toast.success(currentlyHidden ? 'Discussion unhidden' : 'Discussion hidden')
        fetchData()
      }
    } catch {
      toast.error('Failed to update discussion')
    }
  }

  const handleReplyToDiscussion = async (discussionId: string) => {
    if (!replyContent.trim()) {
      toast.error('Please enter a reply')
      return
    }
    setSubmittingReply(true)
    try {
      const res = await fetch(`/api/discussions/${discussionId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyContent }),
      })
      if (res.ok) {
        toast.success('Reply posted successfully')
        setReplyContent('')
        setReplyingToDiscussion(null)
        fetchData()
      } else {
        toast.error('Failed to post reply')
      }
    } catch {
      toast.error('Failed to post reply')
    } finally {
      setSubmittingReply(false)
    }
  }

  const supportStatusVariant: Record<SupportStatus, 'default' | 'secondary' | 'outline' | 'destructive'> = {
    OPEN: 'default',
    IN_PROGRESS: 'secondary',
    RESOLVED: 'outline',
    CLOSED: 'destructive',
  }

  const handleUpdateTicketStatus = async (ticketId: string, status: SupportStatus) => {
    setUpdatingTicketId(ticketId)
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        toast.success('Ticket status updated')
        fetchData()
      } else {
        toast.error('Failed to update status')
      }
    } catch {
      toast.error('Failed to update status')
    } finally {
      setUpdatingTicketId(null)
    }
  }

  const handleReplyToTicket = async (ticketId: string) => {
    const message = replyDrafts[ticketId]?.trim()
    if (!message) {
      toast.error('Please enter a reply')
      return
    }
    setReplyingTicketId(ticketId)
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      if (res.ok) {
        toast.success('Reply sent')
        setReplyDrafts((prev) => ({ ...prev, [ticketId]: '' }))
        fetchData()
      } else {
        toast.error('Failed to send reply')
      }
    } catch {
      toast.error('Failed to send reply')
    } finally {
      setReplyingTicketId(null)
    }
  }

  // ============ LESSON MANAGEMENT FUNCTIONS ============
  const handleCreateLesson = async () => {
    if (!lessonForm.title || !lessonForm.moduleId) {
      toast.error('Title and module are required')
      return
    }
    setSavingLesson(true)
    try {
      const res = await fetch('/api/admin/lessons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...lessonForm,
          title: lessonForm.title.trim(),
          description: lessonForm.description?.trim() || '',
          videoUrl: lessonForm.videoUrl?.trim() || null,
        }),
      })
      if (res.ok) {
        toast.success('Lesson created successfully')
        setLessonForm({ title: '', description: '', moduleId: '', videoUrl: '', duration: 0 })
        setShowLessonModal(false)
        fetchData()
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'Failed to create lesson')
      }
    } catch {
      toast.error('Failed to create lesson')
    } finally {
      setSavingLesson(false)
    }
  }

  const handleUpdateLesson = async () => {
    if (!selectedLesson) {
      toast.error('No lesson selected')
      return
    }
    if (!lessonForm.title || !lessonForm.moduleId) {
      toast.error('Title and module are required')
      return
    }
    setSavingLesson(true)
    try {
      const res = await fetch(`/api/admin/lessons/${selectedLesson.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...lessonForm,
          title: lessonForm.title.trim(),
          description: lessonForm.description?.trim() || '',
          videoUrl: lessonForm.videoUrl?.trim() || null,
        }),
      })
      if (res.ok) {
        toast.success('Lesson updated successfully')
        setSelectedLesson(null)
        setShowLessonModal(false)
        fetchData()
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'Failed to update lesson')
      }
    } catch {
      toast.error('Failed to update lesson')
    } finally {
      setSavingLesson(false)
    }
  }

  const handleDeleteLesson = async (lessonId: string) => {
    if (!confirm('Delete this lesson? This cannot be undone.')) return
    try {
      const res = await fetch(`/api/admin/lessons/${lessonId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Lesson deleted')
        fetchData()
      }
    } catch {
      toast.error('Failed to delete lesson')
    }
  }

  // ============ QUIZ MANAGEMENT FUNCTIONS ============
  const handleCreateQuiz = async () => {
    if (!quizForm.title || !quizForm.moduleId) {
      toast.error('Title and module are required')
      return
    }
    try {
      const res = await fetch('/api/admin/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quizForm),
      })
      if (res.ok) {
        toast.success('Quiz created successfully')
        setQuizForm({ title: '', description: '', moduleId: '', passingScore: 80 })
        setShowQuizModal(false)
        fetchData()
      }
    } catch {
      toast.error('Failed to create quiz')
    }
  }

  const handleUpdateQuiz = async () => {
    if (!selectedQuiz) return
    try {
      const res = await fetch(`/api/admin/quizzes/${selectedQuiz.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(quizForm),
      })
      if (res.ok) {
        toast.success('Quiz updated successfully')
        setSelectedQuiz(null)
        setShowQuizModal(false)
        fetchData()
      }
    } catch {
      toast.error('Failed to update quiz')
    }
  }

  const handleDeleteQuiz = async (quizId: string) => {
    if (!confirm('Delete this quiz and all its questions? This cannot be undone.')) return
    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Quiz deleted')
        fetchData()
      }
    } catch {
      toast.error('Failed to delete quiz')
    }
  }

  const handleDuplicateQuiz = async (quizId: string) => {
    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}/duplicate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      if (res.ok) {
        toast.success('Quiz duplicated successfully')
        fetchData()
      }
    } catch {
      toast.error('Failed to duplicate quiz')
    }
  }

  // ============ QUESTION MANAGEMENT FUNCTIONS ============
  const handleCreateQuestion = async () => {
    if (!selectedQuiz || !questionForm.question || !questionForm.correctAnswer) {
      toast.error('Question and correct answer are required')
      return
    }
    try {
      const payload = {
        ...questionForm,
        options: questionForm.type === 'TRUE_FALSE' ? ['True', 'False'] : questionForm.options.filter(o => o.trim()),
      }
      const res = await fetch(`/api/admin/quizzes/${selectedQuiz.id}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        toast.success('Question added')
        setQuestionForm({ question: '', type: 'MULTIPLE_CHOICE', options: ['', '', '', ''], correctAnswer: '', explanation: '' })
        setShowQuestionModal(false)
        fetchData()
      }
    } catch {
      toast.error('Failed to add question')
    }
  }

  const handleUpdateQuestion = async () => {
    if (!selectedQuiz || !editingQuestion) return
    try {
      const payload = {
        ...questionForm,
        options: questionForm.type === 'TRUE_FALSE' ? ['True', 'False'] : questionForm.options.filter(o => o.trim()),
      }
      const res = await fetch(`/api/admin/quizzes/${selectedQuiz.id}/questions/${editingQuestion.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.ok) {
        toast.success('Question updated')
        setEditingQuestion(null)
        setShowQuestionModal(false)
        fetchData()
      }
    } catch {
      toast.error('Failed to update question')
    }
  }

  const handleDeleteQuestion = async (quizId: string, questionId: string) => {
    if (!confirm('Delete this question?')) return
    try {
      const res = await fetch(`/api/admin/quizzes/${quizId}/questions/${questionId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Question deleted')
        fetchData()
      }
    } catch {
      toast.error('Failed to delete question')
    }
  }

  const openEditQuestion = (quiz: Quiz, question: Question) => {
    setSelectedQuiz(quiz)
    setEditingQuestion(question)
    setQuestionForm({
      question: question.question,
      type: question.type,
      options: question.type === 'TRUE_FALSE' ? ['', '', '', ''] : [...question.options, '', '', '', ''].slice(0, 4),
      correctAnswer: question.correctAnswer,
      explanation: question.explanation || '',
    })
    setShowQuestionModal(true)
  }

  const handleSendMessage = async () => {
    if (!selectedUser || !messageContent.trim()) return
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUser.id, message: messageContent })
      })
      if (res.ok) {
        toast.success('Message sent successfully')
        setMessageContent('')
        setShowMessageModal(false)
      }
    } catch {
      toast.error('Failed to send message')
    }
  }

  const fetchAnnouncementHistory = async () => {
    setLoadingAnnouncements(true)
    try {
      const res = await fetch('/api/admin/announcements/history')
      if (res.ok) {
        const data = await res.json()
        setAnnouncementHistory(data.announcements || [])
      }
    } catch (error) {
      console.error('Failed to fetch announcements:', error)
    } finally {
      setLoadingAnnouncements(false)
    }
  }

  const handleSendAnnouncement = async () => {
    if (!announcement.title.trim() || !announcement.content.trim()) {
      toast.error('Please fill in all fields')
      return
    }
    setSendingAnnouncement(true)
    try {
      console.log('Sending announcement:', announcement)
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(announcement)
      })
      console.log('Response status:', res.status)
      if (res.ok) {
        toast.success('Announcement sent successfully')
        setAnnouncement({ title: '', content: '', sendToAll: true })
        setShowAnnouncementModal(false)
        fetchAnnouncementHistory()
      } else {
        const data = await res.json().catch(() => ({}))
        console.error('Error response:', data)
        toast.error(data.error || 'Failed to send announcement')
      }
    } catch (error) {
      console.error('Network error:', error)
      toast.error('Failed to send announcement')
    } finally {
      setSendingAnnouncement(false)
    }
  }

  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.price) {
      toast.error('Please fill in all required fields')
      return
    }
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      })
      if (res.ok) {
        toast.success('Product added successfully')
        setNewProduct({ name: '', description: '', price: '', link: '', imageUrl: '' })
        setShowProductModal(false)
      }
    } catch {
      toast.error('Failed to add product')
    }
  }

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingProductImage(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', 'product')

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const data = await response.json()
        setNewProduct({ ...newProduct, imageUrl: data.url })
        toast.success('Image uploaded successfully')
      } else {
        toast.error('Failed to upload image')
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Failed to upload image')
    } finally {
      setUploadingProductImage(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <NavHeader />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  const filteredTickets = supportFilter === 'ALL'
    ? supportTickets
    : supportTickets.filter((t) => t.status === supportFilter)

  const supportFilters: Array<{ value: SupportFilter; label: string }> = [
    { value: 'ALL', label: 'All' },
    { value: 'OPEN', label: 'Open' },
    { value: 'IN_PROGRESS', label: 'In Progress' },
    { value: 'RESOLVED', label: 'Resolved' },
    { value: 'CLOSED', label: 'Closed' },
  ]

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">
              {isFullAdmin ? 'Admin Dashboard' : 'Teaching Assistant Panel'}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Manage course content, students, and view analytics
            </p>
          </div>
          {isFullAdmin && (
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => setShowAnnouncementModal(true)}>
                <Bell className="h-4 w-4 mr-2" />
                <span className="hidden xs:inline">Send</span> Announcement
              </Button>
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => setShowProductModal(true)}>
                <ShoppingBag className="h-4 w-4 mr-2" />
                <span className="hidden xs:inline">Add</span> Product
              </Button>
            </div>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1 p-1 overflow-x-auto">
            <TabsTrigger value="analytics" className="text-xs sm:text-sm">
              <BarChart3 className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
            {isFullAdmin && (
              <>
                <TabsTrigger value="sales" className="text-xs sm:text-sm">
                  <DollarSign className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Sales</span>
                </TabsTrigger>
                <TabsTrigger value="users" className="text-xs sm:text-sm">
                  <Users className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Users</span>
                </TabsTrigger>
                <TabsTrigger value="content" className="text-xs sm:text-sm">
                  <Upload className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Content</span>
                </TabsTrigger>
                <TabsTrigger value="certificates" className="text-xs sm:text-sm">
                  <Award className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Certificates</span>
                </TabsTrigger>
                <TabsTrigger value="referrals" className="text-xs sm:text-sm">
                  <Gift className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Referrals</span>
                </TabsTrigger>
                <TabsTrigger value="portfolios" className="text-xs sm:text-sm">
                  <Briefcase className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Portfolios</span>
                </TabsTrigger>
                <TabsTrigger value="blog" className="text-xs sm:text-sm">
                  <FileText className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Blog</span>
                </TabsTrigger>
                <TabsTrigger value="announcements" className="text-xs sm:text-sm">
                  <Bell className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Announcements</span>
                </TabsTrigger>
                <Link href="/admin/deal-engine">
                  <Button variant="ghost" className="text-xs sm:text-sm h-9 px-3">
                    <Home className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">Deal Engine</span>
                  </Button>
                </Link>
                <MetricsDropdown setActiveTab={setActiveTab} />
              </>
            )}
            {/* Community Dropdown */}
            <CommunityDropdown />
          </TabsList>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.totalStudents || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Completed Lessons</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.completedLessons || 0}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Avg Quiz Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.averageQuizScore || 0}%</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Certificates Issued</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{analytics?.certificates || 0}</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest lesson completions by students</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.recentProgress?.length > 0 ? (
                    analytics.recentProgress.map((item: any, index: number) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                        <div>
                          <p className="font-medium">{item.user.name}</p>
                          <p className="text-sm text-muted-foreground">{item.lesson.title}</p>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {item.completedAt ? new Date(item.completedAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground">No recent activity</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sales Tab */}
          {isFullAdmin && (
            <TabsContent value="sales" className="space-y-6">
              {/* Period Filter */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h2 className="text-xl font-bold">Sales Dashboard</h2>
                <Select value={salesPeriod} onValueChange={(v) => { setSalesPeriod(v as any); }}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="year">This Year</SelectItem>
                    <SelectItem value="all">All Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Sales Summary Cards */}
              <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                <Card className="border-green-500/50 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      Total Revenue
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">
                      ${salesPeriod === 'all' ? DEMO_SALES_STATS.totalRevenue : (salesData?.summary?.totalRevenue || '0.00')}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {salesPeriod === 'all' ? DEMO_SALES_STATS.totalSales : (salesData?.summary?.totalSales || 0)} sales
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-blue-500" />
                      Avg Order Value
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${salesPeriod === 'all' ? DEMO_SALES_STATS.averageOrderValue : (salesData?.summary?.averageOrderValue || '0.00')}
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <MousePointer className="h-4 w-4 text-purple-500" />
                      Button Clicks
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {salesPeriod === 'all' ? DEMO_SALES_STATS.totalButtonClicks : (salesData?.summary?.totalButtonClicks || 0)}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {salesPeriod === 'all' ? DEMO_SALES_STATS.uniqueClickers : (salesData?.summary?.uniqueClickers || 0)} unique visitors
                    </p>
                  </CardContent>
                </Card>
                
                <Card className="border-orange-500/50 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-orange-600" />
                      Conversion Rate
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-orange-600">
                      {salesPeriod === 'all' ? DEMO_SALES_STATS.conversionRate : (salesData?.summary?.conversionRate || '0')}%
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {salesPeriod === 'all' ? DEMO_SALES_STATS.totalAbandoned : (salesData?.summary?.totalAbandoned || 0)} abandoned carts
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Button Click Analytics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MousePointer className="h-5 w-5" />
                    Button Click Analytics
                  </CardTitle>
                  <CardDescription>Which payment buttons are getting the most clicks</CardDescription>
                </CardHeader>
                <CardContent>
                  {(salesPeriod === 'all' ? DEMO_SALES_STATS.topButtons : salesData?.buttonAnalytics?.topButtons)?.length > 0 ? (
                    <div className="space-y-3">
                      {(salesPeriod === 'all' ? DEMO_SALES_STATS.topButtons : salesData.buttonAnalytics.topButtons).map((btn: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Badge variant={idx === 0 ? 'default' : 'secondary'}>{idx + 1}</Badge>
                            <span className="font-medium capitalize">{btn.position.replace(/-/g, ' ')}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold">{btn.clicks}</span>
                            <span className="text-muted-foreground text-sm ml-1">clicks</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No button click data yet</p>
                  )}
                </CardContent>
              </Card>

              {/* Two Column Layout */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* Recent Sales */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-green-500" />
                      Recent Sales
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {(salesPeriod === 'all' ? DEMO_SALES_STATS.recentSales : salesData?.recentSales)?.length > 0 ? (
                      <div className="space-y-3 max-h-[400px] overflow-y-auto">
                        {(salesPeriod === 'all' ? DEMO_SALES_STATS.recentSales : salesData.recentSales).map((sale: any) => (
                          <div key={sale.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium text-sm">{sale.customerName || sale.customerEmail}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(sale.paidAt).toLocaleDateString()} • {sale.utmSource || 'Direct'}
                              </p>
                            </div>
                            <Badge variant="default" className="bg-green-600">
                              ${sale.amount}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">No sales recorded yet</p>
                    )}
                  </CardContent>
                </Card>

                {/* Cart Abandonment / Retargeting */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5 text-orange-500" />
                      Hot Retargeting Leads
                    </CardTitle>
                    <CardDescription>Visitors who clicked but didn't purchase</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {(salesPeriod === 'all' ? DEMO_SALES_STATS.highEngagementAbandonments : salesData?.highEngagementAbandonments)?.length > 0 ? (
                      <div className="space-y-3 max-h-[400px] overflow-y-auto">
                        {(salesPeriod === 'all' ? DEMO_SALES_STATS.highEngagementAbandonments : salesData.highEngagementAbandonments).map((lead: any) => (
                          <div key={lead.id} className="p-3 border rounded-lg space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium truncate">
                                {lead.email || `Visitor ${lead.id.slice(-6)}`}
                              </span>
                              <Badge variant="outline" className="text-xs">
                                {lead.totalButtonClicks} clicks
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                              <span>📍 {lead.lastButtonPosition || 'Unknown'}</span>
                              <span>📱 {lead.deviceType || 'Unknown'}</span>
                              <span>🎯 {lead.maxScrollPercent || 0}% scrolled</span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Last seen: {new Date(lead.lastSeenAt).toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">No abandonment data yet</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Link to dedicated Sales page */}
              <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-600 rounded-full">
                        <BarChart3 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Advanced Sales Analytics</h3>
                        <p className="text-sm text-muted-foreground">
                          View detailed charts, export data, and manage retargeting campaigns
                        </p>
                      </div>
                    </div>
                    <Link href="/admin/sales">
                      <Button>
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View Full Dashboard
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {isFullAdmin && (
            <TabsContent value="users" className="space-y-6">
              {/* Staff Management Card */}
              <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-600 rounded-full">
                        <Shield className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Staff Management</h3>
                        <p className="text-sm text-muted-foreground">
                          Create and manage accounts for instructors, teaching assistants, and admins
                        </p>
                      </div>
                    </div>
                    <Link href="/admin/staff">
                      <Button>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Manage Staff
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Create Student Account Card */}
              <Card className="border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/20">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-green-600 rounded-full">
                        <Users className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">Student Accounts</h3>
                        <p className="text-sm text-muted-foreground">
                          Manually create student accounts and send login credentials via email
                        </p>
                      </div>
                    </div>
                    <Dialog
                      open={showCreateStudentModal}
                      onOpenChange={(open) => {
                        setShowCreateStudentModal(open)
                        if (!open) {
                          setCreatedStudentCredentials(null)
                          setNewStudent({ name: '', email: '', hasPaid: true, sendEmail: true })
                        }
                      }}
                    >
                      <DialogTrigger asChild>
                        <Button className="bg-green-600 hover:bg-green-700">
                          <UserPlus className="h-4 w-4 mr-2" />
                          Create Student
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md">
                        {createdStudentCredentials ? (
                          <>
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2 text-green-600">
                                <Check className="h-5 w-5" />
                                Student Account Created!
                              </DialogTitle>
                              <DialogDescription>
                                Share these credentials with the student. They should change their password after first login.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 space-y-2">
                              <div className="flex justify-between">
                                <span className="text-gray-500">Email:</span>
                                <span className="font-mono">{createdStudentCredentials.email}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-500">Password:</span>
                                <span className="font-mono font-bold text-green-600">{createdStudentCredentials.password}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Login URL:</span>
                                <a href={createdStudentCredentials.loginUrl} className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
                                  Student Login
                                </a>
                              </div>
                            </div>
                            <div className="text-amber-600 text-sm flex items-start gap-2 mt-2">
                              <span>⚠️</span>
                              <span>This password will only be shown once. The student should change it after first login.</span>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                              <Button variant="outline" onClick={copyStudentCredentials}>
                                {studentCopied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                                {studentCopied ? 'Copied!' : 'Copy Credentials'}
                              </Button>
                              <Button onClick={() => setShowCreateStudentModal(false)}>Done</Button>
                            </div>
                          </>
                        ) : (
                          <>
                            <DialogHeader>
                              <DialogTitle>Create Student Account</DialogTitle>
                              <DialogDescription>
                                Create a new student account. A welcome email with login credentials will be sent automatically.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="student-name">Full Name</Label>
                                <Input
                                  id="student-name"
                                  placeholder="John Doe"
                                  value={newStudent.name}
                                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                                />
                              </div>
                              <div>
                                <Label htmlFor="student-email">Email</Label>
                                <Input
                                  id="student-email"
                                  type="email"
                                  placeholder="student@email.com"
                                  value={newStudent.email}
                                  onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                                />
                              </div>
                              <div className="flex items-center gap-4">
                                <label className="flex items-center gap-2 text-sm">
                                  <input
                                    type="checkbox"
                                    checked={newStudent.hasPaid}
                                    onChange={(e) => setNewStudent({ ...newStudent, hasPaid: e.target.checked })}
                                    className="rounded"
                                  />
                                  Mark as paid
                                </label>
                                <label className="flex items-center gap-2 text-sm">
                                  <input
                                    type="checkbox"
                                    checked={newStudent.sendEmail}
                                    onChange={(e) => setNewStudent({ ...newStudent, sendEmail: e.target.checked })}
                                    className="rounded"
                                  />
                                  Send welcome email
                                </label>
                              </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                              <Button variant="outline" onClick={() => setShowCreateStudentModal(false)}>Cancel</Button>
                              <Button onClick={handleCreateStudent} disabled={creatingStudent} className="bg-green-600 hover:bg-green-700">
                                {creatingStudent ? 'Creating...' : 'Create Student'}
                              </Button>
                            </div>
                          </>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>

              {/* Last 5 New Students */}
              <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <UserPlus className="h-5 w-5 text-blue-600" />
                    Recent Students (Last 5)
                  </CardTitle>
                  <CardDescription>Newest student accounts created — assign IDs as needed</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {users.filter(u => u.role === 'STUDENT').slice(0, 5).map((user) => (
                      <div key={user.id} className="flex items-center justify-between py-2 px-3 border rounded-lg bg-white dark:bg-slate-900">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm truncate">{user.name || 'No Name'}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                        <div className="text-right ml-3 flex-shrink-0">
                          {user.serialId ? (
                            <Badge variant="outline" className="font-mono text-xs bg-green-50 text-green-700 border-green-300">
                              <Hash className="h-3 w-3 mr-1" />
                              {user.serialId}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs text-orange-600 border-orange-300">No ID</Badge>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    {users.filter(u => u.role === 'STUDENT').length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">No students found</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* All Users Card */}
              <Card>
                <CardHeader>
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <CardTitle>All Users ({users.length})</CardTitle>
                        <CardDescription>Search by name, email, or serial ID</CardDescription>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => fetchUsers()}
                        disabled={loadingUsers}
                      >
                        <RefreshCw className={`h-4 w-4 mr-1 ${loadingUsers ? 'animate-spin' : ''}`} />
                        Refresh
                      </Button>
                    </div>
                    {/* Search bar */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by name, email, or student ID (e.g. SLCA/A26/00100)..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') fetchUsers(userPeriod, userSearch, userRoleFilter) }}
                        className="pl-9"
                      />
                    </div>
                    {/* Filters row */}
                    <div className="flex flex-wrap gap-2">
                      {/* Period filter */}
                      <Select
                        value={userPeriod}
                        onValueChange={(v) => {
                          const val = v as any
                          setUserPeriod(val)
                          fetchUsers(val, userSearch, userRoleFilter)
                        }}
                      >
                        <SelectTrigger className="w-[150px]">
                          <Calendar className="h-4 w-4 mr-2" />
                          <SelectValue placeholder="Period" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="today">Today</SelectItem>
                          <SelectItem value="week">This Week</SelectItem>
                          <SelectItem value="month">This Month</SelectItem>
                          {userRole === 'ADMIN' && <SelectItem value="year">This Year</SelectItem>}
                          {userRole === 'ADMIN' && <SelectItem value="all">All Time</SelectItem>}
                        </SelectContent>
                      </Select>
                      {/* Role filter */}
                      <Select
                        value={userRoleFilter}
                        onValueChange={(v) => {
                          setUserRoleFilter(v)
                          fetchUsers(userPeriod, userSearch, v)
                        }}
                      >
                        <SelectTrigger className="w-[150px]">
                          <Users className="h-4 w-4 mr-2" />
                          <SelectValue placeholder="Role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Roles</SelectItem>
                          <SelectItem value="STUDENT">Students</SelectItem>
                          <SelectItem value="INSTRUCTOR">Instructors</SelectItem>
                          <SelectItem value="TEACHING_ASSISTANT">TAs</SelectItem>
                          <SelectItem value="ADMIN">Admins</SelectItem>
                        </SelectContent>
                      </Select>
                      {/* Search button */}
                      <Button
                        size="sm"
                        onClick={() => fetchUsers(userPeriod, userSearch, userRoleFilter)}
                        disabled={loadingUsers}
                      >
                        <Search className="h-4 w-4 mr-1" />
                        Search
                      </Button>
                      {/* Clear filters */}
                      {(userSearch || userRoleFilter !== 'all' || userPeriod !== 'all') && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setUserSearch('')
                            setUserRoleFilter('all')
                            setUserPeriod('all')
                            fetchUsers('all', '', 'all')
                          }}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Clear
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {loadingUsers ? (
                    <div className="text-center py-8 text-muted-foreground">Loading users...</div>
                  ) : (
                  <div className="space-y-2 max-h-[600px] overflow-y-auto">
                    {users.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-8">No users found for the selected filters.</p>
                    )}
                    {users.map((user) => (
                      <div key={user.id} className="flex flex-col sm:flex-row sm:items-center justify-between py-3 px-4 border rounded-lg hover:bg-muted/50 transition-colors gap-3">
                        <div 
                          className="flex-1 cursor-pointer min-w-0"
                          onClick={() => { setSelectedUser(user); setShowUserModal(true) }}
                        >
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">{user.name || 'No Name'}</p>
                            {user.serialId && (
                              <Badge variant="outline" className="font-mono text-[10px] flex-shrink-0">
                                {user.serialId}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4">
                          <div className="text-left sm:text-right sm:mr-4">
                            <Badge variant={user.role === 'INSTRUCTOR' || user.role === 'ADMIN' ? 'default' : 'secondary'}>
                              {user.role.toLowerCase().replace('_', ' ')}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {user._count?.progress || 0} lessons completed
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => { setSelectedUser(user); setShowUserModal(true) }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => { setSelectedUser(user); setShowMessageModal(true) }}
                            >
                              <Mail className="h-4 w-4" />
                            </Button>
                            {isAdmin && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleBanUser(user.id)}
                                  className="text-orange-600 hover:text-orange-700"
                                >
                                  <Ban className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {isFullAdmin && (
            <TabsContent value="content" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Content Management</CardTitle>
                  <CardDescription>Manage lessons with videos and quiz questions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Content Sub-tabs */}
                  <div className="flex gap-2 border-b pb-2">
                    <Button
                      variant={contentTab === 'lessons' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setContentTab('lessons')}
                    >
                      <Video className="h-4 w-4 mr-2" />
                      Lessons & Videos
                    </Button>
                    <Button
                      variant={contentTab === 'quizzes' ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setContentTab('quizzes')}
                    >
                      <HelpCircle className="h-4 w-4 mr-2" />
                      Quizzes & Questions
                    </Button>
                  </div>

                  {/* LESSONS TAB */}
                  {contentTab === 'lessons' && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="font-medium">Lessons by Module</h3>
                        <Button onClick={() => { setSelectedLesson(null); setLessonForm({ title: '', description: '', moduleId: '', videoUrl: '', duration: 0 }); setShowLessonModal(true); }}>
                          <Plus className="h-4 w-4 mr-2" />
                          Add Lesson
                        </Button>
                      </div>

                      {modules.map((module) => (
                        <Card key={module.id}>
                          <CardHeader
                            className="cursor-pointer hover:bg-muted/50 py-3"
                            onClick={() => setExpandedModule(expandedModule === module.id ? null : module.id)}
                          >
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-sm font-medium">
                                Chapter {module.chapterNumber}: {module.title}
                              </CardTitle>
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary">{module.lessons.length} lessons</Badge>
                                {expandedModule === module.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                              </div>
                            </div>
                          </CardHeader>
                          {expandedModule === module.id && (
                            <CardContent className="pt-0">
                              <div className="space-y-2">
                                {module.lessons.map((lesson, idx) => (
                                  <div key={lesson.id} className="flex items-center justify-between p-2 border rounded-lg">
                                    <div className="flex items-center gap-3">
                                      <span className="text-xs text-muted-foreground w-6">{idx + 1}.</span>
                                      <div>
                                        <p className="font-medium text-sm">{lesson.title}</p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                          {lesson.videoUrl ? (
                                            <Badge variant="outline" className="text-green-600"><Video className="h-3 w-3 mr-1" />Has Video</Badge>
                                          ) : (
                                            <Badge variant="outline" className="text-amber-600">No Video</Badge>
                                          )}
                                          {lesson.duration && <span>{Math.floor(lesson.duration / 60)}m</span>}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex gap-1">
                                      <Button size="sm" variant="ghost" onClick={() => {
                                        setSelectedLesson(lesson)
                                        setLessonForm({
                                          title: lesson.title,
                                          description: lesson.description || '',
                                          moduleId: module.id,
                                          videoUrl: lesson.videoUrl || '',
                                          duration: lesson.duration || 0
                                        })
                                        setShowLessonModal(true)
                                      }}>
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                      <Button size="sm" variant="ghost" onClick={() => handleDeleteLesson(lesson.id)} className="text-red-600">
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                                {module.lessons.length === 0 && (
                                  <p className="text-sm text-muted-foreground text-center py-4">No lessons in this module</p>
                                )}
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      ))}
                      {modules.length === 0 && <p className="text-center text-muted-foreground py-8">No modules found</p>}
                    </div>
                  )}

                  {/* QUIZZES TAB */}
                  {contentTab === 'quizzes' && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="font-medium">Quizzes ({quizzes.length})</h3>
                        <Button onClick={() => { setSelectedQuiz(null); setQuizForm({ title: '', description: '', moduleId: '', passingScore: 80 }); setShowQuizModal(true); }}>
                          <Plus className="h-4 w-4 mr-2" />
                          Create Quiz
                        </Button>
                      </div>

                      {quizzes.map((quiz) => (
                        <Card key={quiz.id}>
                          <CardHeader
                            className="cursor-pointer hover:bg-muted/50 py-3"
                            onClick={() => setExpandedQuiz(expandedQuiz === quiz.id ? null : quiz.id)}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <CardTitle className="text-sm font-medium">{quiz.title}</CardTitle>
                                <CardDescription className="text-xs">
                                  {quiz.module?.title} • Pass: {quiz.passingScore}% • {quiz._count?.attempts || 0} attempts
                                </CardDescription>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary">{quiz.questions.length} questions</Badge>
                                {expandedQuiz === quiz.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                              </div>
                            </div>
                          </CardHeader>
                          {expandedQuiz === quiz.id && (
                            <CardContent className="pt-0 space-y-3">
                              {/* Quiz Actions */}
                              <div className="flex gap-2 pb-2 border-b">
                                <Button size="sm" variant="outline" onClick={() => {
                                  setSelectedQuiz(quiz)
                                  setQuizForm({
                                    title: quiz.title,
                                    description: quiz.description || '',
                                    moduleId: quiz.moduleId,
                                    passingScore: quiz.passingScore
                                  })
                                  setShowQuizModal(true)
                                }}>
                                  <Edit className="h-4 w-4 mr-1" />Edit Quiz
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => {
                                  setSelectedQuiz(quiz)
                                  setEditingQuestion(null)
                                  setQuestionForm({ question: '', type: 'MULTIPLE_CHOICE', options: ['', '', '', ''], correctAnswer: '', explanation: '' })
                                  setShowQuestionModal(true)
                                }}>
                                  <Plus className="h-4 w-4 mr-1" />Add Question
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => handleDuplicateQuiz(quiz.id)}>
                                  <Copy className="h-4 w-4 mr-1" />Duplicate
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => handleDeleteQuiz(quiz.id)} className="text-red-600 hover:text-red-700">
                                  <Trash2 className="h-4 w-4 mr-1" />Delete
                                </Button>
                              </div>

                              {/* Questions List */}
                              <div className="space-y-2">
                                {quiz.questions.map((q, idx) => (
                                  <div key={q.id} className="p-3 border rounded-lg">
                                    <div className="flex justify-between items-start">
                                      <div className="flex-1">
                                        <p className="font-medium text-sm">
                                          <span className="text-muted-foreground mr-2">Q{idx + 1}.</span>
                                          {q.question}
                                        </p>
                                        <div className="mt-2 space-y-1">
                                          {q.options.map((opt, optIdx) => (
                                            <div key={optIdx} className={`text-xs flex items-center gap-1 ${opt === q.correctAnswer ? 'text-green-600 font-medium' : 'text-muted-foreground'}`}>
                                              {opt === q.correctAnswer ? <Check className="h-3 w-3" /> : <span className="w-3" />}
                                              {opt}
                                            </div>
                                          ))}
                                        </div>
                                        {q.explanation && <p className="text-xs text-blue-600 mt-1">💡 {q.explanation}</p>}
                                      </div>
                                      <div className="flex gap-1 ml-2">
                                        <Button size="sm" variant="ghost" onClick={() => openEditQuestion(quiz, q)}>
                                          <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button size="sm" variant="ghost" onClick={() => handleDeleteQuestion(quiz.id, q.id)} className="text-red-600">
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                {quiz.questions.length === 0 && (
                                  <p className="text-sm text-muted-foreground text-center py-4">No questions yet. Click "Add Question" to get started.</p>
                                )}
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      ))}
                      {quizzes.length === 0 && <p className="text-center text-muted-foreground py-8">No quizzes found. Create your first quiz!</p>}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {isFullAdmin && (
            <>
              <TabsContent value="leaderboard" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="h-5 w-5" />
                      Student Leaderboard
                    </CardTitle>
                    <CardDescription>Top performing students</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {users
                      .sort((a, b) => (b._count?.progress || 0) - (a._count?.progress || 0))
                      .slice(0, 10)
                      .map((user, index) => (
                        <div key={user.id} className="flex items-center gap-4 py-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{user.name || 'Anonymous'}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{user._count?.progress || 0} lessons</p>
                            <p className="text-sm text-muted-foreground">{user._count?.quizAttempts || 0} quizzes</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="certificates" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Certificate Management</CardTitle>
                  <CardDescription>Review and activate student certificates after payment verification</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Manage student certificates, verify payments, and activate certificates for download.
                    </p>
                    <Button 
                      onClick={() => window.location.href = '/admin/certificates'}
                      className="w-full sm:w-auto"
                    >
                      <Award className="h-4 w-4 mr-2" />
                      Open Certificate Dashboard
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="referrals" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Referral System Management</CardTitle>
                  <CardDescription>View and manage the 3-level referral program, track commissions, and process payouts</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Monitor student referrals, view referral trees, track earnings (20%, 10%, 5% commissions), and manage affiliate payouts.
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Button 
                        onClick={() => window.location.href = '/admin/referrals'}
                        className="w-full"
                      >
                        <Gift className="h-4 w-4 mr-2" />
                        Open Referral Dashboard
                      </Button>
                      <Button 
                        onClick={() => window.location.href = '/admin/referrals'}
                        variant="outline"
                        className="w-full"
                      >
                        <Users className="h-4 w-4 mr-2" />
                        View Referral Trees
                      </Button>
                    </div>
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-2xl font-bold text-green-600">20%</div>
                          <div className="text-xs text-muted-foreground">Level 1</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-blue-600">10%</div>
                          <div className="text-xs text-muted-foreground">Level 2</div>
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-purple-600">5%</div>
                          <div className="text-xs text-muted-foreground">Level 3</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="portfolios" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Portfolio Review System</CardTitle>
                  <CardDescription>Review student deal analysis portfolios and provide feedback</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Students submit their real estate deal analysis for review. Provide detailed feedback through conversations, 
                      approve submissions, or request revisions.
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Button 
                        onClick={() => window.location.href = '/admin/portfolios'}
                        className="w-full"
                      >
                        <Briefcase className="h-4 w-4 mr-2" />
                        Review Portfolios
                      </Button>
                      <Button 
                        onClick={() => window.location.href = '/admin/portfolios'}
                        variant="outline"
                        className="w-full"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Pending Reviews
                      </Button>
                    </div>
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <div className="grid grid-cols-4 gap-4 text-center">
                        <div>
                          <div className="text-lg font-bold text-yellow-600">Submitted</div>
                          <div className="text-xs text-muted-foreground">Awaiting Review</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-blue-600">Under Review</div>
                          <div className="text-xs text-muted-foreground">In Progress</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-green-600">Approved</div>
                          <div className="text-xs text-muted-foreground">Completed</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-orange-600">Revision</div>
                          <div className="text-xs text-muted-foreground">Needs Changes</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            </>
          )}

          <TabsContent value="support" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Support Tickets</CardTitle>
                <CardDescription>Receive, triage, and reply to incoming student requests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {supportFilters.map((filter) => (
                    <Button
                      key={filter.value}
                      variant={supportFilter === filter.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSupportFilter(filter.value)}
                    >
                      {filter.label}
                      <Badge variant="secondary" className="ml-2">
                        {filter.value === 'ALL'
                          ? supportTickets.length
                          : supportTickets.filter((t) => t.status === filter.value).length}
                      </Badge>
                    </Button>
                  ))}
                </div>

                {filteredTickets.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No tickets in this view yet</p>
                ) : (
                  <div className="space-y-3">
                    {filteredTickets.map((ticket) => (
                      <div key={ticket.id} className="border rounded-lg p-4 space-y-3 bg-card/30">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-lg break-words">{ticket.subject}</h4>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              From {ticket.user.name || 'Unknown'} • {ticket.user.email}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={supportStatusVariant[ticket.status]}>{ticket.status.replace('_', ' ')}</Badge>
                            <Badge variant="outline">{ticket.category.replace('_', ' ')}</Badge>
                          </div>
                        </div>

                        <p className="text-sm text-muted-foreground whitespace-pre-wrap line-clamp-4">{ticket.description}</p>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span>{new Date(ticket.createdAt).toLocaleString()}</span>
                          <span>{ticket.replies.length} replies</span>
                        </div>

                        {ticket.replies.length > 0 && (
                          <div className="border rounded-md p-3 bg-muted/60 space-y-2">
                            <p className="text-xs font-semibold text-muted-foreground">Recent replies</p>
                            {ticket.replies.slice(-2).map((reply) => (
                              <div key={reply.id} className="text-sm">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                                  <span className="font-medium">{reply.user.name}</span>
                                  {reply.isStaffReply && <Badge variant="secondary">Staff</Badge>}
                                  <span>{new Date(reply.createdAt).toLocaleString()}</span>
                                </div>
                                <p className="whitespace-pre-wrap text-muted-foreground">{reply.message}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-3 items-start">
                          <div className="w-full sm:w-48">
                            <Label className="text-xs">Status</Label>
                            <Select
                              value={ticket.status}
                              disabled={updatingTicketId === ticket.id}
                              onValueChange={(value) => handleUpdateTicketStatus(ticket.id, value as SupportStatus)}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="OPEN">Open</SelectItem>
                                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                <SelectItem value="RESOLVED">Resolved</SelectItem>
                                <SelectItem value="CLOSED">Closed</SelectItem>
                              </SelectContent>
                            </Select>
                            {updatingTicketId === ticket.id && (
                              <p className="text-xs text-muted-foreground mt-1">Updating...</p>
                            )}
                          </div>

                          <div className="flex-1 min-w-[240px] space-y-2">
                            <Label className="text-xs">Reply</Label>
                            <Textarea
                              rows={3}
                              value={replyDrafts[ticket.id] || ''}
                              onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [ticket.id]: e.target.value }))}
                              placeholder="Send a quick reply to the student"
                            />
                            <div className="flex flex-wrap items-center gap-2 justify-between">
                              <Button variant="ghost" size="sm" asChild>
                                <a href={`/support/${ticket.id}`} target="_blank" rel="noreferrer">
                                  View full thread
                                </a>
                              </Button>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setReplyDrafts((prev) => ({ ...prev, [ticket.id]: '' }))}
                                  disabled={!replyDrafts[ticket.id]}
                                >
                                  Clear
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleReplyToTicket(ticket.id)}
                                  disabled={replyingTicketId === ticket.id || !replyDrafts[ticket.id]?.trim()}
                                >
                                  <Send className="h-4 w-4 mr-1" />
                                  {replyingTicketId === ticket.id ? 'Sending...' : 'Send Reply'}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leads Management Tab */}
          <TabsContent value="leads" className="space-y-6">
            <LeadsManagement />
          </TabsContent>

          <TabsContent value="funnel-tracking" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Funnel & Page Tracking Analytics
                </CardTitle>
                <CardDescription>
                  Track landing page visits, email lead capture, sales page conversions, and more
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Access detailed analytics for your marketing funnel including:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  <li>Landing page visits and bounce rates</li>
                  <li>Scroll popup performance and conversions</li>
                  <li>Exit intent popup analytics</li>
                  <li>Email lead capture rates</li>
                  <li>Sales page visits and purchase conversions</li>
                  <li>Device breakdown and traffic sources</li>
                  <li>Daily trends and funnel conversion rates</li>
                </ul>
                <div className="pt-4">
                  <Link href="/admin/analytics">
                    <Button className="w-full sm:w-auto">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Open Full Funnel Analytics Dashboard
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="discussions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Discussion Moderation</CardTitle>
                <CardDescription>Monitor, reply, hide, and delete student discussions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {discussions.length > 0 ? (
                    discussions.map((discussion) => (
                      <div key={discussion.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{discussion.title}</h4>
                              {discussion.isPinned && (
                                <Badge variant="secondary" className="text-xs">Pinned</Badge>
                              )}
                              {discussion.isHidden && (
                                <Badge variant="outline" className="text-xs text-amber-600">Hidden</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                              {discussion.content}
                            </p>
                            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                              <span>By: {discussion.user?.name || 'Anonymous'}</span>
                              <span>{discussion._count?.comments || 0} replies</span>
                              <span>{new Date(discussion.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex gap-1 ml-4">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setReplyingToDiscussion(replyingToDiscussion === discussion.id ? null : discussion.id)}
                              title="Reply"
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => window.open(`/discussions/${discussion.id}`, '_blank')}
                              title="View Full Discussion"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleToggleHideDiscussion(discussion.id, !!discussion.isHidden)}
                              title={discussion.isHidden ? 'Unhide' : 'Hide'}
                            >
                              {discussion.isHidden ? (
                                <Eye className="h-4 w-4" />
                              ) : (
                                <EyeOff className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteDiscussion(discussion.id)}
                              className="text-red-600 hover:text-red-700"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        
                        {/* Inline Reply Form */}
                        {replyingToDiscussion === discussion.id && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="flex gap-2">
                              <Textarea
                                placeholder="Write your reply as admin..."
                                value={replyContent}
                                onChange={(e) => setReplyContent(e.target.value)}
                                className="flex-1 min-h-[80px]"
                              />
                            </div>
                            <div className="flex justify-end gap-2 mt-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setReplyingToDiscussion(null)
                                  setReplyContent('')
                                }}
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleReplyToDiscussion(discussion.id)}
                                disabled={submittingReply || !replyContent.trim()}
                              >
                                {submittingReply ? 'Posting...' : 'Post Reply'}
                              </Button>
                            </div>
                          </div>
                        )}
                        
                        {/* Show contributors */}
                        {discussion.comments && discussion.comments.length > 0 && (
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-xs font-medium text-muted-foreground mb-2">Contributors:</p>
                            <div className="flex flex-wrap gap-1">
                              {Array.from(new Set(discussion.comments.map((c: any) => c.user?.name || 'Anonymous'))).slice(0, 5).map((name: string, idx: number) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {name}
                                </Badge>
                              ))}
                              {discussion.comments.length > 5 && (
                                <Badge variant="outline" className="text-xs">
                                  +{discussion.comments.length - 5} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No discussions yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Blog Management Tab */}
          <TabsContent value="blog" className="space-y-6">
            <AdminBlogManager />
          </TabsContent>

          {/* Announcements History Tab */}
          <TabsContent value="announcements" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Announcement History
                  </CardTitle>
                  <CardDescription>All announcements sent to students</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={fetchAnnouncementHistory} disabled={loadingAnnouncements}>
                    {loadingAnnouncements ? 'Loading...' : 'Refresh'}
                  </Button>
                  <Button size="sm" onClick={() => setShowAnnouncementModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Announcement
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {announcementHistory.length === 0 && !loadingAnnouncements ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Bell className="h-12 w-12 mx-auto mb-4 opacity-30" />
                    <p>No announcements yet.</p>
                    <p className="text-sm mt-1">Click &quot;New Announcement&quot; to send one.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {announcementHistory.map((item: any) => {
                      const isExpanded = expandedAnnouncementId === item.id
                      const dateObj = new Date(item.createdAt)
                      const dateStr = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                      const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                      const title = (item.subject || '').replace(/^📢\s*/, '')
                      return (
                        <div key={item.id} className="border rounded-lg overflow-hidden">
                          <button
                            onClick={() => setExpandedAnnouncementId(isExpanded ? null : item.id)}
                            className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Bell className="h-4 w-4 text-yellow-500 flex-shrink-0" />
                              <div className="min-w-0">
                                <p className="font-semibold truncate">{title}</p>
                                <p className="text-xs text-muted-foreground">{dateStr} at {timeStr} &middot; {item.recipientCount || 0} students</p>
                              </div>
                            </div>
                            {isExpanded ? <ChevronUp className="h-4 w-4 flex-shrink-0" /> : <ChevronDown className="h-4 w-4 flex-shrink-0" />}
                          </button>
                          {isExpanded && (
                            <div className="px-4 pb-4 border-t bg-muted/30">
                              <p className="pt-3 text-sm whitespace-pre-wrap">{item.description || item.content}</p>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Lesson Modal */}
        <Dialog open={showLessonModal} onOpenChange={setShowLessonModal}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{selectedLesson ? 'Edit Lesson' : 'Create New Lesson'}</DialogTitle>
              <DialogDescription>
                {selectedLesson ? 'Update lesson details and video' : 'Add a new lesson to a module'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Lesson Title *</Label>
                <Input
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  placeholder="Enter lesson title"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={lessonForm.description}
                  onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                  placeholder="What will students learn in this lesson?"
                  rows={3}
                />
              </div>
              <div>
                <Label>Module *</Label>
                <Select value={lessonForm.moduleId} onValueChange={(v) => setLessonForm({ ...lessonForm, moduleId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a module" />
                  </SelectTrigger>
                  <SelectContent>
                    {modules.map((m) => (
                      <SelectItem key={m.id} value={m.id}>Ch {m.chapterNumber}: {m.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>YouTube Video URL</Label>
                <Input
                  value={lessonForm.videoUrl}
                  onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                />
                {lessonForm.videoUrl && (
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <Video className="h-3 w-3" /> YouTube link set
                  </p>
                )}
              </div>
              <div>
                <Label>Duration (minutes)</Label>
                <Input
                  type="number"
                  value={lessonForm.duration ? Math.floor(lessonForm.duration / 60) : ''}
                  onChange={(e) => setLessonForm({ ...lessonForm, duration: parseInt(e.target.value || '0') * 60 })}
                  placeholder="e.g., 15"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowLessonModal(false)} disabled={savingLesson}>Cancel</Button>
                <Button onClick={selectedLesson ? handleUpdateLesson : handleCreateLesson} disabled={savingLesson}>
                  {selectedLesson ? 'Update Lesson' : 'Create Lesson'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Quiz Modal */}
        <Dialog open={showQuizModal} onOpenChange={setShowQuizModal}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{selectedQuiz ? 'Edit Quiz' : 'Create New Quiz'}</DialogTitle>
              <DialogDescription>
                {selectedQuiz ? 'Update quiz settings' : 'Create a new quiz for students'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Quiz Title *</Label>
                <Input
                  value={quizForm.title}
                  onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                  placeholder="e.g., Module 1 Assessment"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={quizForm.description}
                  onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })}
                  placeholder="What does this quiz cover?"
                  rows={2}
                />
              </div>
              <div>
                <Label>Module *</Label>
                <Select value={quizForm.moduleId} onValueChange={(v) => setQuizForm({ ...quizForm, moduleId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a module" />
                  </SelectTrigger>
                  <SelectContent>
                    {modules.map((m) => (
                      <SelectItem key={m.id} value={m.id}>Ch {m.chapterNumber}: {m.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Passing Score (%)</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={quizForm.passingScore}
                  onChange={(e) => setQuizForm({ ...quizForm, passingScore: parseInt(e.target.value || '80') })}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowQuizModal(false)}>Cancel</Button>
                <Button onClick={selectedQuiz ? handleUpdateQuiz : handleCreateQuiz}>
                  {selectedQuiz ? 'Update Quiz' : 'Create Quiz'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Question Modal */}
        <Dialog open={showQuestionModal} onOpenChange={setShowQuestionModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingQuestion ? 'Edit Question' : 'Add New Question'}</DialogTitle>
              <DialogDescription>
                {selectedQuiz?.title}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Question *</Label>
                <Textarea
                  value={questionForm.question}
                  onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                  placeholder="Enter the question"
                  rows={2}
                />
              </div>
              <div>
                <Label>Question Type</Label>
                <Select
                  value={questionForm.type}
                  onValueChange={(v: 'MULTIPLE_CHOICE' | 'TRUE_FALSE') => {
                    setQuestionForm({
                      ...questionForm,
                      type: v,
                      options: v === 'TRUE_FALSE' ? ['True', 'False'] : ['', '', '', ''],
                      correctAnswer: ''
                    })
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MULTIPLE_CHOICE">Multiple Choice</SelectItem>
                    <SelectItem value="TRUE_FALSE">True/False</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {questionForm.type === 'MULTIPLE_CHOICE' && (
                <div>
                  <Label>Answer Options (mark correct one)</Label>
                  <div className="space-y-2 mt-2">
                    {questionForm.options.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant={questionForm.correctAnswer === opt && opt ? 'default' : 'outline'}
                          size="sm"
                          className="w-8 h-8 p-0"
                          onClick={() => opt && setQuestionForm({ ...questionForm, correctAnswer: opt })}
                          disabled={!opt}
                        >
                          {questionForm.correctAnswer === opt && opt ? <Check className="h-4 w-4" /> : String.fromCharCode(65 + idx)}
                        </Button>
                        <Input
                          value={opt}
                          onChange={(e) => {
                            const newOptions = [...questionForm.options]
                            const oldValue = newOptions[idx]
                            newOptions[idx] = e.target.value
                            setQuestionForm({
                              ...questionForm,
                              options: newOptions,
                              correctAnswer: questionForm.correctAnswer === oldValue ? e.target.value : questionForm.correctAnswer
                            })
                          }}
                          placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {questionForm.type === 'TRUE_FALSE' && (
                <div>
                  <Label>Correct Answer *</Label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      type="button"
                      variant={questionForm.correctAnswer === 'True' ? 'default' : 'outline'}
                      onClick={() => setQuestionForm({ ...questionForm, correctAnswer: 'True' })}
                    >
                      <Check className="h-4 w-4 mr-1" />True
                    </Button>
                    <Button
                      type="button"
                      variant={questionForm.correctAnswer === 'False' ? 'default' : 'outline'}
                      onClick={() => setQuestionForm({ ...questionForm, correctAnswer: 'False' })}
                    >
                      <X className="h-4 w-4 mr-1" />False
                    </Button>
                  </div>
                </div>
              )}

              <div>
                <Label>Explanation (shown after answering)</Label>
                <Textarea
                  value={questionForm.explanation}
                  onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                  placeholder="Why is this the correct answer?"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setShowQuestionModal(false); setEditingQuestion(null); }}>Cancel</Button>
                <Button onClick={editingQuestion ? handleUpdateQuestion : handleCreateQuestion}>
                  {editingQuestion ? 'Update Question' : 'Add Question'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* User Details Modal */}
        <Dialog open={showUserModal} onOpenChange={setShowUserModal}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>User Profile</DialogTitle>
            </DialogHeader>
            {selectedUser && (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-2xl font-bold text-blue-600">
                      {selectedUser.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{selectedUser.name || 'No Name'}</h3>
                    <p className="text-muted-foreground">{selectedUser.email}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge className="mt-1">{selectedUser.role}</Badge>
                      {selectedUser.serialId && (
                        <Badge variant="outline" className="font-mono text-xs bg-green-50 text-green-700 border-green-300">
                          <Hash className="h-3 w-3 mr-1" />
                          {selectedUser.serialId}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Contact Information */}
                <div className="grid gap-3">
                  {selectedUser.phone && (
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Phone</p>
                        <p className="font-medium text-sm">{selectedUser.phone}</p>
                      </div>
                    </div>
                  )}
                  {selectedUser.address && (
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Address</p>
                        <p className="font-medium text-sm">{selectedUser.address} {selectedUser.zipCode}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Member Since</p>
                      <p className="font-medium text-sm">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-4 text-center">
                      <p className="text-2xl font-bold">{selectedUser._count?.progress || 0}</p>
                      <p className="text-xs text-muted-foreground">Lessons Completed</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4 text-center">
                      <p className="text-2xl font-bold">{selectedUser._count?.quizAttempts || 0}</p>
                      <p className="text-xs text-muted-foreground">Quiz Attempts</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4 text-center">
                      <p className="text-2xl font-bold">{selectedUser._count?.discussions || 0}</p>
                      <p className="text-xs text-muted-foreground">Discussions</p>
                    </CardContent>
                  </Card>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => { setShowUserModal(false); setShowMessageModal(true) }} className="flex-1">
                    <Mail className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                  {isAdmin && (
                    <Button variant="outline" onClick={() => handleBanUser(selectedUser.id)} className="text-orange-600">
                      <Ban className="h-4 w-4 mr-2" />
                      Ban
                    </Button>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Send Message Modal */}
        <Dialog open={showMessageModal} onOpenChange={setShowMessageModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Message to {selectedUser?.name}</DialogTitle>
              <DialogDescription>Send a personal message to this user</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Textarea
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                placeholder="Type your message..."
                rows={5}
              />
              <Button onClick={handleSendMessage} className="w-full">
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Announcement Modal */}
        <Dialog open={showAnnouncementModal} onOpenChange={setShowAnnouncementModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Announcement</DialogTitle>
              <DialogDescription>Send an announcement to all students</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Title</label>
                <Input
                  value={announcement.title}
                  onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
                  placeholder="Announcement title"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Content</label>
                <Textarea
                  value={announcement.content}
                  onChange={(e) => setAnnouncement({ ...announcement, content: e.target.value })}
                  placeholder="Write your announcement..."
                  rows={5}
                />
              </div>
              <Button onClick={handleSendAnnouncement} disabled={sendingAnnouncement} className="w-full">
                <Bell className="h-4 w-4 mr-2" />
                {sendingAnnouncement ? 'Sending...' : 'Send to All Students'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Product Modal */}
        <Dialog open={showProductModal} onOpenChange={setShowProductModal}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
              <DialogDescription>Add a new product for students to purchase</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Product Image</label>
                <div className="border-2 border-dashed rounded-lg p-4 text-center">
                  {newProduct.imageUrl ? (
                    <div className="space-y-2">
                      <div className="relative w-full h-48 rounded-lg overflow-hidden">
                        <img src={newProduct.imageUrl} alt="Product" className="w-full h-full object-cover" />
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setNewProduct({ ...newProduct, imageUrl: '' })}>
                        Remove Image
                      </Button>
                    </div>
                  ) : (
                    <div>
                      <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground mb-2">Upload product image</p>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleProductImageUpload}
                        disabled={uploadingProductImage}
                        className="max-w-[200px] mx-auto"
                      />
                      {uploadingProductImage && <p className="text-xs text-blue-600 mt-2">Uploading...</p>}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Product Name *</label>
                <Input
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="e.g., Section 8 Deal Calculator Pro"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Product description..."
                  rows={3}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Price ($) *</label>
                <Input
                  type="number"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  placeholder="49"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Payment Link</label>
                <Input
                  value={newProduct.link}
                  onChange={(e) => setNewProduct({ ...newProduct, link: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <Button onClick={handleAddProduct} className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
