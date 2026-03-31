'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { NavHeader } from '@/components/nav-header'
import { AITutorBot } from '@/components/ai-tutor-bot'
import { ContentProtection } from '@/components/content-protection'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import {
  Search, Home, DollarSign, TrendingUp, MapPin, Filter, Star,
  Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Loader2,
  Building2, Bed, Bath, Ruler, Calendar, ArrowUpDown, BarChart3,
  Calculator, Eye, X, RefreshCw, Target, Zap, Bell, BellOff,
  Map, Users, PieChart, Trash2, Plus, Info, Globe, AlertCircle, ExternalLink
} from 'lucide-react'
import {
  DealEngineProperty, SavedDeal, CalculatorInputs, CalculatedMetrics,
  SearchCriteria, SearchAlert, DealGrade, DEAL_GRADE_THRESHOLDS, US_STATES
} from '@/lib/deal-engine-types'
import {
  calculateProfitability, getDefaultCalculatorInputs,
  formatCurrency, formatPercent
} from '@/lib/deal-engine-calculations'
import type { HudFmrData } from '@/lib/external-apis'

// Grade badge component
function GradeBadge({ grade }: { grade: DealGrade }) {
  const config = DEAL_GRADE_THRESHOLDS[grade]
  return (
    <Badge
      className="text-white font-bold text-sm px-2.5 py-0.5"
      style={{ backgroundColor: config.color }}
    >
      {grade}
    </Badge>
  )
}

// Score meter component
function ScoreMeter({ score }: { score: number }) {
  const getColor = (s: number) => {
    if (s >= 80) return 'text-emerald-600'
    if (s >= 60) return 'text-green-500'
    if (s >= 40) return 'text-yellow-500'
    if (s >= 20) return 'text-orange-500'
    return 'text-red-500'
  }
  return (
    <div className="flex items-center gap-2">
      <div className="w-full bg-muted rounded-full h-2.5">
        <div
          className="h-2.5 rounded-full transition-all duration-500"
          style={{
            width: `${Math.min(score, 100)}%`,
            backgroundColor: score >= 80 ? '#059669' : score >= 60 ? '#10B981' : score >= 40 ? '#F59E0B' : score >= 20 ? '#F97316' : '#EF4444'
          }}
        />
      </div>
      <span className={`font-bold text-sm ${getColor(score)}`}>{score}</span>
    </div>
  )
}

// Property card component
function PropertyCard({
  property,
  savedDealIds,
  onViewDetails,
  onToggleSave,
  onAnalyze
}: {
  property: DealEngineProperty
  savedDealIds: Set<string>
  onViewDetails: (id: string) => void
  onToggleSave: (id: string) => void
  onAnalyze: (property: DealEngineProperty) => void
}) {
  const isSaved = savedDealIds.has(property.id)
  const metrics = property.calculatedMetrics

  return (
    <Card className="hover:shadow-lg transition-all duration-200 group">
      {/* Property Image */}
      {property.imageUrl && (
        <div className="w-full h-40 overflow-hidden rounded-t-lg">
          <img
            src={property.imageUrl}
            alt={property.address.street}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
          />
        </div>
      )}
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Badge variant={property.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                {property.status}
              </Badge>
              <Badge variant="outline" className="text-xs capitalize">
                {property.section8Status.replace('_', ' ')}
              </Badge>
              {metrics?.dealGrade && <GradeBadge grade={metrics.dealGrade} />}
            </div>
            <CardTitle className="text-lg leading-tight truncate">
              {property.address.street}
            </CardTitle>
            <CardDescription className="flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3" />
              {property.address.city}, {property.address.state} {property.address.zip}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => { e.stopPropagation(); onToggleSave(property.id) }}
            className="flex-shrink-0"
          >
            {isSaved
              ? <BookmarkCheck className="h-5 w-5 text-blue-600 fill-blue-600" />
              : <Bookmark className="h-5 w-5" />
            }
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Price */}
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-green-600">
            {formatCurrency(property.listPrice)}
          </span>
          {property.pricePerSqft && (
            <span className="text-sm text-muted-foreground">
              {formatCurrency(property.pricePerSqft)}/sqft
            </span>
          )}
        </div>

        {/* Property details */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
          {property.beds != null && (
            <span className="flex items-center gap-1">
              <Bed className="h-4 w-4" /> {property.beds} bed
            </span>
          )}
          {property.baths != null && (
            <span className="flex items-center gap-1">
              <Bath className="h-4 w-4" /> {property.baths} bath
            </span>
          )}
          {property.sqft != null && (
            <span className="flex items-center gap-1">
              <Ruler className="h-4 w-4" /> {property.sqft.toLocaleString()} sqft
            </span>
          )}
          {property.yearBuilt != null && (
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" /> {property.yearBuilt}
            </span>
          )}
        </div>

        {/* Metrics summary */}
        {metrics && (
          <div className="grid grid-cols-3 gap-2 p-3 bg-muted/50 rounded-lg">
            <div className="text-center">
              <div className="text-xs text-muted-foreground">Cap Rate</div>
              <div className="font-semibold text-sm">{formatPercent(metrics.capRate)}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground">Cash Flow</div>
              <div className={`font-semibold text-sm ${metrics.monthlyCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(metrics.monthlyCashFlow)}/mo
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground">CoC Return</div>
              <div className="font-semibold text-sm">{formatPercent(metrics.cashOnCash)}</div>
            </div>
          </div>
        )}

        {/* Score */}
        {metrics?.dealScore != null && (
          <ScoreMeter score={metrics.dealScore} />
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onViewDetails(property.id)}
          >
            <Eye className="h-4 w-4 mr-1" /> Details
          </Button>
          <Button
            size="sm"
            className="flex-1"
            onClick={() => onAnalyze(property)}
          >
            <Calculator className="h-4 w-4 mr-1" /> Analyze
          </Button>
          {property.sourceUrl && (
            <Button
              variant="ghost"
              size="icon"
              title="View original listing"
              onClick={() => window.open(property.sourceUrl!, '_blank', 'noopener')}
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Days on market */}
        {property.daysOnMarket != null && (
          <p className="text-xs text-muted-foreground text-center">
            {property.daysOnMarket} days on market
            {property.propertyType && ` · ${property.propertyType.replace('_', ' ')}`}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

// Property detail dialog
function PropertyDetailDialog({
  propertyId,
  open,
  onClose,
  onAnalyze,
  onToggleSave,
  savedDealIds,
}: {
  propertyId: string | null
  open: boolean
  onClose: () => void
  onAnalyze: (property: DealEngineProperty) => void
  onToggleSave: (id: string) => void
  savedDealIds: Set<string>
}) {
  const [property, setProperty] = useState<DealEngineProperty | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!propertyId || !open) return
    setLoading(true)
    fetch(`/api/deal-engine/${propertyId}`)
      .then(r => r.json())
      .then(data => setProperty(data.property || null))
      .catch(() => toast.error('Failed to load property details'))
      .finally(() => setLoading(false))
  }, [propertyId, open])

  if (!open) return null

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Property Details</DialogTitle>
          <DialogDescription>Full details and metrics for this property listing</DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : property ? (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold">{property.address.street}</h3>
                <p className="text-muted-foreground">
                  {property.address.city}, {property.address.state} {property.address.zip}
                  {property.address.county && ` · ${property.address.county} County`}
                </p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <Badge variant={property.status === 'active' ? 'default' : 'secondary'}>
                    {property.status}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {property.section8Status.replace('_', ' ')}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {property.propertyType.replace('_', ' ')}
                  </Badge>
                  {property.condition !== 'unknown' && (
                    <Badge variant="outline" className="capitalize">{property.condition}</Badge>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">{formatCurrency(property.listPrice)}</div>
                {property.estimatedValue && (
                  <div className="text-sm text-muted-foreground">Est. Value: {formatCurrency(property.estimatedValue)}</div>
                )}
              </div>
            </div>

            <Separator />

            {/* Property Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {property.beds != null && (
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <Bed className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                  <div className="font-semibold">{property.beds}</div>
                  <div className="text-xs text-muted-foreground">Bedrooms</div>
                </div>
              )}
              {property.baths != null && (
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <Bath className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                  <div className="font-semibold">{property.baths}</div>
                  <div className="text-xs text-muted-foreground">Bathrooms</div>
                </div>
              )}
              {property.sqft != null && (
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <Ruler className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                  <div className="font-semibold">{property.sqft.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Sq Ft</div>
                </div>
              )}
              {property.yearBuilt != null && (
                <div className="text-center p-3 bg-muted/50 rounded-lg">
                  <Building2 className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                  <div className="font-semibold">{property.yearBuilt}</div>
                  <div className="text-xs text-muted-foreground">Year Built</div>
                </div>
              )}
            </div>

            {/* Calculated Metrics */}
            {property.calculatedMetrics && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" /> Investment Metrics
                    {property.calculatedMetrics.dealGrade && (
                      <GradeBadge grade={property.calculatedMetrics.dealGrade} />
                    )}
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <MetricCard label="Cap Rate" value={formatPercent(property.calculatedMetrics.capRate)} />
                    <MetricCard label="Cash-on-Cash" value={formatPercent(property.calculatedMetrics.cashOnCash)} />
                    <MetricCard
                      label="Monthly Cash Flow"
                      value={formatCurrency(property.calculatedMetrics.monthlyCashFlow)}
                      positive={property.calculatedMetrics.monthlyCashFlow >= 0}
                    />
                    <MetricCard label="NOI" value={formatCurrency(property.calculatedMetrics.noi)} />
                    <MetricCard label="DSCR" value={property.calculatedMetrics.dscr.toFixed(2)} />
                    <MetricCard label="Deal Score" value={`${property.calculatedMetrics.dealScore}/100`} />
                  </div>
                  {property.calculatedMetrics.dealScore != null && (
                    <div className="mt-3">
                      <ScoreMeter score={property.calculatedMetrics.dealScore} />
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Listing Agent */}
            {property.listingAgent && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold mb-2">Listing Agent</h4>
                  <div className="text-sm space-y-1">
                    <p><span className="text-muted-foreground">Name:</span> {property.listingAgent.name}</p>
                    {property.listingAgent.company && (
                      <p><span className="text-muted-foreground">Company:</span> {property.listingAgent.company}</p>
                    )}
                    {property.listingAgent.phone && (
                      <p><span className="text-muted-foreground">Phone:</span> {property.listingAgent.phone}</p>
                    )}
                    {property.listingAgent.email && (
                      <p><span className="text-muted-foreground">Email:</span> {property.listingAgent.email}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* HUD/Fair Market Rent */}
            {property.fairMarketRent && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold mb-2">HUD Fair Market Rents</h4>
                  <div className="grid grid-cols-5 gap-2 text-center text-sm">
                    <div className="p-2 bg-muted/50 rounded">
                      <div className="text-xs text-muted-foreground">Studio</div>
                      <div className="font-medium">{formatCurrency(property.fairMarketRent.studio)}</div>
                    </div>
                    <div className="p-2 bg-muted/50 rounded">
                      <div className="text-xs text-muted-foreground">1 BR</div>
                      <div className="font-medium">{formatCurrency(property.fairMarketRent.one_bed)}</div>
                    </div>
                    <div className="p-2 bg-muted/50 rounded">
                      <div className="text-xs text-muted-foreground">2 BR</div>
                      <div className="font-medium">{formatCurrency(property.fairMarketRent.two_bed)}</div>
                    </div>
                    <div className="p-2 bg-muted/50 rounded">
                      <div className="text-xs text-muted-foreground">3 BR</div>
                      <div className="font-medium">{formatCurrency(property.fairMarketRent.three_bed)}</div>
                    </div>
                    <div className="p-2 bg-muted/50 rounded">
                      <div className="text-xs text-muted-foreground">4 BR</div>
                      <div className="font-medium">{formatCurrency(property.fairMarketRent.four_bed)}</div>
                    </div>
                  </div>
                  {property.hudPaymentStandard && (
                    <p className="text-sm mt-2 text-muted-foreground">
                      HUD Payment Standard: <span className="font-medium text-foreground">{formatCurrency(property.hudPaymentStandard)}</span>
                    </p>
                  )}
                </div>
              </>
            )}

            {/* Price History */}
            {property.priceHistory && property.priceHistory.length > 0 && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold mb-2">Price History</h4>
                  <div className="space-y-2">
                    {property.priceHistory.map((event, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm py-1.5 border-b last:border-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs capitalize">{event.eventType}</Badge>
                          <span className="text-muted-foreground">{new Date(event.eventDate).toLocaleDateString()}</span>
                        </div>
                        <span className="font-medium">{formatCurrency(event.price)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3 pt-2">
              <Button className="flex-1" onClick={() => { onAnalyze(property); onClose() }}>
                <Calculator className="h-4 w-4 mr-2" /> Run Calculator
              </Button>
              <Button variant="outline" onClick={() => onToggleSave(property.id)}>
                {savedDealIds.has(property.id)
                  ? <><BookmarkCheck className="h-4 w-4 mr-2" /> Saved</>
                  : <><Bookmark className="h-4 w-4 mr-2" /> Save Deal</>
                }
              </Button>
              {property.sourceUrl && (
                <Button
                  variant="outline"
                  onClick={() => window.open(property.sourceUrl!, '_blank', 'noopener')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" /> View Listing
                </Button>
              )}
            </div>
          </div>
        ) : (
          <p className="text-center py-8 text-muted-foreground">Property not found</p>
        )}
      </DialogContent>
    </Dialog>
  )
}

function MetricCard({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="p-3 bg-muted/50 rounded-lg text-center">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`font-semibold text-sm ${positive === false ? 'text-red-600' : positive === true ? 'text-green-600' : ''}`}>
        {value}
      </div>
    </div>
  )
}

// Calculator dialog
function CalculatorDialog({
  property,
  open,
  onClose,
  onSave,
}: {
  property: DealEngineProperty | null
  open: boolean
  onClose: () => void
  onSave: (propertyId: string, inputs: CalculatorInputs, metrics: CalculatedMetrics) => void
}) {
  const [inputs, setInputs] = useState<CalculatorInputs>(getDefaultCalculatorInputs(0))
  const [metrics, setMetrics] = useState<CalculatedMetrics | null>(null)
  const [recommendation, setRecommendation] = useState('')

  useEffect(() => {
    if (property && open) {
      const defaults = getDefaultCalculatorInputs(property.listPrice, property.beds, property.hudPaymentStandard || undefined)
      setInputs(defaults)
      const m = calculateProfitability(property.listPrice, defaults)
      setMetrics(m)
    }
  }, [property, open])

  const recalculate = useCallback(() => {
    if (!property) return
    const m = calculateProfitability(property.listPrice, inputs)
    setMetrics(m)

    const recs: Record<string, string> = {
      'A+': 'Exceptional deal — significantly exceeds target returns. Strong buy signal.',
      'A': 'Strong deal — exceeds target returns with healthy cash flow.',
      'B': 'Solid deal — meets minimum investment criteria. Worth considering.',
      'C': 'Marginal deal — thin margins. Proceed with caution.',
      'D': 'Poor deal — does not meet investment criteria. Consider passing.',
    }
    setRecommendation(recs[m.dealGrade] || '')
  }, [property, inputs])

  useEffect(() => { recalculate() }, [recalculate])

  const updateInput = (key: keyof CalculatorInputs, value: number) => {
    setInputs(prev => ({ ...prev, [key]: value }))
  }

  if (!open || !property) return null

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" /> Deal Profitability Calculator
          </DialogTitle>
          <DialogDescription>
            {property.address.street}, {property.address.city}, {property.address.state} — Listed at {formatCurrency(property.listPrice)}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs Panel */}
          <div className="space-y-5">
            <h4 className="font-semibold text-sm uppercase text-muted-foreground tracking-wide">Your Assumptions</h4>

            {/* Financing */}
            <div className="space-y-3">
              <h5 className="font-medium text-sm flex items-center gap-2"><DollarSign className="h-4 w-4" /> Financing</h5>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Purchase Price</Label>
                  <Input
                    type="number"
                    value={inputs.purchasePrice}
                    onChange={e => updateInput('purchasePrice', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Down Payment (%)</Label>
                  <Input
                    type="number"
                    value={inputs.downPaymentPercent}
                    onChange={e => updateInput('downPaymentPercent', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Interest Rate (%)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={inputs.interestRate}
                    onChange={e => updateInput('interestRate', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Loan Term (yrs)</Label>
                  <Input
                    type="number"
                    value={inputs.loanTermYears}
                    onChange={e => updateInput('loanTermYears', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Closing Costs (%)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={inputs.closingCostPercent}
                    onChange={e => updateInput('closingCostPercent', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Repair Costs ($)</Label>
                  <Input
                    type="number"
                    value={inputs.repairCosts}
                    onChange={e => updateInput('repairCosts', Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            {/* Income */}
            <div className="space-y-3">
              <h5 className="font-medium text-sm flex items-center gap-2"><TrendingUp className="h-4 w-4" /> Income</h5>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Monthly Rent ($)</Label>
                  <Input
                    type="number"
                    value={inputs.monthlyRent}
                    onChange={e => updateInput('monthlyRent', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Vacancy Rate (%)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={inputs.vacancyRate}
                    onChange={e => updateInput('vacancyRate', Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            {/* Expenses */}
            <div className="space-y-3">
              <h5 className="font-medium text-sm flex items-center gap-2"><Target className="h-4 w-4" /> Expenses</h5>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Property Mgmt (%)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={inputs.propertyManagementPercent}
                    onChange={e => updateInput('propertyManagementPercent', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Maintenance (%)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={inputs.maintenancePercent}
                    onChange={e => updateInput('maintenancePercent', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Property Tax/yr ($)</Label>
                  <Input
                    type="number"
                    value={inputs.propertyTaxAnnual}
                    onChange={e => updateInput('propertyTaxAnnual', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">Insurance/yr ($)</Label>
                  <Input
                    type="number"
                    value={inputs.insuranceAnnual}
                    onChange={e => updateInput('insuranceAnnual', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label className="text-xs">HOA/mo ($)</Label>
                  <Input
                    type="number"
                    value={inputs.hoaMonthly}
                    onChange={e => updateInput('hoaMonthly', Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results Panel */}
          <div className="space-y-5">
            <h4 className="font-semibold text-sm uppercase text-muted-foreground tracking-wide">Analysis Results</h4>

            {metrics && (
              <>
                {/* Deal Grade & Score */}
                <Card className="border-2" style={{ borderColor: DEAL_GRADE_THRESHOLDS[metrics.dealGrade].color }}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Deal Grade</p>
                        <div className="flex items-center gap-3 mt-1">
                          <GradeBadge grade={metrics.dealGrade} />
                          <span className="text-lg font-bold">{metrics.dealScore}/100</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Monthly Cash Flow</p>
                        <p className={`text-2xl font-bold ${metrics.monthlyCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(metrics.monthlyCashFlow)}
                        </p>
                      </div>
                    </div>
                    <ScoreMeter score={metrics.dealScore} />
                    {recommendation && (
                      <p className="text-sm mt-3 italic text-muted-foreground">{recommendation}</p>
                    )}
                  </CardContent>
                </Card>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-3">
                  <MetricCard label="Cap Rate" value={formatPercent(metrics.capRate)} />
                  <MetricCard label="Cash-on-Cash Return" value={formatPercent(metrics.cashOnCash)} />
                  <MetricCard label="Annual NOI" value={formatCurrency(metrics.noi)} />
                  <MetricCard label="DSCR" value={metrics.dscr.toFixed(2)} />
                  <MetricCard label="Monthly Mortgage" value={formatCurrency(metrics.monthlyMortgage)} />
                  <MetricCard label="Total Cash Required" value={formatCurrency(metrics.totalCashRequired)} />
                  <MetricCard label="GRM" value={metrics.grm.toFixed(1)} />
                  <MetricCard label="Break-Even Occupancy" value={formatPercent(metrics.breakEvenOccupancy)} />
                  <MetricCard label="Annual Cash Flow" value={formatCurrency(metrics.annualCashFlow)} positive={metrics.annualCashFlow >= 0} />
                  <MetricCard label="Gross Monthly Income" value={formatCurrency(metrics.grossMonthlyIncome)} />
                </div>

                {/* Save button */}
                <Button className="w-full" onClick={() => {
                  onSave(property.id, inputs, metrics)
                  onClose()
                }}>
                  <Bookmark className="h-4 w-4 mr-2" /> Save This Analysis
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Main component
export default function DealEngineClient() {
  // Search state
  const [properties, setProperties] = useState<DealEngineProperty[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(0)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('search')

  // Filter state
  const [state, setState] = useState('')
  const [city, setCity] = useState('')
  const [zip, setZip] = useState('')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [bedsMin, setBedsMin] = useState('')
  const [bathsMin, setBathsMin] = useState('')
  const [propertyType, setPropertyType] = useState('')
  const [section8Status, setSection8Status] = useState('')
  const [sortBy, setSortBy] = useState('date_listed')
  const [showFilters, setShowFilters] = useState(false)

  // Detail/Calculator dialog state
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [calcProperty, setCalcProperty] = useState<DealEngineProperty | null>(null)
  const [calcOpen, setCalcOpen] = useState(false)

  // Saved deals
  const [savedDeals, setSavedDeals] = useState<SavedDeal[]>([])
  const [savedDealIds, setSavedDealIds] = useState<Set<string>>(new Set())
  const [savedLoading, setSavedLoading] = useState(false)

  // Online search state
  const [noApiKey, setNoApiKey] = useState(false)
  const [searchUrls, setSearchUrls] = useState<Record<string, string> | null>(null)
  const [searchSource, setSearchSource] = useState<'local' | 'online'>('local')
  const [fmr, setFmr] = useState<HudFmrData | null>(null)
  const [citySupported, setCitySupported] = useState<boolean | null>(null)
  const [citySearchMessage, setCitySearchMessage] = useState<string | null>(null)

  // Search properties — uses online Zillow search when city/state provided, local DB otherwise
  const searchProperties = useCallback(async (pageNum = 1) => {
    setLoading(true)
    setNoApiKey(false)
    setFmr(null)
    setCitySupported(null)
    setCitySearchMessage(null)
    try {
      const hasLocation = (city && city.trim()) || (state && state.trim() && state !== 'all')

      if (hasLocation) {
        // ── Online search via Redfin (for supported cities) + HUD FMR ──
        const params = new URLSearchParams()
        if (city) params.set('city', city.trim())
        if (state && state !== 'all') params.set('state', state.trim())
        if (priceMin) params.set('priceMin', priceMin)
        if (priceMax) params.set('priceMax', priceMax)
        if (bedsMin && bedsMin !== 'any') params.set('bedsMin', bedsMin)
        if (propertyType && propertyType !== 'all') params.set('propertyType', propertyType)

        const res = await fetch(`/api/deal-engine/search-listings?${params}`)
        const data = await res.json()

        if (!res.ok) throw new Error(data.error || 'Search failed')

        setSearchUrls(data.searchUrls || null)
        setSearchSource('online')
        setFmr(data.fmr || null)
        setCitySupported(data.citySupported ?? null)
        setCitySearchMessage(data.message || null)
        setProperties(data.properties || [])
        setTotal(data.total || 0)
        setPage(1)
        setPages(1)
        // Show external links panel when no live listings returned
        setNoApiKey(!data.hasLiveListings)
      } else {
        // ── Local DB fallback for browsing without location ──
        const params = new URLSearchParams()
        params.set('page', String(pageNum))
        params.set('limit', '20')
        if (zip) params.set('zip', zip)
        if (priceMin) params.set('priceMin', priceMin)
        if (priceMax) params.set('priceMax', priceMax)
        if (bedsMin && bedsMin !== 'any') params.set('bedsMin', bedsMin)
        if (bathsMin && bathsMin !== 'any') params.set('bathsMin', bathsMin)
        if (propertyType && propertyType !== 'all') params.set('propertyType', propertyType)
        if (section8Status && section8Status !== 'any') params.set('section8Status', section8Status)
        if (sortBy) params.set('sortBy', sortBy)

        const res = await fetch(`/api/deal-engine?${params}`)
        const data = await res.json()

        if (!res.ok) throw new Error(data.error)

        setSearchSource('local')
        setSearchUrls(null)
        setProperties(data.properties || [])
        setTotal(data.total || 0)
        setPage(data.page || 1)
        setPages(data.pages || 0)
      }
    } catch {
      toast.error('Failed to search properties')
    } finally {
      setLoading(false)
    }
  }, [state, city, zip, priceMin, priceMax, bedsMin, bathsMin, propertyType, section8Status, sortBy])

  // Load saved deals
  const loadSavedDeals = useCallback(async () => {
    setSavedLoading(true)
    try {
      const res = await fetch('/api/deal-engine/saved')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      const deals = data.savedDeals || []
      setSavedDeals(deals)
      setSavedDealIds(new Set(deals.map((d: SavedDeal) => d.propertyId)))
    } catch {
      toast.error('Failed to load saved deals')
    } finally {
      setSavedLoading(false)
    }
  }, [])

  // Toggle save
  const toggleSave = async (propertyId: string) => {
    if (savedDealIds.has(propertyId)) {
      // Find deal id and delete
      const deal = savedDeals.find(d => d.propertyId === propertyId)
      if (!deal) return
      try {
        await fetch(`/api/deal-engine/saved?id=${deal.id}`, { method: 'DELETE' })
        setSavedDeals(prev => prev.filter(d => d.id !== deal.id))
        setSavedDealIds(prev => { const n = new Set(prev); n.delete(propertyId); return n })
        toast.success('Deal removed from saved')
      } catch {
        toast.error('Failed to remove deal')
      }
    } else {
      try {
        const res = await fetch('/api/deal-engine/saved', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ propertyId, status: 'watching' }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        setSavedDeals(prev => [data.savedDeal, ...prev])
        setSavedDealIds(prev => new Set([...prev, propertyId]))
        toast.success('Deal saved!')
      } catch {
        toast.error('Failed to save deal')
      }
    }
  }

  // Save analysis
  const saveAnalysis = async (propertyId: string, inputs: CalculatorInputs, metrics: CalculatedMetrics) => {
    try {
      const res = await fetch('/api/deal-engine/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId,
          calculatorInputs: inputs,
          calculatedMetrics: metrics,
          status: 'analyzing',
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await loadSavedDeals()
      toast.success('Analysis saved!')
    } catch {
      toast.error('Failed to save analysis')
    }
  }

  // Initial load
  useEffect(() => {
    searchProperties()
    loadSavedDeals()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const clearFilters = () => {
    setState(''); setCity(''); setZip(''); setPriceMin(''); setPriceMax('')
    setBedsMin(''); setBathsMin(''); setPropertyType(''); setSection8Status('')
    setSortBy('date_listed')
  }

  return (
    <div className="min-h-screen bg-background select-none" onContextMenu={(e) => e.preventDefault()} onCopy={(e) => e.preventDefault()}>
      <NavHeader />

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Zap className="h-8 w-8 text-blue-600" />
              Find A Deal
            </h1>
            <p className="text-muted-foreground mt-1">
              Search, analyze, and save Section 8 eligible properties across the US
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setActiveTab('saved'); loadSavedDeals() }}
            >
              <Bookmark className="h-4 w-4 mr-1" />
              Saved ({savedDeals.length})
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="search">
              <Search className="h-4 w-4 mr-2" /> Find Deals
            </TabsTrigger>
            <TabsTrigger value="saved">
              <Bookmark className="h-4 w-4 mr-2" /> Saved Deals
            </TabsTrigger>
            <TabsTrigger value="calculator">
              <Calculator className="h-4 w-4 mr-2" /> Calculator
            </TabsTrigger>
            <TabsTrigger value="map">
              <Map className="h-4 w-4 mr-2" /> Map View
            </TabsTrigger>
            <TabsTrigger value="market">
              <Globe className="h-4 w-4 mr-2" /> Market Data
            </TabsTrigger>
            <TabsTrigger value="alerts">
              <Bell className="h-4 w-4 mr-2" /> Alerts
            </TabsTrigger>
          </TabsList>

          {/* SEARCH TAB */}
          <TabsContent value="search" className="space-y-4">
            {/* Search Bar */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 flex gap-2">
                    <div className="flex-1">
                      <Input
                        placeholder="Search by city..."
                        value={city}
                        onChange={e => setCity(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && searchProperties(1)}
                      />
                    </div>
                    <div className="w-32">
                      <Select value={state} onValueChange={setState}>
                        <SelectTrigger>
                          <SelectValue placeholder="State" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All States</SelectItem>
                          {US_STATES.map(s => (
                            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-28">
                      <Input
                        placeholder="ZIP"
                        value={zip}
                        onChange={e => setZip(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && searchProperties(1)}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => searchProperties(1)}>
                      <Search className="h-4 w-4 mr-2" /> Find Deals
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowFilters(!showFilters)}
                    >
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Collapsible Advanced Filters */}
                {showFilters && (
                  <div className="mt-4 pt-4 border-t space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <Label className="text-xs">Min Price</Label>
                        <Input
                          type="number"
                          placeholder="e.g. 50000"
                          value={priceMin}
                          onChange={e => setPriceMin(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Max Price</Label>
                        <Input
                          type="number"
                          placeholder="e.g. 300000"
                          value={priceMax}
                          onChange={e => setPriceMax(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Min Beds</Label>
                        <Select value={bedsMin} onValueChange={setBedsMin}>
                          <SelectTrigger>
                            <SelectValue placeholder="Any" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="any">Any</SelectItem>
                            <SelectItem value="1">1+</SelectItem>
                            <SelectItem value="2">2+</SelectItem>
                            <SelectItem value="3">3+</SelectItem>
                            <SelectItem value="4">4+</SelectItem>
                            <SelectItem value="5">5+</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Min Baths</Label>
                        <Select value={bathsMin} onValueChange={setBathsMin}>
                          <SelectTrigger>
                            <SelectValue placeholder="Any" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="any">Any</SelectItem>
                            <SelectItem value="1">1+</SelectItem>
                            <SelectItem value="1.5">1.5+</SelectItem>
                            <SelectItem value="2">2+</SelectItem>
                            <SelectItem value="3">3+</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Property Type</Label>
                        <Select value={propertyType} onValueChange={setPropertyType}>
                          <SelectTrigger>
                            <SelectValue placeholder="All Types" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="single_family">Single Family</SelectItem>
                            <SelectItem value="multi_family">Multi Family</SelectItem>
                            <SelectItem value="townhouse">Townhouse</SelectItem>
                            <SelectItem value="condo">Condo</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Section 8 Status</Label>
                        <Select value={section8Status} onValueChange={setSection8Status}>
                          <SelectTrigger>
                            <SelectValue placeholder="Any" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="any">Any Status</SelectItem>
                            <SelectItem value="eligible">Eligible</SelectItem>
                            <SelectItem value="approved">Approved</SelectItem>
                            <SelectItem value="active_vouchers">Active Vouchers</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Sort By</Label>
                        <Select value={sortBy} onValueChange={setSortBy}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="date_listed">Newest</SelectItem>
                            <SelectItem value="price_asc">Price: Low to High</SelectItem>
                            <SelectItem value="price_desc">Price: High to Low</SelectItem>
                            <SelectItem value="days_on_market">Days on Market</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-end">
                        <Button variant="ghost" size="sm" onClick={clearFilters}>
                          <X className="h-4 w-4 mr-1" /> Clear
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Results Count */}
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {loading
                  ? 'Searching properties…'
                  : noApiKey
                    ? (citySearchMessage || `Browse listings for ${city}${state && state !== 'all' ? `, ${state}` : ''} on major sites below`)
                    : `${total} live properties found · Source: Redfin`}
              </p>
              <Button variant="ghost" size="sm" onClick={() => searchProperties(page)} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </Button>
            </div>

            {/* HUD Fair Market Rent Panel — shown for all city searches */}
            {!loading && fmr && fmr.fmr.two_bedroom > 0 && (
              <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                    Section 8 Fair Market Rent — {city}{state && state !== 'all' ? `, ${state}` : ''}
                    <span className="text-xs font-normal text-muted-foreground ml-1">({fmr.year} HUD data)</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                    {[
                      { label: '1 Bed', value: fmr.fmr.one_bedroom },
                      { label: '2 Bed', value: fmr.fmr.two_bedroom },
                      { label: '3 Bed', value: fmr.fmr.three_bedroom },
                      { label: '4 Bed', value: fmr.fmr.four_bedroom },
                    ].filter(r => r.value > 0).map(({ label, value }) => (
                      <div key={label} className="text-center p-3 rounded-lg bg-white dark:bg-gray-900 border shadow-sm">
                        <p className="text-xs text-muted-foreground mb-1">{label}</p>
                        <p className="font-bold text-blue-700 dark:text-blue-300">{formatCurrency(value)}/mo</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Max buy: {formatCurrency(Math.round(value * 12 / 0.07))}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    <Info className="h-3 w-3 inline mr-1" />
                    Max buy price = HUD monthly rent × 12 ÷ 7% cap rate. Higher cap rate = lower max price.
                    {fmr.metro && <span className="ml-1">Metro area: {fmr.metro}</span>}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Results Grid */}
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              </div>
            ) : noApiKey ? (
              /* City not in live search or no results — show external links */
              <Card>
                <CardContent className="py-8 space-y-5">
                  {citySearchMessage && (
                    <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-blue-900 dark:text-blue-200">{citySearchMessage}</p>
                    </div>
                  )}
                  <p className="text-sm font-semibold text-center text-muted-foreground">
                    Find properties for <strong>{city}{state && state !== 'all' ? `, ${state}` : ''}</strong> on:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {searchUrls && Object.entries({
                      '🏠 Zillow': searchUrls.zillow,
                      '🔴 Redfin': searchUrls.redfin,
                      '🏡 Realtor.com': searchUrls.realtor,
                    }).map(([name, url]) => url && (
                      <a
                        key={name}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 p-3 rounded-lg border hover:bg-muted/50 transition-colors text-sm font-medium"
                      >
                        <ExternalLink className="h-4 w-4 text-blue-600" /> {name}
                      </a>
                    ))}
                  </div>
                  <p className="text-xs text-center text-muted-foreground">
                    Once you find a property, come back and use the <strong>Analyze</strong> calculator to run the numbers.
                  </p>
                </CardContent>
              </Card>
            ) : properties.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Home className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-1">No properties found</h3>
                  <p className="text-muted-foreground">
                    Try entering a city name and state to search live listings, or adjust your filters.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {properties.map(property => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      savedDealIds={savedDealIds}
                      onViewDetails={(id) => { setSelectedPropertyId(id); setDetailOpen(true) }}
                      onToggleSave={toggleSave}
                      onAnalyze={(p) => { setCalcProperty(p); setCalcOpen(true) }}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => searchProperties(page - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" /> Previous
                    </Button>
                    <span className="text-sm text-muted-foreground px-4">
                      Page {page} of {pages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= pages}
                      onClick={() => searchProperties(page + 1)}
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          {/* SAVED DEALS TAB */}
          <TabsContent value="saved" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Your Saved Deals</h2>
              <Button variant="outline" size="sm" onClick={loadSavedDeals} disabled={savedLoading}>
                <RefreshCw className={`h-4 w-4 mr-1 ${savedLoading ? 'animate-spin' : ''}`} /> Refresh
              </Button>
            </div>

            {savedLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
              </div>
            ) : savedDeals.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Bookmark className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-1">No saved deals yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Search for properties and save the ones that interest you.
                  </p>
                  <Button onClick={() => setActiveTab('search')}>
                    <Search className="h-4 w-4 mr-2" /> Find Deals
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {savedDeals.map(deal => (
                  <Card key={deal.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex flex-col sm:flex-row items-start gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <Badge variant="outline" className="capitalize">{deal.status}</Badge>
                            {deal.calculatedMetrics?.dealGrade && (
                              <GradeBadge grade={deal.calculatedMetrics.dealGrade} />
                            )}
                          </div>
                          {deal.property ? (
                            <>
                              <h3 className="font-semibold truncate">{deal.property.address.street}</h3>
                              <p className="text-sm text-muted-foreground">
                                {deal.property.address.city}, {deal.property.address.state} {deal.property.address.zip}
                              </p>
                              <p className="text-lg font-bold text-green-600 mt-1">
                                {formatCurrency(deal.property.listPrice)}
                              </p>
                            </>
                          ) : (
                            <p className="text-muted-foreground">Property data unavailable</p>
                          )}

                          {/* Saved metrics */}
                          {deal.calculatedMetrics && (
                            <div className="flex gap-4 mt-2 text-sm flex-wrap">
                              <span>Cap Rate: <strong>{formatPercent(deal.calculatedMetrics.capRate)}</strong></span>
                              <span>CoC: <strong>{formatPercent(deal.calculatedMetrics.cashOnCash)}</strong></span>
                              <span>Cash Flow: <strong className={deal.calculatedMetrics.monthlyCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}>
                                {formatCurrency(deal.calculatedMetrics.monthlyCashFlow)}/mo
                              </strong></span>
                            </div>
                          )}

                          {deal.notes && (
                            <p className="text-sm text-muted-foreground mt-2 italic">&ldquo;{deal.notes}&rdquo;</p>
                          )}
                        </div>

                        <div className="flex gap-2 flex-shrink-0">
                          {deal.property && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => { setSelectedPropertyId(deal.propertyId); setDetailOpen(true) }}
                              >
                                <Eye className="h-4 w-4 mr-1" /> View
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => { setCalcProperty(deal.property!); setCalcOpen(true) }}
                              >
                                <Calculator className="h-4 w-4 mr-1" /> Analyze
                              </Button>
                            </>
                          )}
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => toggleSave(deal.propertyId)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* STANDALONE CALCULATOR TAB */}
          <TabsContent value="calculator">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" /> Interactive Deal Calculator
                </CardTitle>
                <CardDescription>
                  Detailed underwriting lives in the full Interactive Deal Calculator under Toolkits.
                  Use it for complete assumptions, sensitivity, and projection analysis.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/toolkits/deal-calculator">
                  <Button>
                    Open Full Interactive Deal Calculator
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          {/* MAP VIEW TAB */}
          <TabsContent value="map">
            <PropertyMapView
              properties={properties}
              onViewDetails={(id) => {
                setSelectedPropertyId(id)
                setDetailOpen(true)
              }}
            />
          </TabsContent>

          {/* MARKET DATA TAB */}
          <TabsContent value="market">
            <MarketDataPanel />
          </TabsContent>

          {/* ALERTS TAB */}
          <TabsContent value="alerts">
            <SearchAlertsPanel />
          </TabsContent>
        </Tabs>
      </main>

      {/* Detail Dialog */}
      <PropertyDetailDialog
        propertyId={selectedPropertyId}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onAnalyze={(p) => { setCalcProperty(p); setCalcOpen(true) }}
        onToggleSave={toggleSave}
        savedDealIds={savedDealIds}
      />

      {/* Calculator Dialog */}
      <CalculatorDialog
        property={calcProperty}
        open={calcOpen}
        onClose={() => setCalcOpen(false)}
        onSave={saveAnalysis}
      />

      <AITutorBot />
    </div>
  )
}

// Standalone calculator (no specific property)
function StandaloneCalculator() {
  const [inputs, setInputs] = useState<CalculatorInputs>({
    purchasePrice: 150000,
    downPaymentPercent: 25,
    interestRate: 7.0,
    loanTermYears: 30,
    closingCostPercent: 3,
    repairCosts: 10000,
    monthlyRent: 1400,
    vacancyRate: 5,
    propertyManagementPercent: 10,
    maintenancePercent: 8,
    propertyTaxAnnual: 1800,
    insuranceAnnual: 1350,
    hoaMonthly: 0,
  })
  const [metrics, setMetrics] = useState<CalculatedMetrics | null>(null)

  useEffect(() => {
    const m = calculateProfitability(inputs.purchasePrice, inputs)
    setMetrics(m)
  }, [inputs])

  const updateInput = (key: keyof CalculatorInputs, value: number) => {
    setInputs(prev => ({ ...prev, [key]: value }))
  }

  const recommendations: Record<string, string> = {
    'A+': 'Exceptional deal — significantly exceeds target returns. Strong buy signal.',
    'A': 'Strong deal — exceeds target returns with healthy cash flow.',
    'B': 'Solid deal — meets minimum investment criteria. Worth considering.',
    'C': 'Marginal deal — thin margins. Proceed with caution.',
    'D': 'Poor deal — does not meet investment criteria. Consider passing.',
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" /> Section 8 Deal Calculator
          </CardTitle>
          <CardDescription>
            Enter any property details to calculate profitability. Plug in your own numbers to see how a deal stacks up.
          </CardDescription>
          <div>
            <Link href="/toolkits/deal-calculator">
              <Button variant="outline" size="sm">
                Open Full Interactive Deal Calculator
              </Button>
            </Link>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inputs */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Your Assumptions</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            {/* Financing */}
            <div className="space-y-3">
              <h5 className="font-medium text-sm flex items-center gap-2"><DollarSign className="h-4 w-4" /> Financing</h5>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Purchase Price ($)</Label>
                  <Input type="number" value={inputs.purchasePrice} onChange={e => updateInput('purchasePrice', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Down Payment (%)</Label>
                  <Input type="number" value={inputs.downPaymentPercent} onChange={e => updateInput('downPaymentPercent', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Interest Rate (%)</Label>
                  <Input type="number" step="0.1" value={inputs.interestRate} onChange={e => updateInput('interestRate', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Loan Term (yrs)</Label>
                  <Input type="number" value={inputs.loanTermYears} onChange={e => updateInput('loanTermYears', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Closing Costs (%)</Label>
                  <Input type="number" step="0.5" value={inputs.closingCostPercent} onChange={e => updateInput('closingCostPercent', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Repair Costs ($)</Label>
                  <Input type="number" value={inputs.repairCosts} onChange={e => updateInput('repairCosts', Number(e.target.value))} />
                </div>
              </div>
            </div>

            {/* Income */}
            <div className="space-y-3">
              <h5 className="font-medium text-sm flex items-center gap-2"><TrendingUp className="h-4 w-4" /> Income</h5>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Monthly Rent ($)</Label>
                  <Input type="number" value={inputs.monthlyRent} onChange={e => updateInput('monthlyRent', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Vacancy Rate (%)</Label>
                  <Input type="number" step="0.5" value={inputs.vacancyRate} onChange={e => updateInput('vacancyRate', Number(e.target.value))} />
                </div>
              </div>
            </div>

            {/* Expenses */}
            <div className="space-y-3">
              <h5 className="font-medium text-sm flex items-center gap-2"><Target className="h-4 w-4" /> Expenses</h5>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Property Mgmt (%)</Label>
                  <Input type="number" step="0.5" value={inputs.propertyManagementPercent} onChange={e => updateInput('propertyManagementPercent', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Maintenance (%)</Label>
                  <Input type="number" step="0.5" value={inputs.maintenancePercent} onChange={e => updateInput('maintenancePercent', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Property Tax/yr ($)</Label>
                  <Input type="number" value={inputs.propertyTaxAnnual} onChange={e => updateInput('propertyTaxAnnual', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">Insurance/yr ($)</Label>
                  <Input type="number" value={inputs.insuranceAnnual} onChange={e => updateInput('insuranceAnnual', Number(e.target.value))} />
                </div>
                <div>
                  <Label className="text-xs">HOA/mo ($)</Label>
                  <Input type="number" value={inputs.hoaMonthly} onChange={e => updateInput('hoaMonthly', Number(e.target.value))} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Analysis Results</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            {metrics && (
              <>
                <Card className="border-2" style={{ borderColor: DEAL_GRADE_THRESHOLDS[metrics.dealGrade].color }}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Deal Grade</p>
                        <div className="flex items-center gap-3 mt-1">
                          <GradeBadge grade={metrics.dealGrade} />
                          <span className="text-lg font-bold">{metrics.dealScore}/100</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Monthly Cash Flow</p>
                        <p className={`text-2xl font-bold ${metrics.monthlyCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(metrics.monthlyCashFlow)}
                        </p>
                      </div>
                    </div>
                    <ScoreMeter score={metrics.dealScore} />
                    <p className="text-sm mt-3 italic text-muted-foreground">
                      {recommendations[metrics.dealGrade]}
                    </p>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-3">
                  <MetricCard label="Cap Rate" value={formatPercent(metrics.capRate)} />
                  <MetricCard label="Cash-on-Cash Return" value={formatPercent(metrics.cashOnCash)} />
                  <MetricCard label="Annual NOI" value={formatCurrency(metrics.noi)} />
                  <MetricCard label="DSCR" value={metrics.dscr.toFixed(2)} />
                  <MetricCard label="Monthly Mortgage" value={formatCurrency(metrics.monthlyMortgage)} />
                  <MetricCard label="Total Cash Required" value={formatCurrency(metrics.totalCashRequired)} />
                  <MetricCard label="GRM" value={metrics.grm.toFixed(1)} />
                  <MetricCard label="Break-Even Occupancy" value={formatPercent(metrics.breakEvenOccupancy)} />
                  <MetricCard label="Annual Cash Flow" value={formatCurrency(metrics.annualCashFlow)} positive={metrics.annualCashFlow >= 0} />
                  <MetricCard label="Gross Monthly Income" value={formatCurrency(metrics.grossMonthlyIncome)} />
                </div>

                {/* Grading Legend */}
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h5 className="font-medium text-sm mb-2">Deal Grading Scale</h5>
                  <div className="grid grid-cols-5 gap-2 text-xs text-center">
                    {(Object.keys(DEAL_GRADE_THRESHOLDS) as DealGrade[]).map(grade => (
                      <div key={grade} className="p-2 rounded" style={{ backgroundColor: DEAL_GRADE_THRESHOLDS[grade].color + '20' }}>
                        <span className="font-bold" style={{ color: DEAL_GRADE_THRESHOLDS[grade].color }}>{grade}</span>
                        <div className="text-muted-foreground mt-0.5">
                          CoC ≥{DEAL_GRADE_THRESHOLDS[grade].cashOnCash}%
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ============================================
// Market Data Component (HUD FMR + Census)
// ============================================
function MarketDataPanel() {
  const [zip, setZip] = useState('')
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<any>(null)

  const fetchMarketData = async () => {
    if (!zip || !/^\d{5}$/.test(zip)) {
      toast.error('Enter a valid 5-digit ZIP code')
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/deal-engine/market-data?zip=${encodeURIComponent(zip)}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setData(json)
      if (!json.hasData) {
        toast.info('No data found for this ZIP. Make sure your API keys are configured.')
      }
    } catch {
      toast.error('Failed to fetch market data')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" /> Area Market Data
          </CardTitle>
          <CardDescription>
            Look up HUD Fair Market Rents, income limits, and Census demographics for any ZIP code. Data from HUD User API & US Census Bureau.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              placeholder="Enter ZIP code (e.g. 30301)"
              value={zip}
              onChange={e => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
              onKeyDown={e => e.key === 'Enter' && fetchMarketData()}
              className="max-w-xs"
            />
            <Button onClick={fetchMarketData} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
              Look Up
            </Button>
          </div>
        </CardContent>
      </Card>

      {data && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.fmr ? (
            <Card className="md:col-span-2 lg:col-span-1">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Home className="h-4 w-4 text-blue-600" /> HUD Fair Market Rents
                </CardTitle>
                <CardDescription className="text-xs">
                  {data.fmr.areaName || `ZIP ${data.zip}`} · FY {data.fmr.year}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-5 gap-2 text-center text-sm">
                  {[
                    { label: 'Studio', key: 'efficiency' },
                    { label: '1 BR', key: 'one_bedroom' },
                    { label: '2 BR', key: 'two_bedroom' },
                    { label: '3 BR', key: 'three_bedroom' },
                    { label: '4 BR', key: 'four_bedroom' },
                  ].map(r => (
                    <div key={r.key} className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded">
                      <div className="text-xs text-muted-foreground">{r.label}</div>
                      <div className="font-semibold">{formatCurrency(data.fmr.fmr[r.key])}</div>
                    </div>
                  ))}
                </div>
                {data.fmr.county && <p className="text-xs text-muted-foreground">County: {data.fmr.county}</p>}
                {data.fmr.metro && <p className="text-xs text-muted-foreground">Metro: {data.fmr.metro}</p>}
                {data.fmr.smallAreaFmr && <Badge variant="outline" className="text-xs">Small Area FMR</Badge>}
                <p className="text-xs text-muted-foreground italic">Source: HUD User API (huduser.gov)</p>
              </CardContent>
            </Card>
          ) : data.missingKeys?.hud ? (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">HUD API Key Not Set</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Add <code className="bg-muted px-1 rounded">HUD_API_TOKEN</code> to your .env file.
                      Register free at huduser.gov
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}

          {data.incomeLimits && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-4 w-4 text-purple-600" /> Area Income Limits
                </CardTitle>
                <CardDescription className="text-xs">{data.incomeLimits.areaName || `ZIP ${data.zip}`}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { label: 'Median Income', key: 'medianIncome', bold: true },
                    { label: 'Low Income (80% AMI)', key: 'lowIncome' },
                    { label: 'Very Low (50% AMI)', key: 'veryLowIncome' },
                    { label: 'Extremely Low (30% AMI)', key: 'extremelyLowIncome' },
                  ].map((row, i) => (
                    <div key={row.key}>
                      {i === 1 && <Separator className="my-1" />}
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{row.label}</span>
                        <span className={row.bold ? 'font-semibold' : 'font-medium'}>{formatCurrency(data.incomeLimits[row.key])}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground italic mt-3">Source: HUD User API</p>
              </CardContent>
            </Card>
          )}

          {data.census ? (
            <Card className="md:col-span-2 lg:col-span-1">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <PieChart className="h-4 w-4 text-green-600" /> Area Demographics
                </CardTitle>
                <CardDescription className="text-xs">ZIP {data.zip} · ACS 5-Year Estimates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { label: 'Population', value: data.census.totalPopulation.toLocaleString(), bold: true },
                    { label: 'Median Age', value: String(data.census.medianAge) },
                    { label: 'sep' },
                    { label: 'Median Household Income', value: formatCurrency(data.census.medianHouseholdIncome), bold: true },
                    { label: 'Median Home Value', value: formatCurrency(data.census.medianHomeValue) },
                    { label: 'Median Gross Rent', value: formatCurrency(data.census.medianGrossRent) },
                    { label: 'sep' },
                    { label: 'Poverty Rate', value: `${data.census.povertyRate}%` },
                    { label: 'Owner-Occupied', value: `${data.census.ownerOccupiedRate}%` },
                    { label: 'Renter-Occupied', value: `${data.census.renterOccupiedRate}%` },
                    { label: 'Vacancy Rate', value: `${data.census.vacancyRate}%` },
                  ].map((row, i) => row.label === 'sep' ? (
                    <Separator key={i} className="my-1" />
                  ) : (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{row.label}</span>
                      <span className={row.bold ? 'font-semibold' : 'font-medium'}>{row.value}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground italic mt-3">Source: US Census Bureau</p>
              </CardContent>
            </Card>
          ) : data.missingKeys?.census ? (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Census API Key Not Set</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Add <code className="bg-muted px-1 rounded">CENSUS_API_KEY</code> to your .env file.
                      Register free at api.census.gov
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      )}

    </div>
  )
}

// ============================================
// Map View Component (Leaflet + OpenStreetMap)
// ============================================
function PropertyMapView({ properties, onViewDetails }: {
  properties: DealEngineProperty[]
  onViewDetails: (id: string) => void
}) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [mapError, setMapError] = useState('')

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return
    let isCancelled = false

    const loadLeaflet = async () => {
      try {
        if (!document.querySelector('link[href*="leaflet"]')) {
          const link = document.createElement('link')
          link.rel = 'stylesheet'
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
          link.crossOrigin = ''
          document.head.appendChild(link)
        }

        const L = (await import('leaflet')).default

        if (isCancelled || !mapRef.current) return

        // Prevent "Map container is already initialized" in strict mode remounts.
        const existingLeafletId = (mapRef.current as any)._leaflet_id
        if (existingLeafletId) {
          delete (mapRef.current as any)._leaflet_id
        }

        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
          shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        })

        const map = L.map(mapRef.current!, {
          center: [39.8283, -98.5795],
          zoom: 4,
          scrollWheelZoom: true,
        })

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map)

        mapInstanceRef.current = map
        setMapLoaded(true)
      } catch (err) {
        console.error('Failed to load map:', err)
        setMapError('Failed to load map library')
      }
    }

    loadLeaflet()

    return () => {
      isCancelled = true
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
      if (mapRef.current && (mapRef.current as any)._leaflet_id) {
        delete (mapRef.current as any)._leaflet_id
      }
    }
  }, [])

  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return
    let isCancelled = false

    const loadMarkers = async () => {
      const L = (await import('leaflet')).default
      const map = mapInstanceRef.current
      if (isCancelled || !map || typeof map.eachLayer !== 'function') return

      map.eachLayer((layer: any) => {
        if (layer instanceof L.CircleMarker) {
          map.removeLayer(layer)
        }
      })

      const bounds: [number, number][] = []

      for (const property of properties) {
        let lat = property.address.latitude
        let lng = property.address.longitude

        // Geocode via Nominatim if no coordinates stored
        if (!lat || !lng) {
          try {
            const addr = [
              property.address.street,
              property.address.city,
              property.address.state,
              property.address.zip,
            ].filter(Boolean).join(', ')
            const geoRes = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(addr)}`,
              { headers: { 'Accept-Language': 'en' } }
            )
            const geoData = await geoRes.json()
            if (geoData[0]) {
              lat = parseFloat(geoData[0].lat)
              lng = parseFloat(geoData[0].lon)
            }
          } catch {
            // geocoding failed for this property, skip marker
          }
        }

        if (!lat || !lng || isCancelled) continue

        bounds.push([lat, lng])

        const grade = property.calculatedMetrics?.dealGrade || 'D'
        const gradeColors: Record<string, string> = {
          'A+': '#059669', 'A': '#10B981', 'B': '#F59E0B', 'C': '#F97316', 'D': '#EF4444'
        }
        const color = gradeColors[grade] || '#6B7280'

        const marker = L.circleMarker([lat, lng], {
          radius: 8,
          fillColor: color,
          color: '#fff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9,
        }).addTo(map)

        const metrics = property.calculatedMetrics
        const addr = property.address
        const popupHtml = `
          <div style="min-width:200px;font-family:system-ui;">
            <strong>${addr.street}</strong><br/>
            <span style="color:#666">${addr.city}, ${addr.state} ${addr.zip}</span><br/>
            <span style="color:#059669;font-weight:bold;font-size:16px;">${formatCurrency(property.listPrice)}</span><br/>
            ${property.beds ? `${property.beds}bd / ${property.baths || 0}ba` : ''}
            ${property.sqft ? ` · ${property.sqft.toLocaleString()} sqft` : ''}<br/>
            ${metrics ? `
              <div style="margin-top:4px;padding:4px 8px;background:${color}20;border-radius:4px;display:inline-block;">
                <span style="color:${color};font-weight:bold;">Grade ${grade}</span> · 
                Cap ${formatPercent(metrics.capRate)} · 
                CoC ${formatPercent(metrics.cashOnCash)}
              </div>
            ` : ''}
            <br/><a href="#" onclick="window.__dealEngineViewProperty('${property.id}');return false;" style="color:#1e40af;font-size:13px;">View Details →</a>
          </div>
        `
        marker.bindPopup(popupHtml)
      }

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 })
      }
    }

    ;(window as any).__dealEngineViewProperty = (id: string) => {
      onViewDetails(id)
    }

    loadMarkers()

    return () => {
      isCancelled = true
      delete (window as any).__dealEngineViewProperty
    }
  }, [properties, mapLoaded, onViewDetails])

  if (mapError) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <AlertCircle className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-muted-foreground">{mapError}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {properties.length > 0
            ? `Plotting ${properties.length} properties — addresses without GPS coords are geocoded automatically`
            : 'Search for properties first, then switch to Map View to see them pinned on the map'}
        </p>
        <div className="flex items-center gap-2 text-xs">
          {(['A+', 'A', 'B', 'C', 'D'] as const).map(g => (
            <span key={g} className="flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-full" style={{
                backgroundColor: DEAL_GRADE_THRESHOLDS[g].color
              }} />
              {g}
            </span>
          ))}
        </div>
      </div>
      <div
        ref={mapRef}
        className="w-full rounded-lg border overflow-hidden"
        style={{ height: '500px' }}
      />
      <p className="text-xs text-muted-foreground text-center">
        Map tiles by OpenStreetMap — 100% free, no API key required
      </p>
    </div>
  )
}

// ============================================
// Search Alerts Component
// ============================================
function SearchAlertsPanel() {
  const [alerts, setAlerts] = useState<SearchAlert[]>([])
  const [savedAlertMatches, setSavedAlertMatches] = useState(0)
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)

  const [newName, setNewName] = useState('')
  const [newState, setNewState] = useState('')
  const [newCity, setNewCity] = useState('')
  const [newZip, setNewZip] = useState('')
  const [newPriceMin, setNewPriceMin] = useState('')
  const [newPriceMax, setNewPriceMax] = useState('')
  const [newBedsMin, setNewBedsMin] = useState('')
  const [newFrequency, setNewFrequency] = useState<'daily' | 'weekly' | 'realtime'>('daily')
  const [showForm, setShowForm] = useState(false)

  const loadAlerts = useCallback(async () => {
    try {
      const [alertsRes, savedRes] = await Promise.all([
        fetch('/api/deal-engine/alerts'),
        fetch('/api/deal-engine/saved'),
      ])

      const alertsData = await alertsRes.json()
      const savedData = await savedRes.json()
      if (!alertsRes.ok) throw new Error(alertsData.error)
      setAlerts(alertsData.alerts || [])

      if (savedRes.ok) {
        const matched = (savedData.savedDeals || []).filter((deal: SavedDeal) =>
          typeof deal.notes === 'string' && deal.notes.startsWith('Matched alert:')
        )
        setSavedAlertMatches(matched.length)
      }
    } catch {
      toast.error('Failed to load alerts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadAlerts() }, [loadAlerts])

  const createAlert = async () => {
    setCreating(true)
    try {
      const criteria: Record<string, any> = {}
      if (newState) criteria.state = newState
      if (newCity) criteria.city = newCity
      if (newZip) criteria.zip = newZip
      if (newPriceMin) criteria.priceMin = Number(newPriceMin)
      if (newPriceMax) criteria.priceMax = Number(newPriceMax)
      if (newBedsMin) criteria.bedsMin = Number(newBedsMin)

      if (Object.keys(criteria).length === 0) {
        toast.error('Add at least one search criterion')
        setCreating(false)
        return
      }

      const res = await fetch('/api/deal-engine/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName || 'Search Alert',
          criteria,
          frequency: newFrequency,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setAlerts(prev => [data.alert, ...prev])
      setShowForm(false)
      setNewName(''); setNewState(''); setNewCity(''); setNewZip('')
      setNewPriceMin(''); setNewPriceMax(''); setNewBedsMin('')
      toast.success('Search alert created!')
    } catch (err: any) {
      toast.error(err.message || 'Failed to create alert')
    } finally {
      setCreating(false)
    }
  }

  const toggleAlert = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch('/api/deal-engine/alerts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive }),
      })
      if (!res.ok) throw new Error()
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, isActive } : a))
      toast.success(isActive ? 'Alert activated' : 'Alert paused')
    } catch {
      toast.error('Failed to update alert')
    }
  }

  const deleteAlert = async (id: string) => {
    try {
      const res = await fetch(`/api/deal-engine/alerts?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setAlerts(prev => prev.filter(a => a.id !== id))
      toast.success('Alert deleted')
    } catch {
      toast.error('Failed to delete alert')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Bell className="h-5 w-5" /> Search Alerts
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Get notified when new properties match your criteria
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" /> New Alert
        </Button>
      </div>

      <Card>
        <CardContent className="pt-5 flex items-center justify-between gap-3">
          <div>
            <p className="font-medium text-sm">Saved Alerts</p>
            <p className="text-xs text-muted-foreground mt-1">
              {savedAlertMatches} matched propert{savedAlertMatches === 1 ? 'y' : 'ies'} saved from your alerts.
            </p>
          </div>
          <Link href="/deal-engine" className="shrink-0">
            <Button variant="outline" size="sm">
              View Saved Deals
            </Button>
          </Link>
        </CardContent>
      </Card>

      {showForm && (
        <Card className="border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Create Search Alert</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-xs">Alert Name</Label>
              <Input
                placeholder="e.g. Atlanta 3BR Under $200K"
                value={newName}
                onChange={e => setNewName(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <Label className="text-xs">State</Label>
                <Select value={newState} onValueChange={setNewState}>
                  <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any State</SelectItem>
                    {US_STATES.map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">City</Label>
                <Input placeholder="City" value={newCity} onChange={e => setNewCity(e.target.value)} />
              </div>
              <div>
                <Label className="text-xs">ZIP</Label>
                <Input placeholder="ZIP" value={newZip} onChange={e => setNewZip(e.target.value)} />
              </div>
              <div>
                <Label className="text-xs">Min Beds</Label>
                <Select value={newBedsMin} onValueChange={setNewBedsMin}>
                  <SelectTrigger><SelectValue placeholder="Any" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="1">1+</SelectItem>
                    <SelectItem value="2">2+</SelectItem>
                    <SelectItem value="3">3+</SelectItem>
                    <SelectItem value="4">4+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Min Price</Label>
                <Input type="number" placeholder="e.g. 50000" value={newPriceMin} onChange={e => setNewPriceMin(e.target.value)} />
              </div>
              <div>
                <Label className="text-xs">Max Price</Label>
                <Input type="number" placeholder="e.g. 300000" value={newPriceMax} onChange={e => setNewPriceMax(e.target.value)} />
              </div>
              <div>
                <Label className="text-xs">Frequency</Label>
                <Select value={newFrequency} onValueChange={v => setNewFrequency(v as any)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realtime">Real-time</SelectItem>
                    <SelectItem value="daily">Daily Digest</SelectItem>
                    <SelectItem value="weekly">Weekly Summary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={createAlert} disabled={creating}>
                {creating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Bell className="h-4 w-4 mr-2" />}
                Create Alert
              </Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : alerts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BellOff className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
            <h3 className="font-semibold mb-1">No search alerts yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create an alert to get notified when new Section 8 properties match your criteria.
            </p>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" /> Create Your First Alert
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {alerts.map(alert => {
            const c = alert.criteria as any || {}
            const criteriaLabels: string[] = []
            if (c.state) criteriaLabels.push(c.state)
            if (c.city) criteriaLabels.push(c.city)
            if (c.zip) criteriaLabels.push(`ZIP ${c.zip}`)
            if (c.priceMin || c.priceMax) {
              criteriaLabels.push(
                `${c.priceMin ? formatCurrency(c.priceMin) : '$0'} - ${c.priceMax ? formatCurrency(c.priceMax) : 'No max'}`
              )
            }
            if (c.bedsMin) criteriaLabels.push(`${c.bedsMin}+ beds`)

            return (
              <Card key={alert.id} className={!alert.isActive ? 'opacity-60' : ''}>
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold">{alert.name || 'Search Alert'}</h3>
                        <Badge variant={alert.isActive ? 'default' : 'secondary'} className="text-xs">
                          {alert.isActive ? 'Active' : 'Paused'}
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">{alert.frequency}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {criteriaLabels.map((label, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{label}</Badge>
                        ))}
                      </div>
                      {alert.lastSent && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Last sent: {new Date(alert.lastSent).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={alert.isActive}
                        onCheckedChange={(checked) => toggleAlert(alert.id, checked)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => deleteAlert(alert.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
