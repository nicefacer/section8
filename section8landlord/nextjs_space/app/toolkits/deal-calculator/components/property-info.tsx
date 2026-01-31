'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PropertyInputs } from '../lib/calculations'
import { PROPERTY_CONDITIONS } from '../lib/constants'

interface PropertyInfoSectionProps {
  property: PropertyInputs
  setProperty: (updates: Partial<PropertyInputs>) => void
}

export default function PropertyInfoSection({ property, setProperty }: PropertyInfoSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-2">
        <Label htmlFor="address">Property Address</Label>
        <Input
          id="address"
          placeholder="123 Main St, City, State ZIP"
          value={property.address}
          onChange={(e) => setProperty({ address: e.target.value })}
          className="mt-1"
        />
      </div>
      
      <div>
        <Label htmlFor="units">Number of Units</Label>
        <Select
          value={property.units.toString()}
          onValueChange={(value) => setProperty({ units: parseInt(value) })}
        >
          <SelectTrigger id="units" className="mt-1">
            <SelectValue placeholder="Select units" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1 Unit (SFR)</SelectItem>
            <SelectItem value="2">2 Units (Duplex)</SelectItem>
            <SelectItem value="3">3 Units (Triplex)</SelectItem>
            <SelectItem value="4">4 Units (Quadplex)</SelectItem>
            <SelectItem value="5">5+ Units</SelectItem>
            <SelectItem value="6">6 Units</SelectItem>
            <SelectItem value="8">8 Units</SelectItem>
            <SelectItem value="10">10 Units</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <Label htmlFor="bedrooms">Avg Bedrooms per Unit</Label>
        <Select
          value={property.bedrooms.toString()}
          onValueChange={(value) => setProperty({ bedrooms: parseInt(value) })}
        >
          <SelectTrigger id="bedrooms" className="mt-1">
            <SelectValue placeholder="Select bedrooms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Studio (0 BR)</SelectItem>
            <SelectItem value="1">1 Bedroom</SelectItem>
            <SelectItem value="2">2 Bedrooms</SelectItem>
            <SelectItem value="3">3 Bedrooms</SelectItem>
            <SelectItem value="4">4 Bedrooms</SelectItem>
            <SelectItem value="5">5+ Bedrooms</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <Label htmlFor="unitMix">Unit Mix</Label>
        <Input
          id="unitMix"
          placeholder="e.g., 2x 2BR or 1x 2BR, 1x 3BR"
          value={property.unitMix}
          onChange={(e) => setProperty({ unitMix: e.target.value })}
          className="mt-1"
        />
        <p className="text-xs text-muted-foreground mt-1">Describe bedroom configuration</p>
      </div>
      
      <div>
        <Label htmlFor="condition">Property Condition</Label>
        <Select
          value={property.condition}
          onValueChange={(value) => setProperty({ condition: value })}
        >
          <SelectTrigger id="condition" className="mt-1">
            <SelectValue placeholder="Select condition" />
          </SelectTrigger>
          <SelectContent>
            {PROPERTY_CONDITIONS.map((condition) => (
              <SelectItem key={condition.value} value={condition.value}>
                {condition.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div>
        <Label htmlFor="yearBuilt">Year Built</Label>
        <Input
          id="yearBuilt"
          type="number"
          placeholder="1985"
          value={property.yearBuilt || ''}
          onChange={(e) => setProperty({ yearBuilt: parseInt(e.target.value) || 0 })}
          className="mt-1"
        />
      </div>
      
      <div>
        <Label htmlFor="sqft">Total Square Footage</Label>
        <Input
          id="sqft"
          type="number"
          placeholder="1800"
          value={property.sqft || ''}
          onChange={(e) => setProperty({ sqft: parseInt(e.target.value) || 0 })}
          className="mt-1"
        />
      </div>
    </div>
  )
}
