'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MessageSquare, Plus, Clock, CheckCircle, XCircle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { NavHeader } from '@/components/nav-header'

interface Ticket {
  id: string
  category: string
  subject: string
  description: string
  status: string
  createdAt: string
  user: { name: string; email: string }
  replies: any[]
}

export default function SupportClient() {
  const { data: session } = useSession()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    category: 'OTHER',
    subject: '',
    description: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const userRole = (session?.user as any)?.role
  const isStaff =
    userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

  useEffect(() => {
    fetchTickets()
  }, [])

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/support/tickets')
      if (res.ok) {
        const data = await res.json()
        setTickets(data.tickets)
      }
    } catch (error) {
      console.error('Error fetching tickets:', error)
      toast.error('Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        toast.success('Ticket created successfully!')
        setShowForm(false)
        setFormData({ category: 'OTHER', subject: '', description: '' })
        fetchTickets()
      } else {
        toast.error('Failed to create ticket')
      }
    } catch (error) {
      console.error('Error creating ticket:', error)
      toast.error('An error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: any = {
      OPEN: 'default',
      IN_PROGRESS: 'secondary',
      RESOLVED: 'outline',
      CLOSED: 'destructive',
    }
    return <Badge variant={variants[status] || 'default'}>{status.replace('_', ' ')}</Badge>
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <Clock className="h-4 w-4" />
      case 'RESOLVED':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'CLOSED':
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <MessageSquare className="h-4 w-4" />
    }
  }

  const filterTickets = (status?: string) => {
    if (!status) return tickets
    return tickets.filter((t) => t.status === status)
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <NavHeader />
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <Link href="/dashboard" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold">Support Center</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">
              {isStaff ? 'Manage student support tickets' : 'Get help with your course'}
            </p>
          </div>
          {!isStaff && (
            <Button onClick={() => setShowForm(!showForm)} className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              New Ticket
            </Button>
          )}
        </div>

        {showForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Create Support Ticket</CardTitle>
              <CardDescription>Describe your issue and we'll help you resolve it</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TECHNICAL">Technical Issue</SelectItem>
                      <SelectItem value="COURSE_CONTENT">Course Content</SelectItem>
                      <SelectItem value="BILLING">Billing</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Subject</label>
                  <Input
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Brief description of your issue"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <Textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Please provide details about your issue"
                    rows={5}
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? 'Creating...' : 'Create Ticket'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Tickets ({tickets.length})</TabsTrigger>
          <TabsTrigger value="OPEN">Open ({filterTickets('OPEN').length})</TabsTrigger>
          <TabsTrigger value="IN_PROGRESS">
            In Progress ({filterTickets('IN_PROGRESS').length})
          </TabsTrigger>
          <TabsTrigger value="RESOLVED">Resolved ({filterTickets('RESOLVED').length})</TabsTrigger>
        </TabsList>

          {(['all', 'OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((status) => (
            <TabsContent key={status} value={status} className="space-y-4">
              {filterTickets(status === 'all' ? undefined : status).length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No tickets found
                  </CardContent>
                </Card>
              ) : (
                filterTickets(status === 'all' ? undefined : status).map((ticket) => (
                  <Link key={ticket.id} href={`/support/${ticket.id}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="py-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3 flex-1">
                            {getStatusIcon(ticket.status)}
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg">{ticket.subject}</h3>
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                {ticket.description}
                              </p>
                              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                                {isStaff && (
                                  <span className="font-medium">By: {ticket.user.name}</span>
                                )}
                                <span>Category: {ticket.category.replace('_', ' ')}</span>
                                <span>
                                  {new Date(ticket.createdAt).toLocaleDateString()}
                                </span>
                                <span>{ticket.replies.length} replies</span>
                              </div>
                            </div>
                          </div>
                          <div className="ml-4">{getStatusBadge(ticket.status)}</div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  )
}
