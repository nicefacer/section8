'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { ExpenseInputs, CalculatedValues, formatCurrency, formatPercent } from '../lib/calculations'
import { TOOLTIPS } from '../lib/constants'
import { HelpCircle, AlertCircle, CheckCircle } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

interface ExpensesSectionProps {
  expenses: ExpenseInputs
  setExpenses: (updates: Partial<ExpenseInputs>) => void
  units: number
  grossIncome: number
  calculated: CalculatedValues
}

export default function ExpensesSection({ expenses, setExpenses, units, grossIncome, calculated }: ExpensesSectionProps) {
  const passes50Rule = calculated.expenseRatio <= 0.50
  
  return (
    <div className="space-y-6">
      {/* Main Expenses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="propertyTax">Property Tax (Monthly)</Label>
          <div className="relative mt-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              id="propertyTax"
              type="number"
              value={expenses.propertyTaxMonthly || ''}
              onChange={(e) => setExpenses({ propertyTaxMonthly: parseFloat(e.target.value) || 0 })}
              className="pl-7"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Annual tax ÷ 12</p>
        </div>
        
        <div>
          <Label htmlFor="insurance">Insurance (Monthly)</Label>
          <div className="relative mt-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              id="insurance"
              type="number"
              value={expenses.insuranceMonthly || ''}
              onChange={(e) => setExpenses({ insuranceMonthly: parseFloat(e.target.value) || 0 })}
              className="pl-7"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Landlord policy ÷ 12</p>
        </div>
        
        <div>
          <div className="flex items-center gap-2">
            <Label>Maintenance Reserve: {formatCurrency(expenses.maintenancePerUnit)}/unit</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>Monthly reserve for repairs, typically $50-100 per unit</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <Slider
            value={[expenses.maintenancePerUnit]}
            onValueChange={([value]) => setExpenses({ maintenancePerUnit: value })}
            min={25}
            max={150}
            step={25}
            className="mt-3"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>$25</span>
            <span className="font-medium">Total: {formatCurrency(expenses.maintenancePerUnit * units)}</span>
            <span>$150</span>
          </div>
        </div>
        
        <div>
          <div className="flex items-center gap-2">
            <Label>CapEx Reserve: {formatCurrency(expenses.capexPerUnit)}/unit</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>{TOOLTIPS.capexReserve}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <Slider
            value={[expenses.capexPerUnit]}
            onValueChange={([value]) => setExpenses({ capexPerUnit: value })}
            min={25}
            max={150}
            step={25}
            className="mt-3"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>$25</span>
            <span className="font-medium">Total: {formatCurrency(expenses.capexPerUnit * units)}</span>
            <span>$150</span>
          </div>
        </div>
        
        <div>
          <div className="flex items-center gap-2">
            <Label>Vacancy Reserve: {formatPercent(expenses.vacancyPercent)}</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>{TOOLTIPS.vacancyReserve}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <Slider
            value={[expenses.vacancyPercent * 100]}
            onValueChange={([value]) => setExpenses({ vacancyPercent: value / 100 })}
            min={0}
            max={10}
            step={1}
            className="mt-3"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>0%</span>
            <span className="font-medium">{formatCurrency(grossIncome * expenses.vacancyPercent)}/mo</span>
            <span>10%</span>
          </div>
        </div>
        
        <div>
          <div className="flex items-center gap-2">
            <Label>Property Management: {formatPercent(expenses.propertyManagementPercent)}</Label>
          </div>
          <Slider
            value={[expenses.propertyManagementPercent * 100]}
            onValueChange={([value]) => setExpenses({ propertyManagementPercent: value / 100 })}
            min={0}
            max={12}
            step={1}
            className="mt-3"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>0% (self)</span>
            <span className="font-medium">{formatCurrency(grossIncome * expenses.propertyManagementPercent)}/mo</span>
            <span>12%</span>
          </div>
        </div>
      </div>
      
      {/* Additional Expenses Accordion */}
      <Accordion type="single" collapsible>
        <AccordionItem value="additional">
          <AccordionTrigger className="text-sm">
            Additional Expenses (Optional)
          </AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <Label htmlFor="landlordUtilities">Landlord-Paid Utilities (Monthly)</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="landlordUtilities"
                    type="number"
                    value={expenses.landlordUtilities || ''}
                    onChange={(e) => setExpenses({ landlordUtilities: parseFloat(e.target.value) || 0 })}
                    className="pl-7"
                    placeholder="0"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Water, sewer, trash, etc.</p>
              </div>
              
              <div>
                <Label htmlFor="hoaFees">HOA Fees (Monthly)</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="hoaFees"
                    type="number"
                    value={expenses.hoaFees || ''}
                    onChange={(e) => setExpenses({ hoaFees: parseFloat(e.target.value) || 0 })}
                    className="pl-7"
                    placeholder="0"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="lawnSnow">Lawn/Snow (Monthly)</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="lawnSnow"
                    type="number"
                    value={expenses.lawnSnow || ''}
                    onChange={(e) => setExpenses({ lawnSnow: parseFloat(e.target.value) || 0 })}
                    className="pl-7"
                    placeholder="0"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="pestControl">Pest Control (Monthly)</Label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="pestControl"
                    type="number"
                    value={expenses.pestControl || ''}
                    onChange={(e) => setExpenses({ pestControl: parseFloat(e.target.value) || 0 })}
                    className="pl-7"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      
      {/* Expense Summary */}
      <div className="bg-muted/50 rounded-lg p-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Property Tax:</span>
            <span className="font-medium ml-2">{formatCurrency(expenses.propertyTaxMonthly)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Insurance:</span>
            <span className="font-medium ml-2">{formatCurrency(expenses.insuranceMonthly)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Maintenance:</span>
            <span className="font-medium ml-2">{formatCurrency(expenses.maintenancePerUnit * units)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">CapEx:</span>
            <span className="font-medium ml-2">{formatCurrency(expenses.capexPerUnit * units)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Vacancy:</span>
            <span className="font-medium ml-2">{formatCurrency(grossIncome * expenses.vacancyPercent)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Prop Mgmt:</span>
            <span className="font-medium ml-2">{formatCurrency(grossIncome * expenses.propertyManagementPercent)}</span>
          </div>
        </div>
        
        <div className="border-t mt-3 pt-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Total Monthly Expenses:</span>
            <span className="text-xl font-bold text-orange-500">{formatCurrency(calculated.totalMonthlyExpenses)}</span>
          </div>
        </div>
        
        {/* 50% Rule Check */}
        <div className={`mt-3 p-2 rounded flex items-center gap-2 ${passes50Rule ? 'bg-green-500/10 border border-green-500/30' : 'bg-yellow-500/10 border border-yellow-500/30'}`}>
          {passes50Rule ? (
            <>
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-xs text-green-600 dark:text-green-400">
                ✓ Passes 50% Rule - Expense ratio: {formatPercent(calculated.expenseRatio)}
              </span>
            </>
          ) : (
            <>
              <AlertCircle className="h-4 w-4 text-yellow-500" />
              <span className="text-xs text-yellow-600 dark:text-yellow-400">
                Expense ratio is {formatPercent(calculated.expenseRatio)} - above 50% threshold. Review expenses.
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
