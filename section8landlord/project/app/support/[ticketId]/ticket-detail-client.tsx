'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Send } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

export default function TicketDetailClient({ ticketId }: { ticketId: string }) {
  const { data: session } = useSession()
  const [ticket, setTicket] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [replyText, setReplyText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  
  const userRole = (session?.user as any)?.role
  const isStaff =
    userRole === 'INSTRUCTOR' || userRole === 'TEACHING_ASSISTANT' || userRole === 'ADMIN'

  useEffect(() => {
    fetchTicket()
  }, [ticketId])

  const fetchTicket = async () => {
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}`)
      if (res.ok) {
        const data = await res.json()
        setTicket(data.ticket)
      }
    } catch (error) {
      console.error('Error fetching ticket:', error)
      toast.error('Failed to load ticket')
    } finally {
      setLoading(false)
    }
  }

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: replyText }),
      })
      if (res.ok) {
        toast.success('Reply sent successfully!')
        setReplyText('')
        fetchTicket()
      }
    } catch (error) {
      console.error('Error sending reply:', error)
      toast.error('Failed to send reply')
    } finally {
      setSubmitting(false)
    }
  }

  const updateStatus = async (status: string) => {
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        toast.success('Status updated!')
        fetchTicket()
      }
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error('Failed to update status')
    }
  }

  if (loading) return <div className="max-w-4xl mx-auto p-6">Loading...</div>
  if (!ticket) return <div className="max-w-4xl mx-auto p-6">Ticket not found</div>

  return (
    <div className="max-w-4xl mx-auto p-6 select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <Link href="/support">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Tickets
        </Button>
      </Link>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <CardTitle className="text-2xl">{ticket.subject}</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">
                Created by {ticket.user.name} on {new Date(ticket.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="flex gap-2 items-center">
              <Badge>{ticket.category.replace('_', ' ')}</Badge>
              <Badge variant={ticket.status === 'OPEN' ? 'default' : 'secondary'}>
                {ticket.status.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground whitespace-pre-wrap">{ticket.description}</p>
          {isStaff && (
            <div className="mt-4 pt-4 border-t">
              <label className="text-sm font-medium">Update Status:</label>
              <Select value={ticket.status} onValueChange={updateStatus}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OPEN">Open</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="RESOLVED">Resolved</SelectItem>
                  <SelectItem value="CLOSED">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="font-semibold text-lg">Replies ({ticket.replies.length})</h3>
        {ticket.replies.map((reply: any) => (
          <Card key={reply.id}>
            <CardContent className="py-4">
              <div className="flex justify-between items-start mb-2">
                <div className="font-medium">{reply.user.name}</div>
                <div className="flex items-center gap-2">
                  {reply.isStaffReply && <Badge variant="secondary">Staff</Badge>}
                  <span className="text-xs text-muted-foreground">
                    {new Date(reply.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
              <p className="text-muted-foreground whitespace-pre-wrap">{reply.message}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {ticket.status !== 'CLOSED' && (
        <Card className="mt-6">
          <CardContent className="pt-6">
            <form onSubmit={handleReply} className="space-y-4">
              <Textarea
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type your reply..."
                rows={4}
              />
              <Button type="submit" disabled={submitting}>
                <Send className="h-4 w-4 mr-2" />
                {submitting ? 'Sending...' : 'Send Reply'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
