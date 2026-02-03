'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  IncomeInputs, 
  CalculatedValues, 
  formatCurrency, 
  formatPercent,
  getFMRForZip 
} from '../lib/calculations'
import { UTILITY_ALLOWANCES, TOOLTIPS } from '../lib/constants'
import { 
  HelpCircle, 
  Search, 
  ExternalLink,
  Info,
  AlertTriangle
} from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface IncomeSectionProps {
  income: IncomeInputs
  setIncome: (updates: Partial<IncomeInputs>) => void
  units: number
  bedrooms: number
  calculated: CalculatedValues
}

export default function IncomeSection({ income, setIncome, units, bedrooms, calculated }: IncomeSectionProps) {
  const [zipSearched, setZipSearched] = useState(false)
  
  const handleZipLookup = () => {
    if (income.zipCode && income.zipCode.length === 5) {
      const fmr = getFMRForZip(income.zipCode, bedrooms)
      setIncome({ fmr })
      setZipSearched(true)
    }
  }
  
  const handleUtilityPreset = (preset: 'all' | 'electric' | 'gasElectric' | 'none') => {
    const bedroomKey = Math.min(bedrooms, 5) as 1 | 2 | 3 | 4 | 5
    let allowance = 0
    
    if (preset === 'all') {
      allowance = UTILITY_ALLOWANCES.allUtilities[bedroomKey] || 200
    } else if (preset === 'electric') {
      allowance = UTILITY_ALLOWANCES.electricOnly[bedroomKey] || 90
    } else if (preset === 'gasElectric') {
      allowance = UTILITY_ALLOWANCES.gasElectric[bedroomKey] || 150
    }
    
    setIncome({ 
      utilityAllowance: allowance,
      tenantPaysUtilities: preset !== 'none'
    })
  }
  
  return (
    <div className="space-y-6">
      {/* FMR Lookup */}
      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <Search className="h-4 w-4 text-primary" />
          <Label className="font-semibold">FMR Lookup by ZIP Code</Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <HelpCircle className="h-4 w-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                <p>{TOOLTIPS.fmr}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        
        <div className="flex gap-2">
          <Input
            placeholder="Enter ZIP code (e.g., 30310)"
            value={income.zipCode}
            onChange={(e) => {
              setIncome({ zipCode: e.target.value })
              setZipSearched(false)
            }}
            maxLength={5}
            className="max-w-[150px]"
          />
          <Button 
            variant="secondary" 
            size="sm"
            onClick={handleZipLookup}
            disabled={!income.zipCode || income.zipCode.length !== 5}
          >
            Look Up FMR
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            asChild
          >
            <a 
              href="https://www.huduser.gov/portal/datasets/fmr.html" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1"
            >
              <ExternalLink className="h-3 w-3" />
              HUD FMR Data
            </a>
          </Button>
        </div>
        
        {zipSearched && (
          <p className="text-xs text-muted-foreground mt-2">
            ✓ FMR for {bedrooms}BR in ZIP {income.zipCode}: {formatCurrency(income.fmr)}
          </p>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* FMR Input */}
        <div>
          <div className="flex items-center gap-2">
            <Label htmlFor="fmr">Fair Market Rent (FMR)</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>{TOOLTIPS.fmr}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="relative mt-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              id="fmr"
              type="number"
              value={income.fmr || ''}
              onChange={(e) => setIncome({ fmr: parseFloat(e.target.value) || 0 })}
              className="pl-7"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Per unit monthly FMR</p>
        </div>
        
        {/* Payment Standard */}
        <div>
          <div className="flex items-center gap-2">
            <Label>Payment Standard: {formatPercent(income.paymentStandardPercent)}</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>{TOOLTIPS.paymentStandard}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <Slider
            value={[income.paymentStandardPercent * 100]}
            onValueChange={([value]) => setIncome({ paymentStandardPercent: value / 100 })}
            min={90}
            max={110}
            step={1}
            className="mt-3"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>90%</span>
            <span className="font-medium">{formatCurrency(calculated.paymentStandard)}/mo</span>
            <span>110%</span>
          </div>
        </div>
      </div>
      
      {/* Utility Allowance */}
      <div className="p-4 bg-muted/30 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Label className="font-semibold">Utility Allowance</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <HelpCircle className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>{TOOLTIPS.utilityAllowance}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="tenant-pays" className="text-sm">Tenant Pays Utilities</Label>
            <Switch
              id="tenant-pays"
              checked={income.tenantPaysUtilities}
              onCheckedChange={(checked) => setIncome({ 
                tenantPaysUtilities: checked,
                utilityAllowance: checked ? income.utilityAllowance : 0
              })}
            />
          </div>
        </div>
        
        {income.tenantPaysUtilities && (
          <>
            <div className="flex flex-wrap gap-2 mb-4">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleUtilityPreset('all')}
              >
                All Utilities
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleUtilityPreset('gasElectric')}
              >
                Gas + Electric
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleUtilityPreset('electric')}
              >
                Electric Only
              </Button>
            </div>
            
            <div>
              <Label>Utility Allowance: {formatCurrency(income.utilityAllowance)}/month</Label>
              <Slider
                value={[income.utilityAllowance]}
                onValueChange={([value]) => setIncome({ utilityAllowance: value })}
                min={0}
                max={400}
                step={25}
                className="mt-3"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>$0</span>
                <span>$400</span>
              </div>
            </div>
          </>
        )}
        
        {!income.tenantPaysUtilities && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Info className="h-4 w-4" />
            Landlord pays all utilities - no utility allowance deduction
          </div>
        )}
      </div>
      
      {/* Contract Rent Summary */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-4 border border-primary/20">
        <h4 className="font-semibold mb-3">Section 8 Contract Rent Calculation</h4>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>FMR ({bedrooms}BR):</span>
            <span>{formatCurrency(income.fmr)}</span>
          </div>
          <div className="flex justify-between">
            <span>× Payment Standard ({formatPercent(income.paymentStandardPercent)}):</span>
            <span>{formatCurrency(calculated.paymentStandard)}</span>
          </div>
          {income.tenantPaysUtilities && (
            <div className="flex justify-between text-red-500">
              <span>− Utility Allowance:</span>
              <span>−{formatCurrency(income.utilityAllowance)}</span>
            </div>
          )}
          <div className="border-t pt-2 flex justify-between font-semibold">
            <span>Contract Rent per Unit:</span>
            <span className="text-primary">{formatCurrency(calculated.contractRent)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-2 border-t">
            <span>Total Monthly Income ({units} units):</span>
            <span className="text-primary">{formatCurrency(calculated.grossMonthlyIncome)}</span>
          </div>
        </div>
        
        {income.tenantPaysUtilities && income.utilityAllowance > 0 && (
          <div className="mt-3 p-2 bg-yellow-500/10 border border-yellow-500/30 rounded flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
            <span className="text-xs text-yellow-600 dark:text-yellow-400">
              The utility allowance ({formatCurrency(income.utilityAllowance)}) is deducted regardless of actual tenant utility costs. 
              Consider whether landlord-paid utilities might yield higher net rent.
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
