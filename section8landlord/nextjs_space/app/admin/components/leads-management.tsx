'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Users, 
  Mail, 
  Download, 
  Send, 
  Search, 
  RefreshCw,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Smile,
  UserCheck,
  Crown,
  X,
  Sparkles,
  Info
} from 'lucide-react'
import { toast } from 'sonner'

interface Lead {
  id: string
  email: string
  name: string | null
  source: string | null
  leadMagnet: string | null
  isConfirmed: boolean
  unsubscribed: boolean
  createdAt: string
  confirmedAt: string | null
}

interface PaidMember {
  id: string
  email: string
  name: string | null
  role: string
  createdAt: string
}

interface LeadsData {
  leads: Lead[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  stats: {
    total: number
    confirmed: number
    pending: number
    unsubscribed: number
  }
}

interface EmailStats {
  hourly: Record<string, { sent: number; limit: number; remaining: number }>
  daily: Record<string, { sent: number; limit: number; remaining: number }>
}

// Personalization variables
const PERSONALIZATION_VARS = [
  { variable: '{{name}}', description: 'Recipient\'s name', example: 'John' },
  { variable: '{{email}}', description: 'Recipient\'s email', example: 'john@example.com' },
  { variable: '{{first_name}}', description: 'First name only', example: 'John' },
  { variable: '{{date}}', description: 'Current date', example: new Date().toLocaleDateString() },
]

// Emoji categories with emojis
const EMOJI_CATEGORIES = {
  'Smileys': ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😜', '🤪', '😝', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '😮‍💨', '🤥'],
  'Gestures': ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '💪'],
  'Symbols': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '⭐', '🌟', '✨', '💫', '🔥', '💯', '✅', '❌', '❓', '❗', '⚡', '🎉', '🎊', '🏆', '🥇', '🎯', '💰', '💵', '📈', '📊', '🚀'],
  'Objects': ['🏠', '🏡', '🏢', '🏦', '📱', '💻', '📧', '📝', '📚', '📖', '🔑', '🗝️', '🔒', '🔓', '📞', '☎️', '📩', '📬', '📭', '📮', '🗃️', '📋', '📁', '📂', '🗂️', '📆', '📅', '🗒️', '🗓️', '📇', '📈', '📉', '📊', '📌', '📍', '📎', '🖇️', '📐', '📏', '✂️'],
}

export function LeadsManagement() {
  const [leadsData, setLeadsData] = useState<LeadsData | null>(null)
  const [paidMembers, setPaidMembers] = useState<PaidMember[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedLeads, setSelectedLeads] = useState<string[]>([])
  const [selectedPaidMembers, setSelectedPaidMembers] = useState<string[]>([])
  const [emailStats, setEmailStats] = useState<EmailStats | null>(null)
  
  // Email compose state
  const [composeOpen, setComposeOpen] = useState(false)
  const [emailSubject, setEmailSubject] = useState('')
  const [emailContent, setEmailContent] = useState('')
  const [recipientType, setRecipientType] = useState<'subscribers' | 'paid_members'>('subscribers')
  const [recipientFilter, setRecipientFilter] = useState('confirmed')
  const [sending, setSending] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [memberSearch, setMemberSearch] = useState('')
  const [subscriberSearch, setSubscriberSearch] = useState('')
  const [emojiPopoverOpen, setEmojiPopoverOpen] = useState(false)
  const [selectedEmojiCategory, setSelectedEmojiCategory] = useState<string>('Smileys')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    fetchLeads()
    fetchPaidMembers()
    fetchEmailStats()
  }, [])

  useEffect(() => {
    fetchLeads()
  }, [statusFilter, searchQuery, currentPage])

  const fetchLeads = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        search: searchQuery,
        page: currentPage.toString(),
        limit: '25',
      })
      
      const res = await fetch(`/api/admin/leads?${params}`)
      const data = await res.json()
      
      if (data.success) {
        setLeadsData(data)
      } else {
        toast.error(data.error || 'Failed to fetch leads')
      }
    } catch (error) {
      console.error('Error fetching leads:', error)
      toast.error('Failed to fetch leads')
    } finally {
      setLoading(false)
    }
  }

  const fetchEmailStats = async () => {
    try {
      const res = await fetch('/api/admin/leads/bulk-email')
      const data = await res.json()
      if (data.success) {
        setEmailStats(data.stats)
      }
    } catch (error) {
      console.error('Error fetching email stats:', error)
    }
  }

  const fetchPaidMembers = async () => {
    try {
      const res = await fetch('/api/admin/paid-members')
      const data = await res.json()
      if (data.success) {
        setPaidMembers(data.members)
      }
    } catch (error) {
      console.error('Error fetching paid members:', error)
    }
  }

  const insertAtCursor = (text: string) => {
    if (textareaRef.current) {
      const textarea = textareaRef.current
      const start = textarea.selectionStart
      const end = textarea.selectionEnd
      const newContent = emailContent.substring(0, start) + text + emailContent.substring(end)
      setEmailContent(newContent)
      // Set cursor position after inserted text
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + text.length
        textarea.focus()
      }, 0)
    } else {
      setEmailContent(prev => prev + text)
    }
  }

  const insertPersonalization = (variable: string) => {
    insertAtCursor(variable)
  }

  const insertEmoji = (emoji: string) => {
    insertAtCursor(emoji)
  }

  const handleExport = async () => {
    try {
      const exportStatus = statusFilter === 'all' ? 'all' : statusFilter
      window.open(`/api/admin/leads/export?status=${exportStatus}`, '_blank')
      toast.success('Export started - check your downloads')
    } catch (error) {
      toast.error('Failed to export leads')
    }
  }

  const handleSendBulkEmail = async () => {
    if (!emailSubject.trim() || !emailContent.trim()) {
      toast.error('Please enter subject and content')
      return
    }

    const hasSelectedRecipients = recipientType === 'subscribers' 
      ? selectedLeads.length > 0 
      : selectedPaidMembers.length > 0

    setSending(true)
    try {
      const res = await fetch('/api/admin/leads/bulk-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: emailSubject,
          htmlContent: emailContent,
          recipientType,
          recipientFilter: hasSelectedRecipients ? 'selected' : recipientFilter,
          selectedEmails: recipientType === 'subscribers' ? selectedLeads : selectedPaidMembers,
        }),
      })

      const data = await res.json()

      if (data.success) {
        toast.success(`Email sent! ${data.result.sent} delivered, ${data.result.skipped} skipped`)
        setComposeOpen(false)
        setEmailSubject('')
        setEmailContent('')
        setSelectedLeads([])
        setSelectedPaidMembers([])
        fetchEmailStats()
      } else {
        toast.error(data.error || 'Failed to send emails')
      }
    } catch (error) {
      console.error('Error sending bulk email:', error)
      toast.error('Failed to send emails')
    } finally {
      setSending(false)
    }
  }

  const toggleSelectPaidMember = (email: string) => {
    setSelectedPaidMembers(prev => 
      prev.includes(email) 
        ? prev.filter(e => e !== email)
        : [...prev, email]
    )
  }

  const selectAllPaidMembers = () => {
    const emails = filteredPaidMembers.map(m => m.email)
    setSelectedPaidMembers(emails)
  }

  const clearAllPaidMembers = () => {
    setSelectedPaidMembers([])
  }

  // Filter paid members based on search
  const filteredPaidMembers = paidMembers.filter(member =>
    member.email.toLowerCase().includes(memberSearch.toLowerCase()) ||
    (member.name && member.name.toLowerCase().includes(memberSearch.toLowerCase()))
  )

  // Filter leads based on subscriber search (for individual selection in compose)
  const filteredLeadsForCompose = leadsData?.leads.filter(lead =>
    !lead.unsubscribed && (
      lead.email.toLowerCase().includes(subscriberSearch.toLowerCase()) ||
      (lead.name && lead.name.toLowerCase().includes(subscriberSearch.toLowerCase()))
    )
  ) || []

  const toggleSelectLead = (email: string) => {
    setSelectedLeads(prev => 
      prev.includes(email) 
        ? prev.filter(e => e !== email)
        : [...prev, email]
    )
  }

  const toggleSelectAll = () => {
    if (!leadsData) return
    
    const allEmails = leadsData.leads.map(l => l.email)
    if (selectedLeads.length === allEmails.length) {
      setSelectedLeads([])
    } else {
      setSelectedLeads(allEmails)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const getStatusBadge = (lead: Lead) => {
    if (lead.unsubscribed) {
      return <Badge variant="destructive" className="text-xs"><XCircle className="w-3 h-3 mr-1" />Unsubscribed</Badge>
    }
    if (lead.isConfirmed) {
      return <Badge variant="default" className="text-xs bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Confirmed</Badge>
    }
    return <Badge variant="secondary" className="text-xs"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leadsData?.stats.total || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600">Confirmed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{leadsData?.stats.confirmed || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-600">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{leadsData?.stats.pending || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600">Unsubscribed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{leadsData?.stats.unsubscribed || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Email Sending Limits */}
      {emailStats && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Email Sending Limits (Marketing)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-6 text-sm">
              <div>
                <span className="text-muted-foreground">Hourly:</span>{' '}
                <span className="font-medium">{emailStats.hourly.marketing?.sent || 0}</span>
                <span className="text-muted-foreground">/{emailStats.hourly.marketing?.limit || 100}</span>
                <span className="text-green-600 ml-2">({emailStats.hourly.marketing?.remaining || 100} remaining)</span>
              </div>
              <div>
                <span className="text-muted-foreground">Daily:</span>{' '}
                <span className="font-medium">{emailStats.daily.marketing?.sent || 0}</span>
                <span className="text-muted-foreground">/{emailStats.daily.marketing?.limit || 500}</span>
                <span className="text-green-600 ml-2">({emailStats.daily.marketing?.remaining || 500} remaining)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions Bar */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search email or name..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="pl-10 w-[200px]"
                />
              </div>

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1) }}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Leads</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="unsubscribed">Unsubscribed</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="icon" onClick={fetchLeads}>
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>

              <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Send className="h-4 w-4 mr-2" />
                    Send Email
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Compose Email
                    </DialogTitle>
                    <DialogDescription>
                      Send personalized emails to your subscribers or paid members
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 pt-4">
                    {/* Recipient Type Tabs */}
                    <Tabs value={recipientType} onValueChange={(v) => setRecipientType(v as 'subscribers' | 'paid_members')}>
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="subscribers" className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Email Subscribers
                        </TabsTrigger>
                        <TabsTrigger value="paid_members" className="flex items-center gap-2">
                          <Crown className="h-4 w-4" />
                          Paid Members
                        </TabsTrigger>
                      </TabsList>

                      {/* Subscribers Tab */}
                      <TabsContent value="subscribers" className="space-y-3 mt-4">
                        <div className="space-y-2">
                          <Label>Recipients</Label>
                          {selectedLeads.length > 0 ? (
                            <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium flex items-center gap-2">
                                  <UserCheck className="h-4 w-4" />
                                  {selectedLeads.length} subscriber(s) selected
                                </p>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setSelectedLeads([])}
                                >
                                  <X className="h-4 w-4 mr-1" /> Clear
                                </Button>
                              </div>
                              <div className="flex flex-wrap gap-1 mt-2 max-h-[60px] overflow-y-auto">
                                {selectedLeads.slice(0, 5).map(email => (
                                  <Badge key={email} variant="secondary" className="text-xs">
                                    {email}
                                    <button 
                                      className="ml-1 hover:text-destructive"
                                      onClick={() => setSelectedLeads(prev => prev.filter(e => e !== email))}
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </Badge>
                                ))}
                                {selectedLeads.length > 5 && (
                                  <Badge variant="outline" className="text-xs">+{selectedLeads.length - 5} more</Badge>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <Select value={recipientFilter} onValueChange={setRecipientFilter}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="confirmed">
                                    <span className="flex items-center gap-2">
                                      <CheckCircle className="h-4 w-4 text-green-500" />
                                      Confirmed Subscribers ({leadsData?.stats.confirmed || 0})
                                    </span>
                                  </SelectItem>
                                  <SelectItem value="pending">
                                    <span className="flex items-center gap-2">
                                      <Clock className="h-4 w-4 text-yellow-500" />
                                      Unconfirmed Subscribers ({leadsData?.stats.pending || 0})
                                    </span>
                                  </SelectItem>
                                  <SelectItem value="all">
                                    <span className="flex items-center gap-2">
                                      <Users className="h-4 w-4" />
                                      All Non-Unsubscribed ({(leadsData?.stats.confirmed || 0) + (leadsData?.stats.pending || 0)})
                                    </span>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              
                              {/* Individual Selection */}
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button variant="outline" size="sm" className="w-full">
                                    <Search className="h-4 w-4 mr-2" />
                                    Or select individual subscribers...
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80 p-0" align="start">
                                  <div className="p-2 border-b">
                                    <Input
                                      placeholder="Search by email or name..."
                                      value={subscriberSearch}
                                      onChange={(e) => setSubscriberSearch(e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                  <ScrollArea className="h-[200px]">
                                    <div className="p-2 space-y-1">
                                      {filteredLeadsForCompose.map(lead => (
                                        <div 
                                          key={lead.id}
                                          className="flex items-center gap-2 p-2 hover:bg-muted rounded cursor-pointer"
                                          onClick={() => toggleSelectLead(lead.email)}
                                        >
                                          <Checkbox 
                                            checked={selectedLeads.includes(lead.email)}
                                            onChange={() => {}}
                                          />
                                          <div className="flex-1 min-w-0">
                                            <p className="text-sm truncate">{lead.email}</p>
                                            {lead.name && <p className="text-xs text-muted-foreground">{lead.name}</p>}
                                          </div>
                                          {lead.isConfirmed && <CheckCircle className="h-3 w-3 text-green-500" />}
                                        </div>
                                      ))}
                                      {filteredLeadsForCompose.length === 0 && (
                                        <p className="text-sm text-center text-muted-foreground py-4">No subscribers found</p>
                                      )}
                                    </div>
                                  </ScrollArea>
                                </PopoverContent>
                              </Popover>
                            </div>
                          )}
                        </div>
                      </TabsContent>

                      {/* Paid Members Tab */}
                      <TabsContent value="paid_members" className="space-y-3 mt-4">
                        <div className="space-y-2">
                          <Label>Recipients</Label>
                          {selectedPaidMembers.length > 0 ? (
                            <div className="p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium flex items-center gap-2">
                                  <Crown className="h-4 w-4 text-yellow-500" />
                                  {selectedPaidMembers.length} paid member(s) selected
                                </p>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={clearAllPaidMembers}
                                >
                                  <X className="h-4 w-4 mr-1" /> Clear
                                </Button>
                              </div>
                              <div className="flex flex-wrap gap-1 mt-2 max-h-[60px] overflow-y-auto">
                                {selectedPaidMembers.slice(0, 5).map(email => (
                                  <Badge key={email} variant="secondary" className="text-xs bg-yellow-100 dark:bg-yellow-900">
                                    {email}
                                    <button 
                                      className="ml-1 hover:text-destructive"
                                      onClick={() => toggleSelectPaidMember(email)}
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </Badge>
                                ))}
                                {selectedPaidMembers.length > 5 && (
                                  <Badge variant="outline" className="text-xs">+{selectedPaidMembers.length - 5} more</Badge>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <Select value={recipientFilter} onValueChange={setRecipientFilter}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all_paid">
                                    <span className="flex items-center gap-2">
                                      <Crown className="h-4 w-4 text-yellow-500" />
                                      All Paid Members ({paidMembers.length})
                                    </span>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              
                              {/* Individual Paid Member Selection */}
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button variant="outline" size="sm" className="w-full">
                                    <Search className="h-4 w-4 mr-2" />
                                    Or select individual paid members...
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-80 p-0" align="start">
                                  <div className="p-2 border-b">
                                    <Input
                                      placeholder="Search by email or name..."
                                      value={memberSearch}
                                      onChange={(e) => setMemberSearch(e.target.value)}
                                      className="h-8"
                                    />
                                  </div>
                                  <div className="p-2 border-b flex gap-2">
                                    <Button size="sm" variant="outline" onClick={selectAllPaidMembers} className="flex-1">
                                      Select All
                                    </Button>
                                    <Button size="sm" variant="ghost" onClick={clearAllPaidMembers} className="flex-1">
                                      Clear All
                                    </Button>
                                  </div>
                                  <ScrollArea className="h-[200px]">
                                    <div className="p-2 space-y-1">
                                      {filteredPaidMembers.map(member => (
                                        <div 
                                          key={member.id}
                                          className="flex items-center gap-2 p-2 hover:bg-muted rounded cursor-pointer"
                                          onClick={() => toggleSelectPaidMember(member.email)}
                                        >
                                          <Checkbox 
                                            checked={selectedPaidMembers.includes(member.email)}
                                            onChange={() => {}}
                                          />
                                          <div className="flex-1 min-w-0">
                                            <p className="text-sm truncate">{member.email}</p>
                                            {member.name && <p className="text-xs text-muted-foreground">{member.name}</p>}
                                          </div>
                                          <Badge variant="outline" className="text-xs">{member.role}</Badge>
                                        </div>
                                      ))}
                                      {filteredPaidMembers.length === 0 && (
                                        <p className="text-sm text-center text-muted-foreground py-4">No paid members found</p>
                                      )}
                                    </div>
                                  </ScrollArea>
                                </PopoverContent>
                              </Popover>
                            </div>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>

                    {/* Subject */}
                    <div className="space-y-2">
                      <Label>Subject *</Label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter email subject..."
                          value={emailSubject}
                          onChange={(e) => setEmailSubject(e.target.value)}
                          className="flex-1"
                        />
                        {/* Emoji for Subject */}
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" size="icon" title="Add emoji">
                              <Smile className="h-4 w-4" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-64 p-2" align="end">
                            <div className="grid grid-cols-8 gap-1">
                              {EMOJI_CATEGORIES['Symbols'].slice(0, 24).map(emoji => (
                                <button
                                  key={emoji}
                                  className="p-1.5 hover:bg-muted rounded text-lg"
                                  onClick={() => setEmailSubject(prev => prev + emoji)}
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    {/* Personalization & Emoji Toolbar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Email Content (HTML supported) *</Label>
                        <div className="flex gap-2">
                          {/* Personalization Variables */}
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="outline" size="sm" className="h-7 text-xs">
                                <Sparkles className="h-3 w-3 mr-1" />
                                Personalize
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-72 p-2" align="end">
                              <div className="space-y-2">
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Info className="h-3 w-3" />
                                  Click to insert at cursor position
                                </p>
                                {PERSONALIZATION_VARS.map(item => (
                                  <button
                                    key={item.variable}
                                    className="w-full text-left p-2 hover:bg-muted rounded text-sm"
                                    onClick={() => insertPersonalization(item.variable)}
                                  >
                                    <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">{item.variable}</code>
                                    <span className="text-muted-foreground ml-2">→ {item.example}</span>
                                  </button>
                                ))}
                              </div>
                            </PopoverContent>
                          </Popover>

                          {/* Emoji Picker */}
                          <Popover open={emojiPopoverOpen} onOpenChange={setEmojiPopoverOpen}>
                            <PopoverTrigger asChild>
                              <Button variant="outline" size="sm" className="h-7 text-xs">
                                <Smile className="h-3 w-3 mr-1" />
                                Emoji
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80 p-2" align="end">
                              <Tabs value={selectedEmojiCategory} onValueChange={setSelectedEmojiCategory}>
                                <TabsList className="w-full grid grid-cols-4 h-8">
                                  {Object.keys(EMOJI_CATEGORIES).map(category => (
                                    <TabsTrigger key={category} value={category} className="text-xs px-2">
                                      {category === 'Smileys' ? '😀' : category === 'Gestures' ? '👋' : category === 'Symbols' ? '❤️' : '🏠'}
                                    </TabsTrigger>
                                  ))}
                                </TabsList>
                                {Object.entries(EMOJI_CATEGORIES).map(([category, emojis]) => (
                                  <TabsContent key={category} value={category} className="mt-2">
                                    <div className="grid grid-cols-8 gap-1 max-h-[150px] overflow-y-auto">
                                      {emojis.map(emoji => (
                                        <button
                                          key={emoji}
                                          className="p-1.5 hover:bg-muted rounded text-lg"
                                          onClick={() => {
                                            insertEmoji(emoji)
                                            setEmojiPopoverOpen(false)
                                          }}
                                        >
                                          {emoji}
                                        </button>
                                      ))}
                                    </div>
                                  </TabsContent>
                                ))}
                              </Tabs>
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>
                      <Textarea
                        ref={textareaRef}
                        placeholder="<h2>Hello {{name}}! 👋</h2><p>Your personalized message here...</p>"
                        value={emailContent}
                        onChange={(e) => setEmailContent(e.target.value)}
                        rows={10}
                        className="font-mono text-sm"
                      />
                      <p className="text-xs text-muted-foreground">
                        💡 Tip: Use HTML tags like &lt;h2&gt;, &lt;p&gt;, &lt;a href=&quot;...&quot;&gt;, &lt;strong&gt; for formatting.
                        Use personalization variables like <code className="bg-muted px-1 rounded">{'{{name}}'}</code> for dynamic content.
                        Unsubscribe link is automatically added.
                      </p>
                    </div>

                    {/* Preview */}
                    <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="w-full">
                          <Eye className="h-4 w-4 mr-2" />
                          Preview Email
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Email Preview</DialogTitle>
                        </DialogHeader>
                        <div className="border rounded-lg p-4 bg-white dark:bg-gray-900">
                          <p className="text-sm text-muted-foreground mb-2">
                            <strong>Subject:</strong> {emailSubject || '(no subject)'}
                          </p>
                          <hr className="my-2" />
                          <div 
                            className="prose prose-sm max-w-none dark:prose-invert"
                            dangerouslySetInnerHTML={{ 
                              __html: emailContent
                                .replace(/\{\{name\}\}/g, 'John Doe')
                                .replace(/\{\{first_name\}\}/g, 'John')
                                .replace(/\{\{email\}\}/g, 'john@example.com')
                                .replace(/\{\{date\}\}/g, new Date().toLocaleDateString())
                                || '<p>No content</p>' 
                            }}
                          />
                          <hr className="my-4" />
                          <p className="text-xs text-center text-muted-foreground">
                            © {new Date().getFullYear()} Section 8 Landlord Mastery. All rights reserved.<br />
                            <a href="#" className="underline">Unsubscribe from these emails</a>
                          </p>
                        </div>
                      </DialogContent>
                    </Dialog>

                    {/* Rate Limit Warning */}
                    {emailStats && (emailStats.hourly.marketing?.remaining || 0) < 50 && (
                      <div className="flex items-center gap-2 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg text-yellow-800 dark:text-yellow-200">
                        <AlertCircle className="h-4 w-4" />
                        <span className="text-sm">
                          Only {emailStats.hourly.marketing?.remaining || 0} emails remaining this hour
                        </span>
                      </div>
                    )}

                    {/* Send Button */}
                    <Button 
                      onClick={handleSendBulkEmail} 
                      disabled={sending || !emailSubject.trim() || !emailContent.trim()}
                      className="w-full"
                    >
                      {sending ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send Email to {
                            recipientType === 'subscribers' 
                              ? (selectedLeads.length > 0 
                                  ? `${selectedLeads.length} Selected Subscriber(s)` 
                                  : recipientFilter === 'confirmed' 
                                    ? `${leadsData?.stats.confirmed || 0} Confirmed`
                                    : recipientFilter === 'pending'
                                      ? `${leadsData?.stats.pending || 0} Unconfirmed`
                                      : `${(leadsData?.stats.confirmed || 0) + (leadsData?.stats.pending || 0)} All`
                                )
                              : (selectedPaidMembers.length > 0
                                  ? `${selectedPaidMembers.length} Selected Paid Member(s)`
                                  : `${paidMembers.length} Paid Members`
                                )
                          }
                        </>
                      )}
                    </Button>

                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Leads Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Email Leads
            {selectedLeads.length > 0 && (
              <Badge variant="secondary">{selectedLeads.length} selected</Badge>
            )}
          </CardTitle>
          <CardDescription>
            Manage your email subscribers and send marketing campaigns
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : leadsData && leadsData.leads.length > 0 ? (
            <>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={selectedLeads.length === leadsData.leads.length && leadsData.leads.length > 0}
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Signed Up</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leadsData.leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedLeads.includes(lead.email)}
                            onCheckedChange={() => toggleSelectLead(lead.email)}
                            disabled={lead.unsubscribed}
                          />
                        </TableCell>
                        <TableCell className="font-medium">{lead.email}</TableCell>
                        <TableCell>{lead.name || '-'}</TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground">
                            {lead.source || lead.leadMagnet || '-'}
                          </span>
                        </TableCell>
                        <TableCell>{getStatusBadge(lead)}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {formatDate(lead.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {leadsData.pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * 25) + 1} - {Math.min(currentPage * 25, leadsData.pagination.total)} of {leadsData.pagination.total}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="flex items-center px-3 text-sm">
                      Page {currentPage} of {leadsData.pagination.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(leadsData.pagination.totalPages, p + 1))}
                      disabled={currentPage === leadsData.pagination.totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Mail className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No leads found</p>
              <p className="text-sm">Leads from your landing page popups will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
