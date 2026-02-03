'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  XCircle,
  Search,
  Download,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeft,
  LayoutDashboard,
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

interface ReferralStats {
  referralStats: any[]
  earningsStats: any[]
  topReferrers: any[]
}

interface Referral {
  id: string
  referralCode: string
  level: number
  status: string
  referredEmail: string
  referredName: string | null
  paymentAmount: number | null
  paidAt: Date | null
  createdAt: Date
  referrer: {
    id: string
    name: string
    email: string
  }
  referredUser: {
    id: string
    name: string
    email: string
  } | null
  earnings: any[]
}

export default function AdminReferralsPage() {
  const [referrals, setReferrals] = useState<Referral[]>([])
  const [stats, setStats] = useState<ReferralStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState<string | null>(null)

  useEffect(() => {
    fetchReferrals()
  }, [statusFilter])

  const fetchReferrals = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.append('status', statusFilter)

      const response = await fetch(`/api/admin/referrals?${params.toString()}`)
      if (!response.ok) throw new Error('Failed to fetch referrals')

      const data = await response.json()
      setReferrals(data.referrals)
      setStats(data.stats)
    } catch (error) {
      console.error('Error fetching referrals:', error)
      toast.error('Failed to load referrals')
    } finally {
      setLoading(false)
    }
  }

  const viewUserTree = async (userId: string) => {
    setSelectedUser(userId)
    // You can open a modal or navigate to a separate page to show the tree
    window.open(`/admin/referrals/tree?userId=${userId}`, '_blank')
  }

  const filteredReferrals = referrals.filter((ref) => {
    const matchesSearch =
      ref.referrer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.referrer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.referredEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.referredName?.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesSearch
  })

  const totalPaidAmount = stats?.referralStats
    .filter((s) => s.status === 'PAID')
    .reduce((sum, s) => sum + (s._sum.paymentAmount || 0), 0) || 0

  const totalEarnings = stats?.earningsStats
    .reduce((sum, s) => sum + (s._sum.amount || 0), 0) || 0

  const pendingEarnings = stats?.earningsStats
    .filter((s) => s.status === 'PENDING')
    .reduce((sum, s) => sum + (s._sum.amount || 0), 0) || 0

  const paidEarnings = stats?.earningsStats
    .filter((s) => s.status === 'PAID')
    .reduce((sum, s) => sum + (s._sum.amount || 0), 0) || 0

  return (
    <div className="p-8">
      {/* Navigation Links */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/admin">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Admin
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="outline" size="sm">
            <LayoutDashboard className="h-4 w-4 mr-2" />
            Main Dashboard
          </Button>
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Referral System Dashboard</h1>
        <p className="text-muted-foreground">
          Track and manage 3-level referral commissions
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{referrals.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.referralStats.find((s) => s.status === 'PAID')?._count || 0} paid
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalPaidAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From paid referrals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Commissions</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalEarnings.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              ${pendingEarnings.toLocaleString()} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Paid Out</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${paidEarnings.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              To affiliates
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Referrers */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Top Referrers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.topReferrers.slice(0, 10).map((user, index) => (
              <div key={user.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-bold">{user._count.referrals} referrals</div>
                    <div className="text-sm text-muted-foreground">
                      ${user.referralSettings?.totalEarnings?.toLocaleString() || 0} earned
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => viewUserTree(user.id)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Tree
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Referrals Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Referrals</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">Loading referrals...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Referrer</TableHead>
                  <TableHead>Referred</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Earnings</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReferrals.map((ref) => (
                  <TableRow key={ref.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{ref.referrer.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {ref.referrer.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {ref.referredName || ref.referredEmail}
                        </div>
                        {ref.referredUser && (
                          <div className="text-sm text-muted-foreground">
                            Registered ✓
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={ref.level === 1 ? 'default' : ref.level === 2 ? 'secondary' : 'outline'}>
                        Level {ref.level}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          ref.status === 'PAID'
                            ? 'default'
                            : ref.status === 'PENDING'
                            ? 'secondary'
                            : 'destructive'
                        }
                      >
                        {ref.status === 'PAID' && <CheckCircle className="h-3 w-3 mr-1" />}
                        {ref.status === 'PENDING' && <Clock className="h-3 w-3 mr-1" />}
                        {ref.status === 'CANCELLED' && <XCircle className="h-3 w-3 mr-1" />}
                        {ref.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {ref.paymentAmount ? (
                        <div className="font-medium">
                          ${ref.paymentAmount.toLocaleString()}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {ref.earnings.length > 0 ? (
                        <div>
                          {ref.earnings.map((earning: any) => (
                            <div key={earning.id} className="text-sm">
                              <span className="font-medium">
                                ${earning.amount.toFixed(2)}
                              </span>
                              <span className="text-muted-foreground ml-1">
                                ({earning.percentage}%)
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {new Date(ref.createdAt).toLocaleDateString()}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => viewUserTree(ref.referrer.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
