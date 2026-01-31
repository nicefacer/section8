'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SensitivityResult, formatCurrency } from '../lib/calculations'
import { AlertTriangle, CheckCircle, TrendingDown, TrendingUp, BarChart2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface SensitivityAnalysisProps {
  sensitivity: SensitivityResult[]
  baseCashFlow: number
}

export default function SensitivityAnalysis({ sensitivity, baseCashFlow }: SensitivityAnalysisProps) {
  const positiveScenarios = sensitivity.filter(s => s.stillPositive).length
  const totalScenarios = sensitivity.length
  const passesStressTest = positiveScenarios >= totalScenarios - 1 // Allow 1 failure
  
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart2 className="h-5 w-5" />
            Sensitivity Analysis
          </CardTitle>
          <Badge variant={passesStressTest ? 'default' : 'destructive'}>
            {positiveScenarios}/{totalScenarios} Pass
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Base Case */}
        <div className="p-3 bg-primary/10 rounded-lg border border-primary/30">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Base Case Cash Flow</span>
            <span className="font-bold text-primary">{formatCurrency(baseCashFlow)}/mo</span>
          </div>
        </div>
        
        {/* Scenarios */}
        <div className="space-y-2">
          {sensitivity.map((scenario, index) => {
            const isPositiveAdjustment = scenario.adjustment.includes('+') && scenario.scenario.includes('FMR')
            const isUpside = scenario.cashFlowChange > 0
            
            return (
              <div 
                key={index}
                className={`p-3 rounded-lg border ${
                  scenario.stillPositive 
                    ? isUpside 
                      ? 'bg-emerald-500/5 border-emerald-500/20' 
                      : 'bg-green-500/5 border-green-500/20'
                    : 'bg-red-500/5 border-red-500/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {scenario.stillPositive ? (
                      isUpside ? (
                        <TrendingUp className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                    )}
                    <div>
                      <span className="text-sm font-medium">{scenario.scenario}</span>
                      <span className="text-xs text-muted-foreground ml-2">({scenario.adjustment})</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${scenario.stillPositive ? isUpside ? 'text-emerald-500' : 'text-green-600' : 'text-red-500'}`}>
                      {formatCurrency(scenario.newCashFlow)}
                    </div>
                    <div className={`text-xs ${scenario.cashFlowChange >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {scenario.cashFlowChange >= 0 ? '+' : ''}{formatCurrency(scenario.cashFlowChange)}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        
        {/* Summary */}
        <div className={`p-3 rounded-lg ${passesStressTest ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
          {passesStressTest ? (
            <div className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-green-600 dark:text-green-400">
                  Passes Stress Test
                </div>
                <div className="text-xs text-muted-foreground">
                  This deal maintains positive cash flow in {positiveScenarios} of {totalScenarios} adverse scenarios. 
                  The property can withstand market fluctuations.
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-red-600 dark:text-red-400">
                  Fails Stress Test
                </div>
                <div className="text-xs text-muted-foreground">
                  Cash flow goes negative in {totalScenarios - positiveScenarios} scenarios. 
                  This deal has thin margins - consider negotiating a lower price or reducing expenses.
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Interpretation Guide */}
        <div className="text-xs text-muted-foreground p-2 bg-muted/20 rounded">
          <strong>How to interpret:</strong> A strong Section 8 deal should maintain positive cash flow 
          even when rents drop 10% or expenses increase 15%. If multiple scenarios show negative cash flow, 
          the deal has thin margins.
        </div>
      </CardContent>
    </Card>
  )
}
