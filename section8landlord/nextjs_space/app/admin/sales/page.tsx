'use client'

import { useEffect, useState } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  ShoppingCart, 
  MousePointer,
  CreditCard,
  Users,
  RefreshCw,
  ArrowLeft,
  Calendar,
  Target,
  Percent,
  BarChart3,
  Mail
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

interface SalesSummary {
  totalSales: number
  totalRevenue: string
  averageOrderValue: string
  totalButtonClicks: number
  uniqueClickers: number
  conversionRate: string
  totalAbandoned: number
  recoveredCount: number
}

interface ButtonAnalytics {
  totalClicks: number
  uniqueClickers: number
  convertedClicks: number
  buttonClicksByPosition: Record<string, number>
  topButtons: { position: string; clicks: number }[]
}

interface Sale {
  id: string
  customerEmail: string
  customerName?: string
  amount: string
  paidAt: string
  utmSource?: string
  priceType?: string
}

interface Abandonment {
  id: string
  email?: string
  lastButtonClicked?: string
  lastButtonPosition?: string
  totalButtonClicks: number
  maxScrollPercent: number
  lastSeenAt: string
  deviceType?: string
  utmSource?: string
}

export default function SalesPage() {
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'year' | 'all'>('month')
  const [summary, setSummary] = useState<SalesSummary | null>(null)
  const [buttonAnalytics, setButtonAnalytics] = useState<ButtonAnalytics | null>(null)
  const [recentSales, setRecentSales] = useState<Sale[]>([])
  const [abandonments, setAbandonments] = useState<Abandonment[]>([])
  const [salesBySource, setSalesBySource] = useState<Record<string, number>>({})
  const [salesByDay, setSalesByDay] = useState<Record<string, { sales: number; revenue: number }>>({})

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/sales?period=${period}`)
      const data = await res.json()
      
      setSummary(data.summary)
      setButtonAnalytics(data.buttonAnalytics)
      setRecentSales(data.recentSales || [])
      setAbandonments(data.highEngagementAbandonments || [])
      setSalesBySource(data.salesBySource || {})
      setSalesByDay(data.salesByDay || {})
    } catch (error) {
      console.error('Failed to fetch sales data:', error)
      toast.error('Failed to load sales data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [period])

  const periodLabel = {
    today: 'Today',
    week: 'This Week',
    month: 'This Month',
    year: 'This Year',
    all: 'All Time'
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Link href="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
                <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-green-500" />
                Sales Analytics
              </h1>
              <p className="text-muted-foreground">Track sales, button clicks, and cart abandonment</p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Select value={period} onValueChange={(v) => setPeriod(v as any)}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Summary Stats */}
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-5 mb-8">
              <Card className="col-span-2 lg:col-span-1 border-green-500/50 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    Revenue
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">${summary?.totalRevenue || '0'}</div>
                  <p className="text-sm text-muted-foreground">{periodLabel[period]}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4 text-blue-500" />
                    Total Sales
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{summary?.totalSales || 0}</div>
                  <p className="text-xs text-muted-foreground">Completed orders</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-purple-500" />
                    Avg Order
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${summary?.averageOrderValue || '0'}</div>
                  <p className="text-xs text-muted-foreground">Per transaction</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <MousePointer className="h-4 w-4 text-orange-500" />
                    Button Clicks
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{summary?.totalButtonClicks || 0}</div>
                  <p className="text-xs text-muted-foreground">{summary?.uniqueClickers || 0} unique</p>
                </CardContent>
              </Card>

              <Card className="border-orange-500/50 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Percent className="h-4 w-4 text-orange-600" />
                    Conversion
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{summary?.conversionRate || '0'}%</div>
                  <p className="text-xs text-muted-foreground">Click to sale</p>
                </CardContent>
              </Card>
            </div>

            {/* Button Click Analytics */}
            <div className="grid gap-6 lg:grid-cols-2 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-purple-500" />
                    Button Performance
                  </CardTitle>
                  <CardDescription>Click distribution across payment buttons</CardDescription>
                </CardHeader>
                <CardContent>
                  {buttonAnalytics?.topButtons && buttonAnalytics.topButtons.length > 0 ? (
                    <div className="space-y-4">
                      {buttonAnalytics.topButtons.map((btn, idx) => {
                        const percentage = buttonAnalytics.totalClicks > 0 
                          ? Math.round((btn.clicks / buttonAnalytics.totalClicks) * 100)
                          : 0
                        return (
                          <div key={idx} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Badge variant={idx === 0 ? 'default' : idx === 1 ? 'secondary' : 'outline'}>
                                  #{idx + 1}
                                </Badge>
                                <span className="font-medium capitalize">{btn.position.replace(/-/g, ' ')}</span>
                              </div>
                              <span className="text-sm">
                                <span className="font-bold">{btn.clicks}</span>
                                <span className="text-muted-foreground ml-1">({percentage}%)</span>
                              </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${idx === 0 ? 'bg-green-500' : idx === 1 ? 'bg-blue-500' : 'bg-purple-500'}`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No button click data yet</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-500" />
                    Sales by Source
                  </CardTitle>
                  <CardDescription>Traffic sources that converted</CardDescription>
                </CardHeader>
                <CardContent>
                  {Object.keys(salesBySource).length > 0 ? (
                    <div className="space-y-3">
                      {Object.entries(salesBySource)
                        .sort((a, b) => b[1] - a[1])
                        .map(([source, count]) => (
                          <div key={source} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <span className="font-medium capitalize">{source}</span>
                            <Badge variant="secondary">{count} sales</Badge>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">No sales data yet</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent Sales Table */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-500" />
                  Recent Sales
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentSales.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Customer</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Source</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentSales.map((sale) => (
                          <TableRow key={sale.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{sale.customerName || 'N/A'}</p>
                                <p className="text-sm text-muted-foreground">{sale.customerEmail}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="default" className="bg-green-600">${sale.amount}</Badge>
                            </TableCell>
                            <TableCell>
                              <span className="capitalize">{sale.utmSource || 'Direct'}</span>
                            </TableCell>
                            <TableCell>
                              {new Date(sale.paidAt).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">No sales recorded yet</p>
                )}
              </CardContent>
            </Card>

            {/* Cart Abandonment / Retargeting Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-orange-500" />
                  Cart Abandonment - Retargeting Leads
                </CardTitle>
                <CardDescription>
                  High-intent visitors who clicked payment buttons but didn't complete purchase
                </CardDescription>
              </CardHeader>
              <CardContent>
                {abandonments.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Visitor</TableHead>
                          <TableHead>Last Button</TableHead>
                          <TableHead>Engagement</TableHead>
                          <TableHead>Device/Source</TableHead>
                          <TableHead>Last Seen</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {abandonments.map((lead) => (
                          <TableRow key={lead.id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {lead.email ? (
                                  <>
                                    <Mail className="h-4 w-4 text-blue-500" />
                                    <span className="font-medium">{lead.email}</span>
                                  </>
                                ) : (
                                  <span className="text-muted-foreground">Anonymous #{lead.id.slice(-6)}</span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">
                                {lead.lastButtonPosition?.replace(/-/g, ' ') || 'Unknown'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <p><span className="font-medium">{lead.totalButtonClicks}</span> clicks</p>
                                <p className="text-muted-foreground">{lead.maxScrollPercent}% scrolled</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <p className="capitalize">{lead.deviceType || 'Unknown'}</p>
                                <p className="text-muted-foreground capitalize">{lead.utmSource || 'Direct'}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm">{new Date(lead.lastSeenAt).toLocaleString()}</span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    No abandonment data yet. Button clicks from the sales page will appear here.
                  </p>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  )
}
