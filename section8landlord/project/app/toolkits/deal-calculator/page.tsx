'use client'

import { useEffect, useState } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Lock } from 'lucide-react'
import { 
  Calculator, 
  Building2, 
  DollarSign, 
  TrendingUp, 
  FileDown,
  RotateCcw,
  Lightbulb,
  ChevronRight,
  Home,
  Banknote,
  PiggyBank,
  BarChart3,
  Target,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react'
import Link from 'next/link'
import { useCalculator } from './hooks/use-calculator'
import {
  PropertyInfoSection,
  AcquisitionSection,
  FinancingSection,
  IncomeSection,
  ExpensesSection,
  CashFlowDashboard,
  MetricsDisplay,
  DealRating,
  SensitivityAnalysis,
  ProjectionCharts,
  QuickAnalysis,
} from './components'
import { formatCurrency, formatPercent } from './lib/calculations'
import { DEAL_RATINGS } from './lib/constants'

export default function DealCalculatorPage() {
  const calculator = useCalculator()
  const [activeTab, setActiveTab] = useState('full')
  const [showProjections, setShowProjections] = useState(false)
  const [planTier, setPlanTier] = useState<'FREE' | 'PAID' | null>(null)

  // Fetch the caller's plan tier so we know whether to render the read-only banner
  useEffect(() => {
    let mounted = true
    fetch('/api/auth/me-plan', { method: 'GET' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!mounted) return
        if (data?.plan === 'FREE') setPlanTier('FREE')
        else if (data?.plan) setPlanTier('PAID')
        else setPlanTier(null) // unauthenticated → no banner
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [])

  const isReadOnly = planTier === 'FREE'
  const rating = DEAL_RATINGS[calculator.calculated.dealRating]
  
  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Link href="/toolkits" className="hover:text-primary">Toolkits</Link>
            <ChevronRight className="h-4 w-4" />
            <span>Deal Calculator</span>
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold flex items-center gap-3">
                <Calculator className="h-8 w-8 text-primary" />
                Section 8 Deal Calculator
              </h1>
              <p className="text-muted-foreground mt-2 max-w-2xl">
                Analyze any Section 8 property in 30 seconds. Get instant cash flow projections, ROI calculations, 
                and expense breakdowns with Section 8-specific metrics.
              </p>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={calculator.resetToDefaults}
                disabled={isReadOnly}
                title={isReadOnly ? 'Upgrade to Standard or higher to reset' : undefined}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                disabled={isReadOnly}
                title={isReadOnly ? 'PDF export is a Standard+ feature' : undefined}
              >
                <FileDown className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
            </div>
          </div>

          {isReadOnly && (
            <div className="mt-6 rounded-lg border-2 border-yellow-500/40 bg-yellow-500/10 px-4 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold text-foreground">Calculator preview (read-only)</div>
                  <p className="text-sm text-muted-foreground">
                    You're on the Free plan. You can change inputs and see numbers, but saving deals,
                    sensitivity analysis, and PDF export are unlocked on Standard and above.
                  </p>
                </div>
              </div>
              <Button asChild size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold">
                <Link href="/funnel/pricing">Upgrade Plan</Link>
              </Button>
            </div>
          )}
        </div>
        
        {/* Quick Example Buttons */}
        <Card className="mb-6 bg-muted/30">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-yellow-500" />
                Load Example Deal:
              </span>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => calculator.loadExample('duplex')}
              >
                <Building2 className="h-4 w-4 mr-2" />
                Duplex (Atlanta)
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => calculator.loadExample('triplex')}
              >
                <Building2 className="h-4 w-4 mr-2" />
                Triplex (Birmingham)
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => calculator.loadExample('quad')}
              >
                <Building2 className="h-4 w-4 mr-2" />
                Quadplex (Cleveland)
              </Button>
            </div>
          </CardContent>
        </Card>
        
        {/* Mode Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="quick">⚡ Quick Analysis</TabsTrigger>
            <TabsTrigger value="full">📊 Full Calculator</TabsTrigger>
          </TabsList>
          
          <TabsContent value="quick" className="mt-6">
            <QuickAnalysis calculator={calculator} />
          </TabsContent>
          
          <TabsContent value="full" className="mt-6">
            {/* Live Results Banner */}
            <div className={`mb-6 p-4 rounded-lg border-2 ${rating.borderColor} bg-gradient-to-r from-background to-muted/50`}>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`text-4xl`}>{rating.emoji}</div>
                  <div>
                    <div className={`text-lg font-bold ${rating.textColor}`}>
                      {rating.label}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Score: {calculator.calculated.dealScore}/100
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(calculator.calculated.monthlyCashFlow)}
                    </div>
                    <div className="text-xs text-muted-foreground">Monthly Cash Flow</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(calculator.calculated.cashFlowPerUnit)}
                    </div>
                    <div className="text-xs text-muted-foreground">Per Unit/Month</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {formatPercent(calculator.calculated.cashOnCashRoi)}
                    </div>
                    <div className="text-xs text-muted-foreground">Cash-on-Cash ROI</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">
                      {formatPercent(calculator.calculated.rentToPrice, 2)}
                    </div>
                    <div className="text-xs text-muted-foreground">Rent-to-Price</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Main Calculator Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Inputs */}
              <div className="lg:col-span-2 space-y-6">
                {/* Property Information */}
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Home className="h-5 w-5 text-blue-500" />
                      Property Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PropertyInfoSection 
                      property={calculator.state.property}
                      setProperty={calculator.setProperty}
                    />
                  </CardContent>
                </Card>
                
                {/* Acquisition Costs */}
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <DollarSign className="h-5 w-5 text-green-500" />
                      Acquisition Costs
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <AcquisitionSection 
                      acquisition={calculator.state.acquisition}
                      setAcquisition={calculator.setAcquisition}
                      calculated={calculator.calculated}
                    />
                  </CardContent>
                </Card>
                
                {/* Financing */}
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Banknote className="h-5 w-5 text-purple-500" />
                      Financing
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FinancingSection 
                      financing={calculator.state.financing}
                      setFinancing={calculator.setFinancing}
                      calculated={calculator.calculated}
                      purchasePrice={calculator.state.acquisition.purchasePrice}
                    />
                  </CardContent>
                </Card>
                
                {/* Section 8 Income */}
                <Card className="border-primary/50 bg-primary/5">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Building2 className="h-5 w-5 text-primary" />
                      Section 8 Rental Income
                      <Badge variant="secondary" className="ml-2">Section 8 Specific</Badge>
                    </CardTitle>
                    <CardDescription>
                      Calculate your actual contract rent after utility allowance deductions
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <IncomeSection 
                      income={calculator.state.income}
                      setIncome={calculator.setIncome}
                      units={calculator.state.property.units}
                      bedrooms={calculator.state.property.bedrooms}
                      calculated={calculator.calculated}
                    />
                  </CardContent>
                </Card>
                
                {/* Operating Expenses */}
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <PiggyBank className="h-5 w-5 text-orange-500" />
                      Operating Expenses
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ExpensesSection 
                      expenses={calculator.state.expenses}
                      setExpenses={calculator.setExpenses}
                      units={calculator.state.property.units}
                      grossIncome={calculator.calculated.grossMonthlyIncome}
                      calculated={calculator.calculated}
                    />
                  </CardContent>
                </Card>
              </div>
              
              {/* Right Column - Results */}
              <div className="space-y-6">
                {/* Deal Rating */}
                <DealRating calculated={calculator.calculated} />
                
                {/* Cash Flow Dashboard */}
                <CashFlowDashboard calculated={calculator.calculated} />
                
                {/* Key Metrics */}
                <MetricsDisplay calculated={calculator.calculated} />
                
                {/* Sensitivity Analysis */}
                <SensitivityAnalysis 
                  sensitivity={calculator.sensitivity}
                  baseCashFlow={calculator.calculated.monthlyCashFlow}
                />
              </div>
            </div>
            
            {/* 10-Year Projections */}
            <div className="mt-8">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-primary" />
                      10-Year Cash Flow Projections
                    </CardTitle>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setShowProjections(!showProjections)}
                    >
                      {showProjections ? 'Hide' : 'Show'} Projections
                    </Button>
                  </div>
                  <CardDescription>
                    Projected returns with 3% rent appreciation and 2.5% expense inflation
                  </CardDescription>
                </CardHeader>
                {showProjections && (
                  <CardContent>
                    <ProjectionCharts projections={calculator.projections} />
                  </CardContent>
                )}
              </Card>
            </div>
            
            {/* Course CTA */}
            <Card className="mt-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/30">
              <CardContent className="py-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-1">Need Expert Deal Review?</h3>
                    <p className="text-sm text-muted-foreground">
                      Our experts will analyze your deal and provide detailed feedback for just $97
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button asChild variant="outline">
                      <Link href="/deal-review">
                        Submit Deal for Review
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link href="/course">
                        Learn the Full System
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>
            This calculator uses Section 8-specific metrics including FMR caps, utility allowances, and HAP contract terms.
          </p>
          <p className="mt-1">
            Always verify payment standards with your local PHA before making offers.
          </p>
        </div>
      </main>
      
      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  )
}
