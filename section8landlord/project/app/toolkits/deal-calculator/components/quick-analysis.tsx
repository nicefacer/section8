'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { UseCalculatorReturn } from '../hooks/use-calculator'
import { formatCurrency, formatPercent, getFMRForZip } from '../lib/calculations'
import { DEAL_RATINGS } from '../lib/constants'
import { Zap, ArrowRight, CheckCircle, XCircle, AlertTriangle } from 'lucide-react'

interface QuickAnalysisProps {
  calculator: UseCalculatorReturn
}

export default function QuickAnalysis({ calculator }: QuickAnalysisProps) {
  const [quickInputs, setQuickInputs] = useState({
    purchasePrice: '',
    monthlyRent: '',
    downPayment: '25',
    units: '2',
    zipCode: '',
  })
  
  const [analyzed, setAnalyzed] = useState(false)
  
  const handleQuickAnalyze = () => {
    const purchasePrice = parseFloat(quickInputs.purchasePrice) || 0
    const monthlyRent = parseFloat(quickInputs.monthlyRent) || 0
    const downPaymentPercent = parseFloat(quickInputs.downPayment) / 100 || 0.25
    const units = parseInt(quickInputs.units) || 2
    
    // Update calculator state
    calculator.setAcquisition({ purchasePrice })
    calculator.setProperty({ units, bedrooms: 2, address: '', unitMix: `${units}x 2BR`, yearBuilt: 2000, sqft: 1000 * units, condition: 'light-rehab' })
    calculator.setFinancing({ downPaymentPercent })
    calculator.setIncome({ 
      fmr: monthlyRent,
      paymentStandardPercent: 1.0,
      utilityAllowance: 150,
      tenantPaysUtilities: true,
      zipCode: quickInputs.zipCode
    })
    
    setAnalyzed(true)
  }
  
  const handleFMRLookup = () => {
    if (quickInputs.zipCode.length === 5) {
      const fmr = getFMRForZip(quickInputs.zipCode, 2)
      setQuickInputs(prev => ({ ...prev, monthlyRent: fmr.toString() }))
    }
  }
  
  const rating = analyzed ? DEAL_RATINGS[calculator.calculated.dealRating] : null
  
  // Quick rules of thumb
  const rentToPrice = quickInputs.purchasePrice && quickInputs.monthlyRent 
    ? (parseFloat(quickInputs.monthlyRent) * parseInt(quickInputs.units || '1')) / parseFloat(quickInputs.purchasePrice)
    : 0
  
  const passes1Percent = rentToPrice >= 0.01
  const passes15Percent = rentToPrice >= 0.015
  const passes2Percent = rentToPrice >= 0.02
  
  return (
    <div className="max-w-2xl mx-auto">
      <Card className="border-2 border-primary/30">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-2xl">
            <Zap className="h-6 w-6 text-yellow-500" />
            Quick Deal Analyzer
          </CardTitle>
          <CardDescription>
            Screen potential deals in seconds with just 5 inputs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quick Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quick-price">Purchase Price</Label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  id="quick-price"
                  type="number"
                  placeholder="130000"
                  value={quickInputs.purchasePrice}
                  onChange={(e) => setQuickInputs(prev => ({ ...prev, purchasePrice: e.target.value }))}
                  className="pl-7 text-lg"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="quick-rent">Section 8 Rent (per unit)</Label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  id="quick-rent"
                  type="number"
                  placeholder="1250"
                  value={quickInputs.monthlyRent}
                  onChange={(e) => setQuickInputs(prev => ({ ...prev, monthlyRent: e.target.value }))}
                  className="pl-7 text-lg"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="quick-down">Down Payment %</Label>
              <div className="relative mt-1">
                <Input
                  id="quick-down"
                  type="number"
                  placeholder="25"
                  value={quickInputs.downPayment}
                  onChange={(e) => setQuickInputs(prev => ({ ...prev, downPayment: e.target.value }))}
                  className="text-lg"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">%</span>
              </div>
            </div>
            
            <div>
              <Label htmlFor="quick-units">Number of Units</Label>
              <Input
                id="quick-units"
                type="number"
                placeholder="2"
                value={quickInputs.units}
                onChange={(e) => setQuickInputs(prev => ({ ...prev, units: e.target.value }))}
                className="text-lg mt-1"
              />
            </div>
            
            <div className="md:col-span-2">
              <Label htmlFor="quick-zip">ZIP Code (for FMR lookup)</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  id="quick-zip"
                  placeholder="30310"
                  value={quickInputs.zipCode}
                  onChange={(e) => setQuickInputs(prev => ({ ...prev, zipCode: e.target.value }))}
                  maxLength={5}
                  className="text-lg"
                />
                <Button 
                  variant="secondary"
                  onClick={handleFMRLookup}
                  disabled={quickInputs.zipCode.length !== 5}
                >
                  Look Up FMR
                </Button>
              </div>
            </div>
          </div>
          
          {/* Instant Rent-to-Price Check */}
          {quickInputs.purchasePrice && quickInputs.monthlyRent && (
            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="text-sm font-medium mb-2">Instant Rent-to-Price Check:</div>
              <div className="flex items-center gap-4">
                <div className="text-2xl font-bold">
                  {(rentToPrice * 100).toFixed(2)}%
                </div>
                <div className="flex gap-2">
                  <Badge variant={passes1Percent ? 'default' : 'destructive'}>
                    {passes1Percent ? <CheckCircle className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
                    1% Rule
                  </Badge>
                  <Badge variant={passes15Percent ? 'default' : 'secondary'}>
                    {passes15Percent ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertTriangle className="h-3 w-3 mr-1" />}
                    1.5% Target
                  </Badge>
                  {passes2Percent && (
                    <Badge className="bg-emerald-500">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      2%+ Excellent
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Analyze Button */}
          <Button 
            className="w-full h-12 text-lg"
            onClick={handleQuickAnalyze}
            disabled={!quickInputs.purchasePrice || !quickInputs.monthlyRent}
          >
            <Zap className="h-5 w-5 mr-2" />
            Analyze This Deal
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
          
          {/* Quick Results */}
          {analyzed && rating && (
            <div className="space-y-4 pt-4 border-t">
              <div className={`p-6 rounded-lg ${rating.bgColor}/10 border-2 ${rating.borderColor} text-center`}>
                <div className="text-5xl mb-2">{rating.emoji}</div>
                <div className={`text-2xl font-bold ${rating.textColor}`}>
                  {rating.label}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  Score: {calculator.calculated.dealScore}/100
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-muted/30 rounded-lg text-center">
                  <div className="text-xs text-muted-foreground">Monthly Cash Flow</div>
                  <div className={`text-lg font-bold ${calculator.calculated.monthlyCashFlow >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {formatCurrency(calculator.calculated.monthlyCashFlow)}
                  </div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg text-center">
                  <div className="text-xs text-muted-foreground">Per Unit/Month</div>
                  <div className="text-lg font-bold text-primary">
                    {formatCurrency(calculator.calculated.cashFlowPerUnit)}
                  </div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg text-center">
                  <div className="text-xs text-muted-foreground">Cash-on-Cash ROI</div>
                  <div className="text-lg font-bold text-primary">
                    {formatPercent(calculator.calculated.cashOnCashRoi)}
                  </div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg text-center">
                  <div className="text-xs text-muted-foreground">Total Cash Needed</div>
                  <div className="text-lg font-bold">
                    {formatCurrency(calculator.calculated.totalCashRequired)}
                  </div>
                </div>
              </div>
              
              <p className="text-sm text-center text-muted-foreground">
                Switch to <strong>Full Calculator</strong> tab for detailed analysis, sensitivity testing, and 10-year projections.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Quick Tips */}
      <div className="mt-6 p-4 bg-muted/30 rounded-lg">
        <h3 className="font-semibold mb-2">💡 Quick Screening Tips:</h3>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• <strong>Rent-to-Price 1.5%+</strong> = Good Section 8 deal potential</li>
          <li>• <strong>Rent-to-Price 2%+</strong> = Excellent opportunity, move fast</li>
          <li>• <strong>Under 1%</strong> = Likely won't cash flow, skip or negotiate hard</li>
          <li>• Always verify FMR on the HUD website before making offers</li>
        </ul>
      </div>
    </div>
  )
}
