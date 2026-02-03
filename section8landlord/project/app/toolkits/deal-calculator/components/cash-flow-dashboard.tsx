'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CalculatedValues, formatCurrency } from '../lib/calculations'
import { TrendingUp, TrendingDown, Minus, ArrowRight, DollarSign } from 'lucide-react'

interface CashFlowDashboardProps {
  calculated: CalculatedValues
}

export default function CashFlowDashboard({ calculated }: CashFlowDashboardProps) {
  const isPositive = calculated.monthlyCashFlow > 0
  const isBreakEven = Math.abs(calculated.monthlyCashFlow) < 50
  
  return (
    <Card className={`${isPositive ? 'border-green-500/50' : 'border-red-500/50'}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Cash Flow Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Cash Flow Visualization */}
        <div className="space-y-3">
          {/* Income */}
          <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Gross Income</span>
            </div>
            <span className="font-bold text-green-600 dark:text-green-400">
              +{formatCurrency(calculated.grossMonthlyIncome)}
            </span>
          </div>
          
          {/* Operating Expenses */}
          <div className="flex items-center justify-between p-3 bg-orange-500/10 rounded-lg">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-orange-500" />
              <span className="text-sm font-medium">Operating Expenses</span>
            </div>
            <span className="font-bold text-orange-600 dark:text-orange-400">
              -{formatCurrency(calculated.totalMonthlyExpenses)}
            </span>
          </div>
          
          {/* NOI */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border-l-4 border-blue-500">
            <div className="flex items-center gap-2">
              <ArrowRight className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">NOI (Net Operating Income)</span>
            </div>
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {formatCurrency(calculated.noi)}
            </span>
          </div>
          
          {/* Debt Service */}
          {calculated.monthlyDebtService > 0 && (
            <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-red-500" />
                <span className="text-sm font-medium">Debt Service (Mortgage)</span>
              </div>
              <span className="font-bold text-red-600 dark:text-red-400">
                -{formatCurrency(calculated.monthlyDebtService)}
              </span>
            </div>
          )}
          
          {/* Net Cash Flow */}
          <div className={`p-4 rounded-lg border-2 ${isPositive ? 'bg-green-500/10 border-green-500' : isBreakEven ? 'bg-gray-500/10 border-gray-500' : 'bg-red-500/10 border-red-500'}`}>
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-1">Net Monthly Cash Flow</div>
              <div className={`text-3xl font-bold ${isPositive ? 'text-green-500' : isBreakEven ? 'text-gray-500' : 'text-red-500'}`}>
                {formatCurrency(calculated.monthlyCashFlow)}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {formatCurrency(calculated.annualCashFlow)}/year
              </div>
            </div>
          </div>
        </div>
        
        {/* Per Unit Cash Flow */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 bg-muted/30 rounded-lg text-center">
            <div className="text-muted-foreground text-xs">Per Unit Monthly</div>
            <div className={`text-lg font-bold ${calculated.cashFlowPerUnit >= 300 ? 'text-green-500' : calculated.cashFlowPerUnit >= 150 ? 'text-yellow-500' : 'text-red-500'}`}>
              {formatCurrency(calculated.cashFlowPerUnit)}
            </div>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg text-center">
            <div className="text-muted-foreground text-xs">Break-Even Occupancy</div>
            <div className={`text-lg font-bold ${calculated.breakEvenOccupancy <= 0.75 ? 'text-green-500' : calculated.breakEvenOccupancy <= 0.90 ? 'text-yellow-500' : 'text-red-500'}`}>
              {(calculated.breakEvenOccupancy * 100).toFixed(0)}%
            </div>
          </div>
        </div>
        
        {/* Cash Flow Target Guide */}
        <div className="text-xs text-muted-foreground p-3 bg-muted/20 rounded">
          <strong>Section 8 Cash Flow Targets:</strong>
          <ul className="mt-1 space-y-1">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500"></span>
              Excellent: $500+/unit/month
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              Good: $300-500/unit/month
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
              Marginal: $150-300/unit/month
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              Avoid: &lt;$150/unit/month
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
