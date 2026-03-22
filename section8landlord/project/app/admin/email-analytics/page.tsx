'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Mail,
  Send,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  MousePointer,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  ArrowLeft,
  Ban,
  BarChart3,
  Activity,
  Clock,
  BellOff,
  FileWarning,
} from 'lucide-react'
import Link from 'next/link'

interface DailyStat {
  date: string
  totalSent: number
  totalDelivered: number
  totalBounced: number
  totalComplaints: number
  totalOpens: number
  uniqueOpens: number
  totalClicks: number
  uniqueClicks: number
  deliveryRate: number
  bounceRate: number
  openRate: number
  clickRate: number
}

interface EmailEvent {
  id: string
  messageId: string
  destination: string
  eventType: string
  subType?: string
  bounceType?: string
  complaintFeedbackType?: string
  subject?: string
  eventTimestamp: string
  createdAt: string
}

interface AnalyticsData {
  period: string
  totals: {
    sent: number
    delivered: number
    bounced: number
    complaints: number
    opens: number
    clicks: number
    rejected: number
  }
  rates: {
    delivery: string
    bounce: string
    complaint: string
    open: string
    click: string
  }
  dailyStats: DailyStat[]
  recentEvents: EmailEvent[]
  eventBreakdown: Record<string, number>
  suppressionStats: {
    bounce: number
    complaint: number
    manual: number
    total: number
  }
}

function getEventBadgeColor(eventType: string) {
  switch (eventType) {
    case 'Send': return 'bg-blue-500'
    case 'Delivery': return 'bg-green-500'
    case 'Bounce': return 'bg-red-500'
    case 'Complaint': return 'bg-orange-500'
    case 'Reject': return 'bg-red-700'
    case 'Open': return 'bg-purple-500'
    case 'Click': return 'bg-indigo-500'
    case 'DeliveryDelay': return 'bg-yellow-500'
    case 'Subscription': return 'bg-cyan-500'
    case 'Rendering Failure': return 'bg-pink-500'
    default: return 'bg-gray-500'
  }
}

function getEventIcon(eventType: string) {
  switch (eventType) {
    case 'Send': return <Send className="w-4 h-4" />
    case 'Delivery': return <CheckCircle className="w-4 h-4" />
    case 'Bounce': return <XCircle className="w-4 h-4" />
    case 'Complaint': return <AlertTriangle className="w-4 h-4" />
    case 'Reject': return <Ban className="w-4 h-4" />
    case 'Open': return <Eye className="w-4 h-4" />
    case 'Click': return <MousePointer className="w-4 h-4" />
    case 'DeliveryDelay': return <Clock className="w-4 h-4" />
    case 'Subscription': return <BellOff className="w-4 h-4" />
    case 'Rendering Failure': return <FileWarning className="w-4 h-4" />
    default: return <Mail className="w-4 h-4" />
  }
}

export default function EmailAnalyticsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [period, setPeriod] = useState('7d')
  const [eventFilter, setEventFilter] = useState<string>('all')
  const [data, setData] = useState<AnalyticsData | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/admin-login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchAnalytics()
    }
  }, [session, period, eventFilter])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ period })
      if (eventFilter && eventFilter !== 'all') params.append('eventType', eventFilter)
      
      const response = await fetch(`/api/admin/email-analytics?${params}`)
      const result = await response.json()
      
      if (result.success) {
        setData(result)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshStats = async () => {
    setRefreshing(true)
    try {
      await fetch('/api/admin/email-analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: new Date().toISOString().split('T')[0] }),
      })
      await fetchAnalytics()
    } catch (error) {
      console.error('Failed to refresh stats:', error)
    } finally {
      setRefreshing(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="text-slate-400 hover:text-white">
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
              <h1 className="text-3xl font-black text-white flex items-center gap-3">
                <Mail className="w-8 h-8 text-yellow-500" />
                Email Analytics
              </h1>
              <p className="text-slate-400 mt-1">Mailtrap delivery metrics and event tracking</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-32 bg-slate-800 border-slate-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              onClick={refreshStats}
              disabled={refreshing}
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Sent</p>
                  <p className="text-2xl font-bold text-white">{data?.totals.sent.toLocaleString() || 0}</p>
                </div>
                <Send className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Delivered</p>
                  <p className="text-2xl font-bold text-green-400">{data?.totals.delivered.toLocaleString() || 0}</p>
                  <p className="text-xs text-slate-500">{data?.rates.delivery}% rate</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Bounced</p>
                  <p className="text-2xl font-bold text-red-400">{data?.totals.bounced.toLocaleString() || 0}</p>
                  <p className="text-xs text-slate-500">{data?.rates.bounce}% rate</p>
                </div>
                <XCircle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Complaints</p>
                  <p className="text-2xl font-bold text-orange-400">{data?.totals.complaints.toLocaleString() || 0}</p>
                  <p className="text-xs text-slate-500">{data?.rates.complaint}%</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Opens</p>
                  <p className="text-2xl font-bold text-purple-400">{data?.totals.opens.toLocaleString() || 0}</p>
                  <p className="text-xs text-slate-500">{data?.rates.open}% rate</p>
                </div>
                <Eye className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Clicks</p>
                  <p className="text-2xl font-bold text-indigo-400">{data?.totals.clicks.toLocaleString() || 0}</p>
                  <p className="text-xs text-slate-500">{data?.rates.click}% rate</p>
                </div>
                <MousePointer className="w-8 h-8 text-indigo-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Event Breakdown */}
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-yellow-500" />
                Event Breakdown
              </CardTitle>
              <CardDescription className="text-slate-400">
                Distribution of email events in the selected period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(data?.eventBreakdown || {}).map(([event, count]) => (
                  <div key={event} className="flex items-center gap-3">
                    <div className={`p-2 rounded ${getEventBadgeColor(event)}`}>
                      {getEventIcon(event)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-white font-medium">{event}</span>
                        <span className="text-slate-400">{count.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getEventBadgeColor(event)}`}
                          style={{
                            width: `${Math.min(100, (count / (data?.totals.sent || 1)) * 100)}%`
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Suppression List Stats */}
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Ban className="w-5 h-5 text-red-500" />
                Suppression List
              </CardTitle>
              <CardDescription className="text-slate-400">
                Emails blocked from receiving messages
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className="text-5xl font-black text-white mb-2">
                  {data?.suppressionStats.total.toLocaleString() || 0}
                </div>
                <p className="text-slate-400">Total Suppressed Emails</p>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-900 rounded-lg p-4 text-center">
                  <XCircle className="w-6 h-6 text-red-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{data?.suppressionStats.bounce || 0}</p>
                  <p className="text-xs text-slate-400">Bounces</p>
                </div>
                <div className="bg-slate-900 rounded-lg p-4 text-center">
                  <AlertTriangle className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{data?.suppressionStats.complaint || 0}</p>
                  <p className="text-xs text-slate-400">Complaints</p>
                </div>
                <div className="bg-slate-900 rounded-lg p-4 text-center">
                  <Ban className="w-6 h-6 text-slate-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{data?.suppressionStats.manual || 0}</p>
                  <p className="text-xs text-slate-400">Manual</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Delivery Health */}
        <Card className="bg-slate-800 border-slate-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-500" />
              Delivery Health
            </CardTitle>
            <CardDescription className="text-slate-400">
              Key metrics for email deliverability (AWS SES recommended thresholds)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              {/* Bounce Rate */}
              <div className="bg-slate-900 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400">Bounce Rate</span>
                  {parseFloat(data?.rates.bounce || '0') > 5 ? (
                    <Badge className="bg-red-500">High Risk</Badge>
                  ) : parseFloat(data?.rates.bounce || '0') > 2 ? (
                    <Badge className="bg-yellow-500">Warning</Badge>
                  ) : (
                    <Badge className="bg-green-500">Healthy</Badge>
                  )}
                </div>
                <div className="text-3xl font-bold text-white">{data?.rates.bounce}%</div>
                <p className="text-xs text-slate-500 mt-1">Target: &lt; 2% (SES may suspend at 5%)</p>
                <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                  <div
                    className={`h-2 rounded-full ${
                      parseFloat(data?.rates.bounce || '0') > 5 ? 'bg-red-500' :
                      parseFloat(data?.rates.bounce || '0') > 2 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(100, parseFloat(data?.rates.bounce || '0') * 10)}%` }}
                  />
                </div>
              </div>

              {/* Complaint Rate */}
              <div className="bg-slate-900 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400">Complaint Rate</span>
                  {parseFloat(data?.rates.complaint || '0') > 0.1 ? (
                    <Badge className="bg-red-500">High Risk</Badge>
                  ) : parseFloat(data?.rates.complaint || '0') > 0.05 ? (
                    <Badge className="bg-yellow-500">Warning</Badge>
                  ) : (
                    <Badge className="bg-green-500">Healthy</Badge>
                  )}
                </div>
                <div className="text-3xl font-bold text-white">{data?.rates.complaint}%</div>
                <p className="text-xs text-slate-500 mt-1">Target: &lt; 0.05% (SES may suspend at 0.1%)</p>
                <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                  <div
                    className={`h-2 rounded-full ${
                      parseFloat(data?.rates.complaint || '0') > 0.1 ? 'bg-red-500' :
                      parseFloat(data?.rates.complaint || '0') > 0.05 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min(100, parseFloat(data?.rates.complaint || '0') * 500)}%` }}
                  />
                </div>
              </div>

              {/* Delivery Rate */}
              <div className="bg-slate-900 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400">Delivery Rate</span>
                  {parseFloat(data?.rates.delivery || '0') < 95 ? (
                    <Badge className="bg-yellow-500">Below Target</Badge>
                  ) : (
                    <Badge className="bg-green-500">Excellent</Badge>
                  )}
                </div>
                <div className="text-3xl font-bold text-white">{data?.rates.delivery}%</div>
                <p className="text-xs text-slate-500 mt-1">Target: &gt; 95%</p>
                <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                  <div
                    className="h-2 rounded-full bg-green-500"
                    style={{ width: `${parseFloat(data?.rates.delivery || '0')}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Events Table */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white">Recent Events</CardTitle>
                <CardDescription className="text-slate-400">
                  Latest email delivery events
                </CardDescription>
              </div>
              <Select value={eventFilter} onValueChange={setEventFilter}>
                <SelectTrigger className="w-48 bg-slate-900 border-slate-700 text-white">
                  <SelectValue placeholder="All Events" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  <SelectItem value="Send">Send</SelectItem>
                  <SelectItem value="Delivery">Delivery</SelectItem>
                  <SelectItem value="Bounce">Bounce</SelectItem>
                  <SelectItem value="Complaint">Complaint</SelectItem>
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="Click">Click</SelectItem>
                  <SelectItem value="Reject">Reject</SelectItem>
                  <SelectItem value="DeliveryDelay">Delivery Delay</SelectItem>
                  <SelectItem value="Subscription">Subscription</SelectItem>
                  <SelectItem value="Rendering Failure">Rendering Failure</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700">
                    <TableHead className="text-slate-400">Event</TableHead>
                    <TableHead className="text-slate-400">Recipient</TableHead>
                    <TableHead className="text-slate-400">Subject</TableHead>
                    <TableHead className="text-slate-400">Details</TableHead>
                    <TableHead className="text-slate-400">Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.recentEvents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-slate-500 py-8">
                        No events found for the selected period
                      </TableCell>
                    </TableRow>
                  ) : (
                    data?.recentEvents.map((event) => (
                      <TableRow key={event.id} className="border-slate-700">
                        <TableCell>
                          <Badge className={`${getEventBadgeColor(event.eventType)} flex items-center gap-1 w-fit`}>
                            {getEventIcon(event.eventType)}
                            {event.eventType}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-white font-mono text-sm">
                          {event.destination.length > 30 
                            ? event.destination.substring(0, 30) + '...'
                            : event.destination}
                        </TableCell>
                        <TableCell className="text-slate-300 max-w-xs truncate">
                          {event.subject || '-'}
                        </TableCell>
                        <TableCell className="text-slate-400 text-sm">
                          {event.bounceType && <span className="text-red-400">{event.bounceType}</span>}
                          {event.complaintFeedbackType && <span className="text-orange-400">{event.complaintFeedbackType}</span>}
                          {event.subType && !event.bounceType && !event.complaintFeedbackType && (
                            <span>{event.subType}</span>
                          )}
                          {!event.subType && !event.bounceType && !event.complaintFeedbackType && '-'}
                        </TableCell>
                        <TableCell className="text-slate-400 text-sm whitespace-nowrap">
                          {new Date(event.eventTimestamp).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
