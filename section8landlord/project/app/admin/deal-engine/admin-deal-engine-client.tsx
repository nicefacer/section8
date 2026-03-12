'use client'

import { useState, useEffect, useCallback } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import {
  Plus, Trash2, Edit, BarChart3, Home, Search, Users as UsersIcon,
  Bookmark, TrendingUp, Loader2, ChevronLeft, ChevronRight,
  Building2, Bed, Bath, Ruler, Calendar, DollarSign, MapPin,
  Eye, RefreshCw, ArrowLeft
} from 'lucide-react'
import Link from 'next/link'
import {
  DealEngineProperty, DealGrade, DEAL_GRADE_THRESHOLDS, US_STATES
} from '@/lib/deal-engine-types'
import { formatCurrency, formatPercent } from '@/lib/deal-engine-calculations'

function GradeBadge({ grade }: { grade: DealGrade }) {
  const config = DEAL_GRADE_THRESHOLDS[grade]
  return (
    <Badge className="text-white font-bold px-2 py-0.5" style={{ backgroundColor: config.color }}>
      {grade}
    </Badge>
  )
}

interface AdminAnalytics {
  totalProperties: number
  activeProperties: number
  totalSavedDeals: number
  totalSearches: number
  savedCounts: Record<string, number>
}

interface SearchLogEntry {
  id: string
  userId: string
  searchCriteria: Record<string, string>
  resultsCount: number
  createdAt: string
  user?: { name: string; email: string }
}

export default function AdminDealEngineClient() {
  const [properties, setProperties] = useState<DealEngineProperty[]>([])
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null)
  const [recentSearches, setRecentSearches] = useState<SearchLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(0)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProperty, setEditingProperty] = useState<DealEngineProperty | null>(null)
  const [activeTab, setActiveTab] = useState('overview')

  const fetchData = useCallback(async (pageNum = 1) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/deal-engine?page=${pageNum}&limit=20`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setProperties(data.properties || [])
      setAnalytics(data.analytics || null)
      setRecentSearches(data.recentSearches || [])
      setTotal(data.total || 0)
      setPage(data.page || 1)
      setPages(data.pages || 0)
    } catch {
      toast.error('Failed to load deal engine data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleDeleteProperty = async (id: string) => {
    if (!confirm('Delete this property? This will also remove saved deals for this property.')) return
    try {
      const res = await fetch(`/api/admin/deal-engine?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setProperties(prev => prev.filter(p => p.id !== id))
      toast.success('Property deleted')
    } catch {
      toast.error('Failed to delete property')
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Home className="h-6 w-6 text-blue-600" /> Deal Engine Management
              </h1>
              <p className="text-sm text-muted-foreground">Manage property listings and monitor student activity</p>
            </div>
          </div>
          <Button onClick={() => { setEditingProperty(null); setShowAddModal(true) }}>
            <Plus className="h-4 w-4 mr-2" /> Add Property
          </Button>
        </div>

        {/* Analytics Cards */}
        {analytics && (
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Properties</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics.totalProperties}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Listings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{analytics.activeProperties}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Saved by Students</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{analytics.totalSavedDeals}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Searches</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{analytics.totalSearches}</div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview"><BarChart3 className="h-4 w-4 mr-2" /> Overview</TabsTrigger>
            <TabsTrigger value="properties"><Building2 className="h-4 w-4 mr-2" /> Properties</TabsTrigger>
            <TabsTrigger value="activity"><UsersIcon className="h-4 w-4 mr-2" /> Activity</TabsTrigger>
          </TabsList>

          {/* OVERVIEW TAB */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Recent Properties */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Properties</CardTitle>
                  <CardDescription>Latest listings added to the Deal Engine</CardDescription>
                </CardHeader>
                <CardContent>
                  {properties.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">No properties yet. Add your first listing!</p>
                  ) : (
                    <div className="space-y-3">
                      {properties.slice(0, 5).map(prop => (
                        <div key={prop.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm truncate">{prop.address.street}</p>
                            <p className="text-xs text-muted-foreground">
                              {prop.address.city}, {prop.address.state} · {formatCurrency(prop.listPrice)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 ml-3">
                            <Badge variant={prop.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                              {prop.status}
                            </Badge>
                            {prop.calculatedMetrics?.dealGrade && (
                              <GradeBadge grade={prop.calculatedMetrics.dealGrade} />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Searches */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Student Searches</CardTitle>
                  <CardDescription>What students are looking for</CardDescription>
                </CardHeader>
                <CardContent>
                  {recentSearches.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">No searches yet</p>
                  ) : (
                    <div className="space-y-3">
                      {recentSearches.slice(0, 8).map(search => (
                        <div key={search.id} className="flex items-center justify-between p-2 border-b last:border-0">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">
                              {search.user?.name || search.user?.email || 'Unknown user'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {Object.entries(search.searchCriteria || {})
                                .filter(([k]) => k !== 'page' && k !== 'limit')
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(', ') || 'All properties'
                              }
                            </p>
                          </div>
                          <div className="text-right ml-3">
                            <Badge variant="outline" className="text-xs">{search.resultsCount} results</Badge>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {new Date(search.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Deal Grade Distribution */}
            {properties.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Deal Grade Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-5 gap-4">
                    {(['A+', 'A', 'B', 'C', 'D'] as DealGrade[]).map(grade => {
                      const count = properties.filter(p => p.calculatedMetrics?.dealGrade === grade).length
                      const threshold = DEAL_GRADE_THRESHOLDS[grade]
                      return (
                        <div key={grade} className="text-center p-4 rounded-lg border">
                          <div className="text-3xl font-bold" style={{ color: threshold.color }}>{count}</div>
                          <GradeBadge grade={grade} />
                          <p className="text-xs text-muted-foreground mt-1">CoC ≥{threshold.cashOnCash}%</p>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* PROPERTIES TAB */}
          <TabsContent value="properties" className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{total} properties total</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => fetchData(page)} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} /> Refresh
                </Button>
                <Button size="sm" onClick={() => { setEditingProperty(null); setShowAddModal(true) }}>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              </div>
            ) : properties.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-1">No properties yet</h3>
                  <p className="text-muted-foreground mb-4">Add property listings for students to discover.</p>
                  <Button onClick={() => setShowAddModal(true)}>
                    <Plus className="h-4 w-4 mr-2" /> Add First Property
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Table view */}
                <div className="border rounded-lg overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-3 font-medium">Address</th>
                        <th className="text-left p-3 font-medium">Price</th>
                        <th className="text-left p-3 font-medium">Beds/Baths</th>
                        <th className="text-left p-3 font-medium">Type</th>
                        <th className="text-left p-3 font-medium">Section 8</th>
                        <th className="text-left p-3 font-medium">Grade</th>
                        <th className="text-left p-3 font-medium">Cash Flow</th>
                        <th className="text-left p-3 font-medium">Status</th>
                        <th className="text-left p-3 font-medium">Saves</th>
                        <th className="text-right p-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {properties.map(prop => (
                        <tr key={prop.id} className="border-t hover:bg-muted/30">
                          <td className="p-3">
                            <div className="font-medium truncate max-w-[200px]">{prop.address.street}</div>
                            <div className="text-xs text-muted-foreground">{prop.address.city}, {prop.address.state}</div>
                          </td>
                          <td className="p-3 font-medium">{formatCurrency(prop.listPrice)}</td>
                          <td className="p-3">{prop.beds || '-'}/{prop.baths || '-'}</td>
                          <td className="p-3">
                            <Badge variant="outline" className="text-xs capitalize">
                              {prop.propertyType?.replace('_', ' ')}
                            </Badge>
                          </td>
                          <td className="p-3">
                            <Badge variant="outline" className="text-xs capitalize">
                              {prop.section8Status?.replace('_', ' ')}
                            </Badge>
                          </td>
                          <td className="p-3">
                            {prop.calculatedMetrics?.dealGrade && (
                              <GradeBadge grade={prop.calculatedMetrics.dealGrade} />
                            )}
                          </td>
                          <td className="p-3">
                            {prop.calculatedMetrics && (
                              <span className={prop.calculatedMetrics.monthlyCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}>
                                {formatCurrency(prop.calculatedMetrics.monthlyCashFlow)}/mo
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            <Badge variant={prop.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                              {prop.status}
                            </Badge>
                          </td>
                          <td className="p-3 text-center">
                            {analytics?.savedCounts?.[prop.id] || 0}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => { setEditingProperty(prop); setShowAddModal(true) }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteProperty(prop.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => fetchData(page - 1)}>
                      <ChevronLeft className="h-4 w-4" /> Previous
                    </Button>
                    <span className="text-sm text-muted-foreground px-4">Page {page} of {pages}</span>
                    <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => fetchData(page + 1)}>
                      Next <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          {/* ACTIVITY TAB */}
          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Student Search Activity</CardTitle>
                <CardDescription>Recent property searches by students</CardDescription>
              </CardHeader>
              <CardContent>
                {recentSearches.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No search activity yet</p>
                ) : (
                  <div className="space-y-3">
                    {recentSearches.map(search => (
                      <div key={search.id} className="flex items-start justify-between p-3 border rounded-lg">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <UsersIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium text-sm">{search.user?.name || search.user?.email || 'Unknown'}</span>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Object.entries(search.searchCriteria || {})
                              .filter(([k]) => k !== 'page' && k !== 'limit' && k !== 'sortBy')
                              .map(([key, value]) => (
                                <Badge key={key} variant="outline" className="text-xs">
                                  {key}: {value}
                                </Badge>
                              ))
                            }
                            {Object.keys(search.searchCriteria || {}).filter(k => k !== 'page' && k !== 'limit' && k !== 'sortBy').length === 0 && (
                              <Badge variant="outline" className="text-xs">Browse all</Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right ml-3 flex-shrink-0">
                          <Badge>{search.resultsCount} results</Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(search.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Add/Edit Property Modal */}
        <PropertyFormModal
          open={showAddModal}
          onClose={() => { setShowAddModal(false); setEditingProperty(null) }}
          onSaved={() => { setShowAddModal(false); setEditingProperty(null); fetchData(page) }}
          property={editingProperty}
        />
      </main>
    </div>
  )
}

// Property form modal
function PropertyFormModal({
  open,
  onClose,
  onSaved,
  property,
}: {
  open: boolean
  onClose: () => void
  onSaved: () => void
  property: DealEngineProperty | null
}) {
  const isEdit = !!property
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    street: '', city: '', state: '', zip: '', county: '',
    listPrice: '', beds: '', baths: '', sqft: '', lotSize: '',
    yearBuilt: '', propertyType: 'single_family', condition: 'unknown',
    section8Status: 'unknown', hudPaymentStandard: '', daysOnMarket: '0',
    status: 'active', sellerType: '',
    agentName: '', agentCompany: '', agentPhone: '', agentEmail: '',
    imageUrl: '', sourceUrl: '',
  })

  useEffect(() => {
    if (property) {
      setForm({
        street: property.address.street || '',
        city: property.address.city || '',
        state: property.address.state || '',
        zip: property.address.zip || '',
        county: property.address.county || '',
        listPrice: String(property.listPrice || ''),
        beds: String(property.beds || ''),
        baths: String(property.baths || ''),
        sqft: String(property.sqft || ''),
        lotSize: String(property.lotSize || ''),
        yearBuilt: String(property.yearBuilt || ''),
        propertyType: property.propertyType || 'single_family',
        condition: property.condition || 'unknown',
        section8Status: property.section8Status || 'unknown',
        hudPaymentStandard: String(property.hudPaymentStandard || ''),
        daysOnMarket: String(property.daysOnMarket || '0'),
        status: property.status || 'active',
        sellerType: property.sellerType || '',
        agentName: property.listingAgent?.name || '',
        agentCompany: property.listingAgent?.company || '',
        agentPhone: property.listingAgent?.phone || '',
        agentEmail: property.listingAgent?.email || '',
        imageUrl: property.imageUrl || '',
        sourceUrl: property.sourceUrl || '',
      })
    } else {
      setForm({
        street: '', city: '', state: '', zip: '', county: '',
        listPrice: '', beds: '', baths: '', sqft: '', lotSize: '',
        yearBuilt: '', propertyType: 'single_family', condition: 'unknown',
        section8Status: 'unknown', hudPaymentStandard: '', daysOnMarket: '0',
        status: 'active', sellerType: '',
        agentName: '', agentCompany: '', agentPhone: '', agentEmail: '',
        imageUrl: '', sourceUrl: '',
      })
    }
  }, [property, open])

  const handleSubmit = async () => {
    if (!form.street || !form.city || !form.state || !form.zip || !form.listPrice) {
      toast.error('Address and list price are required')
      return
    }

    setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          zip: form.zip,
          county: form.county || undefined,
        },
        listPrice: Number(form.listPrice),
        beds: form.beds ? Number(form.beds) : undefined,
        baths: form.baths ? Number(form.baths) : undefined,
        sqft: form.sqft ? Number(form.sqft) : undefined,
        lotSize: form.lotSize ? Number(form.lotSize) : undefined,
        yearBuilt: form.yearBuilt ? Number(form.yearBuilt) : undefined,
        propertyType: form.propertyType,
        condition: form.condition,
        section8Status: form.section8Status,
        hudPaymentStandard: form.hudPaymentStandard ? Number(form.hudPaymentStandard) : undefined,
        daysOnMarket: Number(form.daysOnMarket) || 0,
        status: form.status,
        sellerType: form.sellerType || undefined,
        imageUrl: form.imageUrl || undefined,
        sourceUrl: form.sourceUrl || undefined,
      }

      if (form.agentName) {
        payload.listingAgent = {
          name: form.agentName,
          company: form.agentCompany,
          phone: form.agentPhone,
          email: form.agentEmail,
        }
      }

      if (isEdit) {
        payload.id = property!.id
      }

      const res = await fetch('/api/admin/deal-engine', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed')
      }

      toast.success(isEdit ? 'Property updated' : 'Property added')
      onSaved()
    } catch (err: any) {
      toast.error(err.message || 'Failed to save property')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Property' : 'Add New Property'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the property listing details' : 'Add a new Section 8 property listing to the Deal Engine'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Address */}
          <div className="space-y-3">
            <h5 className="font-medium text-sm flex items-center gap-2"><MapPin className="h-4 w-4" /> Address</h5>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label className="text-xs">Street Address *</Label>
                <Input value={form.street} onChange={e => setForm({ ...form, street: e.target.value })} placeholder="123 Main St" />
              </div>
              <div>
                <Label className="text-xs">City *</Label>
                <Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Atlanta" />
              </div>
              <div>
                <Label className="text-xs">State *</Label>
                <Select value={form.state} onValueChange={v => setForm({ ...form, state: v })}>
                  <SelectTrigger><SelectValue placeholder="State" /></SelectTrigger>
                  <SelectContent>
                    {US_STATES.map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">ZIP *</Label>
                <Input value={form.zip} onChange={e => setForm({ ...form, zip: e.target.value })} placeholder="30301" />
              </div>
              <div>
                <Label className="text-xs">County</Label>
                <Input value={form.county} onChange={e => setForm({ ...form, county: e.target.value })} placeholder="Fulton" />
              </div>
            </div>
          </div>

          <Separator />

          {/* Property Details */}
          <div className="space-y-3">
            <h5 className="font-medium text-sm flex items-center gap-2"><Building2 className="h-4 w-4" /> Property Details</h5>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">List Price *</Label>
                <Input type="number" value={form.listPrice} onChange={e => setForm({ ...form, listPrice: e.target.value })} placeholder="150000" />
              </div>
              <div>
                <Label className="text-xs">Beds</Label>
                <Input type="number" value={form.beds} onChange={e => setForm({ ...form, beds: e.target.value })} placeholder="3" />
              </div>
              <div>
                <Label className="text-xs">Baths</Label>
                <Input type="number" step="0.5" value={form.baths} onChange={e => setForm({ ...form, baths: e.target.value })} placeholder="2" />
              </div>
              <div>
                <Label className="text-xs">Sq Ft</Label>
                <Input type="number" value={form.sqft} onChange={e => setForm({ ...form, sqft: e.target.value })} placeholder="1500" />
              </div>
              <div>
                <Label className="text-xs">Year Built</Label>
                <Input type="number" value={form.yearBuilt} onChange={e => setForm({ ...form, yearBuilt: e.target.value })} placeholder="1995" />
              </div>
              <div>
                <Label className="text-xs">Days on Market</Label>
                <Input type="number" value={form.daysOnMarket} onChange={e => setForm({ ...form, daysOnMarket: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Property Type</Label>
                <Select value={form.propertyType} onValueChange={v => setForm({ ...form, propertyType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single_family">Single Family</SelectItem>
                    <SelectItem value="multi_family">Multi Family</SelectItem>
                    <SelectItem value="townhouse">Townhouse</SelectItem>
                    <SelectItem value="condo">Condo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Condition</Label>
                <Select value={form.condition} onValueChange={v => setForm({ ...form, condition: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent</SelectItem>
                    <SelectItem value="good">Good</SelectItem>
                    <SelectItem value="fair">Fair</SelectItem>
                    <SelectItem value="poor">Poor</SelectItem>
                    <SelectItem value="unknown">Unknown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Status</Label>
                <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="sold">Sold</SelectItem>
                    <SelectItem value="off_market">Off Market</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Separator />

          {/* Section 8 */}
          <div className="space-y-3">
            <h5 className="font-medium text-sm flex items-center gap-2"><DollarSign className="h-4 w-4" /> Section 8 Info</h5>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Section 8 Status</Label>
                <Select value={form.section8Status} onValueChange={v => setForm({ ...form, section8Status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eligible">Eligible</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="active_vouchers">Active Vouchers</SelectItem>
                    <SelectItem value="unknown">Unknown</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">HUD Payment Standard ($)</Label>
                <Input type="number" value={form.hudPaymentStandard} onChange={e => setForm({ ...form, hudPaymentStandard: e.target.value })} placeholder="1400" />
              </div>
            </div>
          </div>

          <Separator />

          {/* Agent Info */}
          <div className="space-y-3">
            <h5 className="font-medium text-sm">Listing Agent (optional)</h5>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Name</Label>
                <Input value={form.agentName} onChange={e => setForm({ ...form, agentName: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">Company</Label>
                <Input value={form.agentCompany} onChange={e => setForm({ ...form, agentCompany: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">Phone</Label>
                <Input value={form.agentPhone} onChange={e => setForm({ ...form, agentPhone: e.target.value })} />
              </div>
              <div>
                <Label className="text-xs">Email</Label>
                <Input value={form.agentEmail} onChange={e => setForm({ ...form, agentEmail: e.target.value })} />
              </div>
            </div>
          </div>

          <Separator />

          {/* URLs */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Image URL</Label>
              <Input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <Label className="text-xs">Source URL</Label>
              <Input value={form.sourceUrl} onChange={e => setForm({ ...form, sourceUrl: e.target.value })} placeholder="https://..." />
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {isEdit ? 'Update Property' : 'Add Property'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
