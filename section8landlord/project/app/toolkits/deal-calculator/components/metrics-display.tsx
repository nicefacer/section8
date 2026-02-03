'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CalculatedValues, formatCurrency, formatPercent } from '../lib/calculations'
import { TOOLTIPS } from '../lib/constants'
import { HelpCircle, CheckCircle, XCircle, TrendingUp } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface MetricsDisplayProps {
  calculated: CalculatedValues
}

interface MetricRowProps {
  label: string
  value: string | number
  tooltip?: string
  target?: string
  isGood?: boolean
  isBad?: boolean
}

function MetricRow({ label, value, tooltip, target, isGood, isBad }: MetricRowProps) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-muted last:border-0">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{label}</span>
        {tooltip && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p>{tooltip}</p>
                {target && <p className="mt-1 font-medium">Target: {target}</p>}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className={`font-bold ${isGood ? 'text-green-500' : isBad ? 'text-red-500' : ''}`}>
          {value}
        </span>
        {isGood !== undefined && (
          isGood ? (
            <CheckCircle className="h-4 w-4 text-green-500" />
          ) : isBad ? (
            <XCircle className="h-4 w-4 text-red-500" />
          ) : null
        )}
      </div>
    </div>
  )
}

export default function MetricsDisplay({ calculated }: MetricsDisplayProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Key Investment Metrics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          <MetricRow
            label="Cash-on-Cash ROI"
            value={formatPercent(calculated.cashOnCashRoi)}
            tooltip={TOOLTIPS.cashOnCash}
            target="15%+ for Section 8"
            isGood={calculated.cashOnCashRoi >= 0.15}
            isBad={calculated.cashOnCashRoi < 0.10}
          />
          
          <MetricRow
            label="Cap Rate"
            value={formatPercent(calculated.capRate)}
            tooltip={TOOLTIPS.capRate}
            target="Varies by market (typically 6-10%)"
            isGood={calculated.capRate >= 0.08}
            isBad={calculated.capRate < 0.05}
          />
          
          <MetricRow
            label="DSCR"
            value={calculated.dscr > 10 ? '∞' : calculated.dscr.toFixed(2)}
            tooltip={TOOLTIPS.dscr}
            target="1.25+ (Lenders require 1.20+)"
            isGood={calculated.dscr >= 1.25}
            isBad={calculated.dscr < 1.20 && calculated.dscr < 10}
          />
          
          <MetricRow
            label="Rent-to-Price"
            value={formatPercent(calculated.rentToPrice, 2)}
            tooltip="Monthly rent ÷ Purchase price. Higher is better."
            target="1.5%+ for Section 8"
            isGood={calculated.rentToPrice >= 0.015}
            isBad={calculated.rentToPrice < 0.012}
          />
          
          <MetricRow
            label="GRM"
            value={calculated.grm.toFixed(1)}
            tooltip="Gross Rent Multiplier = Price ÷ Annual Rent. Lower is better."
            target="Below 8 is excellent"
            isGood={calculated.grm <= 8}
            isBad={calculated.grm > 12}
          />
          
          <MetricRow
            label="Expense Ratio"
            value={formatPercent(calculated.expenseRatio)}
            tooltip="Operating expenses as a % of income. Lower is better."
            target="Below 50%"
            isGood={calculated.expenseRatio <= 0.50}
            isBad={calculated.expenseRatio > 0.60}
          />
          
          <MetricRow
            label="Payback Period"
            value={calculated.paybackPeriodYears > 50 ? '50+ years' : `${calculated.paybackPeriodYears.toFixed(1)} years`}
            tooltip="Years to recoup your initial investment from cash flow."
            target="Below 7 years"
            isGood={calculated.paybackPeriodYears <= 7}
            isBad={calculated.paybackPeriodYears > 15}
          />
        </div>
        
        {/* Rules of Thumb */}
        <div className="mt-4 pt-4 border-t">
          <div className="text-xs font-semibold text-muted-foreground mb-2">RULES OF THUMB</div>
          <div className="grid grid-cols-2 gap-2">
            <div className={`p-2 rounded text-xs flex items-center gap-2 ${calculated.passes1PercentRule ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'}`}>
              {calculated.passes1PercentRule ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
              1% Rule
            </div>
            <div className={`p-2 rounded text-xs flex items-center gap-2 ${calculated.passes50PercentRule ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'}`}>
              {calculated.passes50PercentRule ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
              50% Rule
            </div>
          </div>
        </div>
        
        {/* Investment Summary */}
        <div className="mt-4 p-3 bg-muted/30 rounded-lg">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-muted-foreground">Total Cash In:</span>
              <span className="font-medium ml-1">{formatCurrency(calculated.totalCashRequired)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Annual Return:</span>
              <span className="font-medium ml-1">{formatCurrency(calculated.annualCashFlow)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
