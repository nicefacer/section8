'use client'

import { useState, useEffect } from 'react'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  MousePointer2, 
  Clock, 
  ArrowUpRight,
  Eye,
  UserPlus,
  Mail,
  ShoppingCart,
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
  Calendar,
  AlertCircle,
  Target,
  Percent,
  Timer,
  Scroll,
  X as XIcon,
  Check as CheckIcon,
  ChevronDown,
  ArrowLeft,
  LayoutDashboard,
  Globe,
  MapPin,
  Navigation
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Link from 'next/link'

interface AnalyticsData {
  success: boolean
  period: string
  dateRange: {
    from: string
    to: string
  }
  overview: {
    totalVisits: number
    uniqueVisitors: number
    newVisitors: number
    returningVisitors: number
    bounces: number
    bounceRate: number
    totalTimeOnPage: number
    avgTimeOnPage: number
    avgScrollPercent: number
    scrollMilestones: {
      reached25: number
      reached50: number
      reached75: number
      reached100: number
    }
  }
  dailyStats: Array<{
    date: string
    visits: number
    uniqueVisitors: number
    bounceRate: number
    avgTimeOnPage: number
    avgScrollPercent: number
    scrollPopupShown: number
    scrollPopupConverted: number
    scrollPopupConversionRate: number
    exitPopupShown: number
    exitPopupConverted: number
    exitPopupConversionRate: number
  }>
  funnelData: {
    landingPageVisits: number
    scrollPopupSeen: number
    exitPopupSeen: number
    leadsCapture: number
    emailsConfirmed: number
    salesPageVisits: number
    purchases: number
    landingToLeadRate: number
    leadToSalesRate: number
    salesToPurchaseRate: number
  }
  topSources: Array<{
    source: string
    visits: number
    percentage: number
  }>
  deviceBreakdown: Array<{
    device: string
    visits: number
    percentage: number
  }>
  popupPerformance: {
    scrollPopup: {
      shown: number
      converted: number
      closed: number
      conversionRate: number
    }
    exitPopup: {
      shown: number
      converted: number
      closed: number
      conversionRate: number
    }
    combinedConversions: number
    totalPopupsShown: number
    overallConversionRate: number
  }
  geoBreakdown: {
    countries: Array<{ name: string; visits: number; percentage: number }>
    states: Array<{ name: string; visits: number; percentage: number }>
    cities: Array<{ name: string; visits: number; percentage: number }>
    zipCodes: Array<{ name: string; visits: number; percentage: number }>
    totalWithGeo: number
    totalWithoutGeo: number
  }
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [period, setPeriod] = useState('7days')
  const [pageFilter, setPageFilter] = useState('all')

  const fetchAnalytics = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const params = new URLSearchParams({ period })
      if (pageFilter !== 'all') {
        params.set('pageType', pageFilter)
      }
      
      const response = await fetch(`/api/analytics/stats?${params}`)
      const data = await response.json()
      
      if (data.success) {
        setAnalytics(data)
      } else {
        setError(data.error || 'Failed to load analytics')
      }
    } catch (err) {
      setError('Failed to fetch analytics data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [period, pageFilter])

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs}s`
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    })
  }

  const getDeviceIcon = (device: string) => {
    switch (device.toLowerCase()) {
      case 'desktop': return <Monitor className="w-4 h-4" />
      case 'mobile': return <Smartphone className="w-4 h-4" />
      case 'tablet': return <Tablet className="w-4 h-4" />
      default: return <Monitor className="w-4 h-4" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-500">{error}</p>
          <Button onClick={fetchAnalytics} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Navigation Links */}
      <div className="flex items-center gap-4">
        <Link href="/admin?tab=funnel-tracking">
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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-blue-500" />
            Funnel Analytics
          </h1>
          <p className="text-slate-500 mt-1">
            Track landing page and lead capture performance
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Select value={pageFilter} onValueChange={setPageFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Pages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Pages</SelectItem>
              <SelectItem value="landing">Landing Page</SelectItem>
              <SelectItem value="sales">Sales Page</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Last 7 days" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="icon" onClick={fetchAnalytics}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Visits</CardTitle>
            <Eye className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics?.overview.totalVisits || 0}</div>
            <p className="text-xs text-slate-500 mt-1">
              {analytics?.overview.uniqueVisitors || 0} unique visitors
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Bounce Rate</CardTitle>
            <TrendingDown className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics?.overview.bounceRate || 0}%</div>
            <p className="text-xs text-slate-500 mt-1">
              {analytics?.overview.bounces || 0} bounced visits
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Avg Time on Page</CardTitle>
            <Clock className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{formatTime(analytics?.overview.avgTimeOnPage || 0)}</div>
            <p className="text-xs text-slate-500 mt-1">
              Total: {formatTime(analytics?.overview.totalTimeOnPage || 0)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Avg Scroll Depth</CardTitle>
            <Scroll className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics?.overview.avgScrollPercent || 0}%</div>
            <p className="text-xs text-slate-500 mt-1">
              {analytics?.overview.scrollMilestones?.reached100 || 0} reached bottom
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Funnel & Popup Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversion Funnel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-500" />
              Conversion Funnel
            </CardTitle>
            <CardDescription>Visitor journey through your funnel</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {/* Landing Page Visits */}
              <div className="relative">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Landing Page Visits</span>
                  <span className="text-sm font-bold">{analytics?.funnelData?.landingPageVisits || 0}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div className="bg-blue-500 h-3 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>

              {/* Popup Seen */}
              <div className="relative">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Popups Shown</span>
                  <span className="text-sm font-bold">
                    {(analytics?.funnelData?.scrollPopupSeen || 0) + (analytics?.funnelData?.exitPopupSeen || 0)}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div 
                    className="bg-yellow-500 h-3 rounded-full" 
                    style={{ 
                      width: `${analytics?.funnelData?.landingPageVisits 
                        ? ((analytics.funnelData.scrollPopupSeen + analytics.funnelData.exitPopupSeen) / analytics.funnelData.landingPageVisits * 100) 
                        : 0}%` 
                    }} 
                  />
                </div>
              </div>

              {/* Leads Captured */}
              <div className="relative">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Leads Captured</span>
                  <span className="text-sm font-bold">{analytics?.funnelData?.leadsCapture || 0}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div 
                    className="bg-green-500 h-3 rounded-full" 
                    style={{ 
                      width: `${analytics?.funnelData?.landingPageVisits 
                        ? (analytics.funnelData.leadsCapture / analytics.funnelData.landingPageVisits * 100) 
                        : 0}%` 
                    }} 
                  />
                </div>
                <p className="text-xs text-green-600 mt-1">
                  {analytics?.funnelData?.landingToLeadRate || 0}% conversion rate
                </p>
              </div>

              {/* Emails Confirmed */}
              <div className="relative">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Emails Confirmed</span>
                  <span className="text-sm font-bold">{analytics?.funnelData?.emailsConfirmed || 0}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div 
                    className="bg-purple-500 h-3 rounded-full" 
                    style={{ 
                      width: `${analytics?.funnelData?.leadsCapture 
                        ? (analytics.funnelData.emailsConfirmed / analytics.funnelData.leadsCapture * 100) 
                        : 0}%` 
                    }} 
                  />
                </div>
              </div>

              {/* Sales Page Visits */}
              <div className="relative">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Sales Page Visits</span>
                  <span className="text-sm font-bold">{analytics?.funnelData?.salesPageVisits || 0}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div 
                    className="bg-orange-500 h-3 rounded-full" 
                    style={{ 
                      width: `${analytics?.funnelData?.leadsCapture 
                        ? (analytics.funnelData.salesPageVisits / analytics.funnelData.leadsCapture * 100) 
                        : 0}%` 
                    }} 
                  />
                </div>
              </div>

              {/* Purchases */}
              <div className="relative">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Purchases</span>
                  <span className="text-sm font-bold">{analytics?.funnelData?.purchases || 0}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div 
                    className="bg-emerald-600 h-3 rounded-full" 
                    style={{ 
                      width: `${analytics?.funnelData?.salesPageVisits 
                        ? (analytics.funnelData.purchases / analytics.funnelData.salesPageVisits * 100) 
                        : 0}%` 
                    }} 
                  />
                </div>
                <p className="text-xs text-emerald-600 mt-1">
                  {analytics?.funnelData?.salesToPurchaseRate || 0}% sales conversion
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Popup Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MousePointer2 className="w-5 h-5 text-purple-500" />
              Popup Performance
            </CardTitle>
            <CardDescription>Lead capture popup effectiveness</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Scroll Popup */}
              <div className="p-4 bg-slate-50 rounded-lg dark:bg-slate-800">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Scroll className="w-4 h-4" />
                  Scroll Popup (5% trigger)
                </h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-blue-500">
                      {analytics?.popupPerformance?.scrollPopup?.shown || 0}
                    </p>
                    <p className="text-xs text-slate-500">Shown</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-500">
                      {analytics?.popupPerformance?.scrollPopup?.converted || 0}
                    </p>
                    <p className="text-xs text-slate-500">Converted</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-500">
                      {analytics?.popupPerformance?.scrollPopup?.closed || 0}
                    </p>
                    <p className="text-xs text-slate-500">Closed</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <Percent className="w-4 h-4 text-green-500" />
                  <span className="text-lg font-bold text-green-500">
                    {analytics?.popupPerformance?.scrollPopup?.conversionRate || 0}%
                  </span>
                  <span className="text-sm text-slate-500">conversion rate</span>
                </div>
              </div>

              {/* Exit Intent Popup */}
              <div className="p-4 bg-slate-50 rounded-lg dark:bg-slate-800">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <ArrowUpRight className="w-4 h-4" />
                  Exit Intent Popup
                </h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-blue-500">
                      {analytics?.popupPerformance?.exitPopup?.shown || 0}
                    </p>
                    <p className="text-xs text-slate-500">Shown</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-500">
                      {analytics?.popupPerformance?.exitPopup?.converted || 0}
                    </p>
                    <p className="text-xs text-slate-500">Converted</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-500">
                      {analytics?.popupPerformance?.exitPopup?.closed || 0}
                    </p>
                    <p className="text-xs text-slate-500">Closed</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <Percent className="w-4 h-4 text-green-500" />
                  <span className="text-lg font-bold text-green-500">
                    {analytics?.popupPerformance?.exitPopup?.conversionRate || 0}%
                  </span>
                  <span className="text-sm text-slate-500">conversion rate</span>
                </div>
              </div>

              {/* Combined Stats */}
              <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg dark:from-purple-900/20 dark:to-blue-900/20 border border-purple-200 dark:border-purple-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-300">Combined Conversions</p>
                    <p className="text-3xl font-bold text-purple-600">
                      {analytics?.popupPerformance?.combinedConversions || 0}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-600 dark:text-slate-300">Overall Rate</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {analytics?.popupPerformance?.overallConversionRate || 0}%
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scroll Milestones & Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scroll Depth Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scroll className="w-5 h-5 text-orange-500" />
              Scroll Depth
            </CardTitle>
            <CardDescription>How far visitors scroll</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: '25%', value: analytics?.overview.scrollMilestones?.reached25 || 0 },
                { label: '50%', value: analytics?.overview.scrollMilestones?.reached50 || 0 },
                { label: '75%', value: analytics?.overview.scrollMilestones?.reached75 || 0 },
                { label: '100%', value: analytics?.overview.scrollMilestones?.reached100 || 0 },
              ].map((milestone) => (
                <div key={milestone.label} className="flex items-center gap-3">
                  <span className="w-12 text-sm font-medium">{milestone.label}</span>
                  <div className="flex-1 bg-slate-200 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full transition-all"
                      style={{ 
                        width: `${analytics?.overview.totalVisits 
                          ? (milestone.value / analytics.overview.totalVisits * 100) 
                          : 0}%` 
                      }}
                    />
                  </div>
                  <span className="w-10 text-sm text-right">{milestone.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Device Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="w-5 h-5 text-blue-500" />
              Devices
            </CardTitle>
            <CardDescription>Visitor device types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics?.deviceBreakdown?.map((device) => (
                <div key={device.device} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    {getDeviceIcon(device.device)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium capitalize">{device.device}</span>
                      <span className="text-sm text-slate-500">{device.percentage}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${device.percentage}%` }}
                      />
                    </div>
                  </div>
                  <span className="w-10 text-sm text-right font-medium">{device.visits}</span>
                </div>
              ))}
              {(!analytics?.deviceBreakdown || analytics.deviceBreakdown.length === 0) && (
                <p className="text-sm text-slate-500 text-center py-4">No device data yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Traffic Sources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowUpRight className="w-5 h-5 text-green-500" />
              Traffic Sources
            </CardTitle>
            <CardDescription>Where visitors come from</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics?.topSources?.slice(0, 5).map((source, index) => (
                <div key={source.source} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{source.source}</p>
                    <p className="text-xs text-slate-500">{source.percentage}%</p>
                  </div>
                  <span className="text-sm font-bold">{source.visits}</span>
                </div>
              ))}
              {(!analytics?.topSources || analytics.topSources.length === 0) && (
                <p className="text-sm text-slate-500 text-center py-4">No traffic data yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Geographic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Countries */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-indigo-500" />
              Top Countries
            </CardTitle>
            <CardDescription>Where your visitors are from</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(analytics?.geoBreakdown?.countries?.length ?? 0) > 0 ? (
                analytics!.geoBreakdown.countries.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-xs font-bold text-indigo-600 dark:text-indigo-300">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium truncate">{item.name}</span>
                        <span className="text-sm text-slate-500">{item.percentage}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div
                          className="bg-indigo-500 h-1.5 rounded-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                    <span className="w-10 text-sm text-right font-medium">{item.visits}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 text-center py-4">No geo data yet. Data will appear as new visitors arrive.</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top States */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-rose-500" />
              Top States / Regions
            </CardTitle>
            <CardDescription>State-level breakdown for retargeting</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(analytics?.geoBreakdown?.states?.length ?? 0) > 0 ? (
                analytics!.geoBreakdown.states.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-900 flex items-center justify-center text-xs font-bold text-rose-600 dark:text-rose-300">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium truncate">{item.name}</span>
                        <span className="text-sm text-slate-500">{item.percentage}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div
                          className="bg-rose-500 h-1.5 rounded-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                    <span className="w-10 text-sm text-right font-medium">{item.visits}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 text-center py-4">No state data yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Cities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Navigation className="w-5 h-5 text-teal-500" />
              Top Cities
            </CardTitle>
            <CardDescription>City-level visitor origins</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(analytics?.geoBreakdown?.cities?.length ?? 0) > 0 ? (
                analytics!.geoBreakdown.cities.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-teal-100 dark:bg-teal-900 flex items-center justify-center text-xs font-bold text-teal-600 dark:text-teal-300">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium truncate">{item.name}</span>
                        <span className="text-sm text-slate-500">{item.percentage}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div
                          className="bg-teal-500 h-1.5 rounded-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                    <span className="w-10 text-sm text-right font-medium">{item.visits}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 text-center py-4">No city data yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Zip Code Breakdown */}
      {(analytics?.geoBreakdown?.zipCodes?.length ?? 0) > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-500" />
              Zip Code Breakdown
            </CardTitle>
            <CardDescription>Pinpoint visitor zip codes for hyper-local retargeting</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {analytics!.geoBreakdown.zipCodes.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-700">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-amber-700 dark:text-amber-300 truncate">{item.name}</p>
                  </div>
                  <div className="text-right ml-2 shrink-0">
                    <span className="text-sm font-bold">{item.visits}</span>
                    <span className="text-xs text-slate-500 ml-1">({item.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Daily Stats Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-slate-500" />
            Daily Performance
          </CardTitle>
          <CardDescription>Day-by-day breakdown of metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 text-sm font-medium text-slate-500">Date</th>
                  <th className="text-right p-3 text-sm font-medium text-slate-500">Visits</th>
                  <th className="text-right p-3 text-sm font-medium text-slate-500">Unique</th>
                  <th className="text-right p-3 text-sm font-medium text-slate-500">Bounce</th>
                  <th className="text-right p-3 text-sm font-medium text-slate-500">Avg Time</th>
                  <th className="text-right p-3 text-sm font-medium text-slate-500">Avg Scroll</th>
                  <th className="text-right p-3 text-sm font-medium text-slate-500">Scroll CVR</th>
                  <th className="text-right p-3 text-sm font-medium text-slate-500">Exit CVR</th>
                </tr>
              </thead>
              <tbody>
                {analytics?.dailyStats?.map((day) => (
                  <tr key={day.date} className="border-b hover:bg-slate-50 dark:hover:bg-slate-800">
                    <td className="p-3 text-sm font-medium">{formatDate(day.date)}</td>
                    <td className="p-3 text-sm text-right">{day.visits}</td>
                    <td className="p-3 text-sm text-right">{day.uniqueVisitors}</td>
                    <td className="p-3 text-sm text-right">
                      <span className={day.bounceRate > 50 ? 'text-red-500' : 'text-green-500'}>
                        {day.bounceRate}%
                      </span>
                    </td>
                    <td className="p-3 text-sm text-right">{formatTime(day.avgTimeOnPage)}</td>
                    <td className="p-3 text-sm text-right">{day.avgScrollPercent}%</td>
                    <td className="p-3 text-sm text-right">
                      <span className={day.scrollPopupConversionRate > 0 ? 'text-green-500 font-medium' : ''}>
                        {day.scrollPopupConversionRate}%
                      </span>
                    </td>
                    <td className="p-3 text-sm text-right">
                      <span className={day.exitPopupConversionRate > 0 ? 'text-green-500 font-medium' : ''}>
                        {day.exitPopupConversionRate}%
                      </span>
                    </td>
                  </tr>
                ))}
                {(!analytics?.dailyStats || analytics.dailyStats.length === 0) && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500">
                      No data available for this period
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Visitor Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 dark:border-blue-700">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500 rounded-lg">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400">New Visitors</p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {analytics?.overview.newVisitors || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 dark:border-purple-700">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500 rounded-lg">
                <UserPlus className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-purple-600 dark:text-purple-400">Returning</p>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                  {analytics?.overview.returningVisitors || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 dark:border-green-700">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500 rounded-lg">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-green-600 dark:text-green-400">Leads Captured</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                  {analytics?.funnelData?.leadsCapture || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 border-amber-200 dark:border-amber-700">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500 rounded-lg">
                <ShoppingCart className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm text-amber-600 dark:text-amber-400">Purchases</p>
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                  {analytics?.funnelData?.purchases || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
