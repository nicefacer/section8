'use client'

import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FinancingInputs, CalculatedValues, formatCurrency, formatPercent } from '../lib/calculations'
import { LOAN_TYPES } from '../lib/constants'
import { Badge } from '@/components/ui/badge'
import { AlertCircle } from 'lucide-react'

interface FinancingSectionProps {
  financing: FinancingInputs
  setFinancing: (updates: Partial<FinancingInputs>) => void
  calculated: CalculatedValues
  purchasePrice: number
}

export default function FinancingSection({ financing, setFinancing, calculated, purchasePrice }: FinancingSectionProps) {
  const selectedLoanType = LOAN_TYPES.find(lt => lt.value === financing.loanType)
  const isCash = financing.loanType === 'cash'
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <Label>Loan Type</Label>
          <Select
            value={financing.loanType}
            onValueChange={(value) => {
              const loanType = LOAN_TYPES.find(lt => lt.value === value)
              setFinancing({ 
                loanType: value,
                downPaymentPercent: Math.max(financing.downPaymentPercent, loanType?.minDown || 0.20)
              })
            }}
          >
            <SelectTrigger className="mt-1">
              <SelectValue placeholder="Select loan type" />
            </SelectTrigger>
            <SelectContent>
              {LOAN_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        {!isCash && (
          <>
            <div>
              <Label>Down Payment: {formatPercent(financing.downPaymentPercent)}</Label>
              <Slider
                value={[financing.downPaymentPercent * 100]}
                onValueChange={([value]) => setFinancing({ downPaymentPercent: value / 100 })}
                min={(selectedLoanType?.minDown || 0.20) * 100}
                max={50}
                step={5}
                className="mt-3"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>{formatPercent(selectedLoanType?.minDown || 0.20)}</span>
                <span className="font-medium">{formatCurrency(calculated.downPaymentAmount)}</span>
                <span>50%</span>
              </div>
            </div>
            
            <div>
              <Label>Interest Rate: {formatPercent(financing.interestRate, 2)}</Label>
              <Slider
                value={[financing.interestRate * 100]}
                onValueChange={([value]) => setFinancing({ interestRate: value / 100 })}
                min={4}
                max={12}
                step={0.25}
                className="mt-3"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>4%</span>
                <span>12%</span>
              </div>
            </div>
            
            <div>
              <Label>Loan Term</Label>
              <Select
                value={financing.loanTermYears.toString()}
                onValueChange={(value) => setFinancing({ loanTermYears: parseInt(value) })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select term" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 Years</SelectItem>
                  <SelectItem value="20">20 Years</SelectItem>
                  <SelectItem value="25">25 Years</SelectItem>
                  <SelectItem value="30">30 Years</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center justify-center">
              <div className="text-center p-4 bg-muted/50 rounded-lg w-full">
                <div className="text-sm text-muted-foreground">Monthly Mortgage (P&I)</div>
                <div className="text-2xl font-bold text-primary">{formatCurrency(calculated.monthlyMortgage)}</div>
              </div>
            </div>
          </>
        )}
      </div>
      
      {/* Summary */}
      <div className="bg-muted/50 rounded-lg p-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          {!isCash ? (
            <>
              <div>
                <span className="text-muted-foreground">Down Payment:</span>
                <span className="font-medium ml-2">{formatCurrency(calculated.downPaymentAmount)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Loan Amount:</span>
                <span className="font-medium ml-2">{formatCurrency(calculated.loanAmount)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Interest Rate:</span>
                <span className="font-medium ml-2">{formatPercent(financing.interestRate, 2)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Term:</span>
                <span className="font-medium ml-2">{financing.loanTermYears} Years</span>
              </div>
            </>
          ) : (
            <div className="col-span-2 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-blue-500" />
              <span className="text-muted-foreground">All-cash purchase - no financing required</span>
            </div>
          )}
        </div>
        <div className="border-t mt-3 pt-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Total Cash Required:</span>
            <span className="text-xl font-bold text-primary">{formatCurrency(calculated.totalCashRequired)}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Down payment + renovation + closing costs + fees
          </p>
        </div>
        
        {calculated.dscr < 1.25 && calculated.dscr > 0 && (
          <div className="mt-3 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-yellow-500" />
            <span className="text-xs text-yellow-600 dark:text-yellow-400">
              DSCR is {calculated.dscr.toFixed(2)} - most lenders require 1.25+
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
