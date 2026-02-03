'use client'

import { useState, useEffect } from 'react'
import { NavHeader } from '@/components/nav-header'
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
} from '@/components/ui/dialog'
import {
  LifeBuoy,
  Search,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  MessageSquare,
  Send,
  ArrowLeft,
  User,
  Calendar,
  Filter,
  ChevronDown,
  ChevronUp,
  LayoutDashboard
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

type SupportStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
type SupportFilter = 'ALL' | SupportStatus

interface SupportReply {
  id: string
  message: string
  createdAt: string
  user: { name: string; role: string }
}

interface SupportTicket {
  id: string
  subject: string
  description: string
  category: string
  status: SupportStatus
  createdAt: string
  updatedAt: string
  user: { name: string; email: string }
  replies: SupportReply[]
}

const statusConfig = {
  OPEN: { label: 'Open', color: 'bg-yellow-500', icon: AlertCircle },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-blue-500', icon: Clock },
  RESOLVED: { label: 'Resolved', color: 'bg-green-500', icon: CheckCircle2 },
  CLOSED: { label: 'Closed', color: 'bg-gray-500', icon: XCircle },
}

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<SupportFilter>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [replyContent, setReplyContent] = useState('')
  const [sending, setSending] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [expandedTickets, setExpandedTickets] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchTickets()
  }, [])

  const fetchTickets = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/support/tickets')
      const data = await res.json()
      if (data.tickets) {
        setTickets(data.tickets)
      }
    } catch (error) {
      console.error('Error fetching tickets:', error)
      toast.error('Failed to load support tickets')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (ticketId: string, newStatus: SupportStatus) => {
    setUpdatingStatus(true)
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      
      if (res.ok) {
        toast.success(`Ticket status updated to ${statusConfig[newStatus].label}`)
        fetchTickets()
        if (selectedTicket?.id === ticketId) {
          setSelectedTicket(prev => prev ? { ...prev, status: newStatus } : null)
        }
      } else {
        toast.error('Failed to update status')
      }
    } catch (error) {
      toast.error('Failed to update status')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleSendReply = async () => {
    if (!selectedTicket || !replyContent.trim()) return
    
    setSending(true)
    try {
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: replyContent }),
      })
      
      if (res.ok) {
        toast.success('Reply sent successfully')
        setReplyContent('')
        fetchTickets()
        // Update selected ticket with new reply
        const data = await res.json()
        if (data.reply) {
          setSelectedTicket(prev => prev ? {
            ...prev,
            replies: [...prev.replies, data.reply]
          } : null)
        }
      } else {
        toast.error('Failed to send reply')
      }
    } catch (error) {
      toast.error('Failed to send reply')
    } finally {
      setSending(false)
    }
  }

  const toggleExpand = (ticketId: string) => {
    setExpandedTickets(prev => {
      const newSet = new Set(prev)
      if (newSet.has(ticketId)) {
        newSet.delete(ticketId)
      } else {
        newSet.add(ticketId)
      }
      return newSet
    })
  }

  const filteredTickets = tickets.filter(ticket => {
    const matchesFilter = filter === 'ALL' || ticket.status === filter
    const matchesSearch = searchQuery === '' || 
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.user.email.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'OPEN').length,
    inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
    resolved: tickets.filter(t => t.status === 'RESOLVED').length,
    closed: tickets.filter(t => t.status === 'CLOSED').length,
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Navigation */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <Link href="/admin">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Admin
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Main Dashboard
            </Button>
          </Link>
        </div>

        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2 sm:gap-3">
            <LifeBuoy className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500" />
            Support Tickets
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">
            Manage and respond to student support requests
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 sm:gap-4">
          <Card className="cursor-pointer hover:border-primary" onClick={() => setFilter('ALL')}>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">Total Tickets</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-yellow-500" onClick={() => setFilter('OPEN')}>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-yellow-600">{stats.open}</div>
              <p className="text-xs text-muted-foreground">Open</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-blue-500" onClick={() => setFilter('IN_PROGRESS')}>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-green-500" onClick={() => setFilter('RESOLVED')}>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
              <p className="text-xs text-muted-foreground">Resolved</p>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-gray-500" onClick={() => setFilter('CLOSED')}>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-gray-600">{stats.closed}</div>
              <p className="text-xs text-muted-foreground">Closed</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 sm:items-center sm:justify-between">
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tickets..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-full sm:w-[250px]"
                  />
                </div>
                <Select value={filter} onValueChange={(v) => setFilter(v as SupportFilter)}>
                  <SelectTrigger className="w-full sm:w-[150px]">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Tickets</SelectItem>
                    <SelectItem value="OPEN">Open</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                    <SelectItem value="CLOSED">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" onClick={fetchTickets} disabled={loading} className="w-full sm:w-auto">
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tickets List */}
        <Card>
          <CardHeader>
            <CardTitle>Tickets ({filteredTickets.length})</CardTitle>
            <CardDescription>Click on a ticket to view details and reply</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <LifeBuoy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No tickets found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTickets.map((ticket) => {
                  const StatusIcon = statusConfig[ticket.status].icon
                  const isExpanded = expandedTickets.has(ticket.id)
                  
                  return (
                    <div key={ticket.id} className="border rounded-lg overflow-hidden">
                      {/* Ticket Header */}
                      <div 
                        className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => toggleExpand(ticket.id)}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge className={`${statusConfig[ticket.status].color} text-white text-xs`}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {statusConfig[ticket.status].label}
                              </Badge>
                              <Badge variant="outline" className="text-xs">{ticket.category}</Badge>
                              {ticket.replies.length > 0 && (
                                <Badge variant="secondary" className="text-xs">
                                  <MessageSquare className="h-3 w-3 mr-1" />
                                  {ticket.replies.length} replies
                                </Badge>
                              )}
                            </div>
                            <h4 className="font-semibold truncate">{ticket.subject}</h4>
                            <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {ticket.user.name}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatDate(ticket.createdAt)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Select 
                              value={ticket.status} 
                              onValueChange={(v) => handleStatusChange(ticket.id, v as SupportStatus)}
                            >
                              <SelectTrigger className="w-[130px] h-8 text-xs" onClick={(e) => e.stopPropagation()}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="OPEN">Open</SelectItem>
                                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                <SelectItem value="RESOLVED">Resolved</SelectItem>
                                <SelectItem value="CLOSED">Closed</SelectItem>
                              </SelectContent>
                            </Select>
                            {isExpanded ? (
                              <ChevronUp className="h-5 w-5 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="h-5 w-5 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Expanded Content */}
                      {isExpanded && (
                        <div className="border-t bg-muted/30 p-4 space-y-4">
                          {/* Original Message */}
                          <div>
                            <Label className="text-xs text-muted-foreground">Original Message</Label>
                            <div className="mt-1 p-3 bg-background rounded-lg">
                              <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
                            </div>
                          </div>

                          {/* Replies */}
                          {ticket.replies.length > 0 && (
                            <div>
                              <Label className="text-xs text-muted-foreground">Conversation</Label>
                              <div className="mt-1 space-y-2">
                                {ticket.replies.map((reply) => (
                                  <div 
                                    key={reply.id} 
                                    className={`p-3 rounded-lg ${
                                      reply.user.role === 'STUDENT' 
                                        ? 'bg-background ml-0 mr-8' 
                                        : 'bg-blue-50 dark:bg-blue-950 ml-8 mr-0'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-xs font-medium">
                                        {reply.user.name}
                                        {reply.user.role !== 'STUDENT' && (
                                          <Badge variant="outline" className="ml-2 text-xs">Staff</Badge>
                                        )}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                        {formatDate(reply.createdAt)}
                                      </span>
                                    </div>
                                    <p className="text-sm whitespace-pre-wrap">{reply.message}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Reply Form */}
                          <div className="pt-2">
                            <Label className="text-xs text-muted-foreground">Reply</Label>
                            <div className="mt-1 flex gap-2">
                              <Textarea
                                placeholder="Type your response..."
                                value={selectedTicket?.id === ticket.id ? replyContent : ''}
                                onChange={(e) => {
                                  setSelectedTicket(ticket)
                                  setReplyContent(e.target.value)
                                }}
                                onFocus={() => setSelectedTicket(ticket)}
                                rows={3}
                                className="flex-1"
                              />
                            </div>
                            <div className="flex justify-end mt-2">
                              <Button 
                                onClick={handleSendReply}
                                disabled={sending || !replyContent.trim() || selectedTicket?.id !== ticket.id}
                                size="sm"
                              >
                                {sending ? (
                                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                ) : (
                                  <Send className="h-4 w-4 mr-2" />
                                )}
                                Send Reply
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
