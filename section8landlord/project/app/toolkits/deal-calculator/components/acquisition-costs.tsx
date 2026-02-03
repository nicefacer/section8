'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { AcquisitionInputs, CalculatedValues, formatCurrency } from '../lib/calculations'

interface AcquisitionSectionProps {
  acquisition: AcquisitionInputs
  setAcquisition: (updates: Partial<AcquisitionInputs>) => void
  calculated: CalculatedValues
}

export default function AcquisitionSection({ acquisition, setAcquisition, calculated }: AcquisitionSectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="purchasePrice">Purchase Price</Label>
          <div className="relative mt-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              id="purchasePrice"
              type="number"
              value={acquisition.purchasePrice || ''}
              onChange={(e) => setAcquisition({ purchasePrice: parseFloat(e.target.value) || 0 })}
              className="pl-7"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Contract purchase price</p>
        </div>
        
        <div>
          <Label htmlFor="renovationCosts">Renovation Costs</Label>
          <div className="relative mt-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              id="renovationCosts"
              type="number"
              value={acquisition.renovationCosts || ''}
              onChange={(e) => setAcquisition({ renovationCosts: parseFloat(e.target.value) || 0 })}
              className="pl-7"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Estimated rehab to pass inspection</p>
        </div>
        
        <div>
          <Label>Closing Costs: {(acquisition.closingCostPercent * 100).toFixed(1)}%</Label>
          <Slider
            value={[acquisition.closingCostPercent * 100]}
            onValueChange={([value]) => setAcquisition({ closingCostPercent: value / 100 })}
            min={2}
            max={6}
            step={0.5}
            className="mt-3"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>2%</span>
            <span className="font-medium">{formatCurrency(calculated.closingCosts)}</span>
            <span>6%</span>
          </div>
        </div>
        
        <div>
          <Label htmlFor="inspectionCosts">Inspection & Appraisal</Label>
          <div className="relative mt-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              id="inspectionCosts"
              type="number"
              value={(acquisition.inspectionCosts + acquisition.appraisalFees) || ''}
              onChange={(e) => {
                const total = parseFloat(e.target.value) || 0
                setAcquisition({ 
                  inspectionCosts: Math.round(total * 0.5),
                  appraisalFees: Math.round(total * 0.5)
                })
              }}
              className="pl-7"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">Inspection + appraisal fees</p>
        </div>
      </div>
      
      {/* Summary */}
      <div className="bg-muted/50 rounded-lg p-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Purchase Price:</span>
            <span className="font-medium ml-2">{formatCurrency(acquisition.purchasePrice)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Renovation:</span>
            <span className="font-medium ml-2">{formatCurrency(acquisition.renovationCosts)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Closing Costs:</span>
            <span className="font-medium ml-2">{formatCurrency(calculated.closingCosts)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Other Fees:</span>
            <span className="font-medium ml-2">{formatCurrency(acquisition.inspectionCosts + acquisition.appraisalFees)}</span>
          </div>
        </div>
        <div className="border-t mt-3 pt-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold">Total Investment:</span>
            <span className="text-xl font-bold text-primary">{formatCurrency(calculated.totalInvestment)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
