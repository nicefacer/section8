'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft, 
  DollarSign, 
  Building2, 
  CheckCircle, 
  FileSearch,
  AlertCircle
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

export default function DealReviewPage() {
  const { data: session } = useSession()
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    propertyAddress: '',
    city: '',
    state: '',
    zipCode: '',
    askingPrice: '',
    estimatedRehab: '',
    estimatedFMR: '',
    propertyType: 'single-family',
    bedrooms: '',
    bathrooms: '',
    squareFootage: '',
    yearBuilt: '',
    currentCondition: 'fair',
    additionalNotes: '',
    email: session?.user?.email || '',
    phone: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.propertyAddress || !formData.city || !formData.state || !formData.askingPrice) {
      toast.error('Please fill in all required fields')
      return
    }

    setSubmitting(true)
    
    try {
      // Save the deal review request to database
      const res = await fetch('/api/deal-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        const data = await res.json()
        toast.success('Deal review request submitted! Redirecting to payment...')
        
        // Redirect to payment
        setTimeout(() => {
          window.location.href = 'https://dodo.pe/dealreview'
        }, 1500)
      } else {
        toast.error('Failed to submit request')
      }
    } catch (error) {
      toast.error('An error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <div>
          <Link href="/dashboard" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold mb-2">Deal Review Request</h1>
          <p className="text-muted-foreground">
            Get expert analysis on your potential Section 8 investment property
          </p>
        </div>

        {/* Pricing Info */}
        <Card className="border-blue-500/50 bg-blue-500/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                <FileSearch className="h-6 w-6 text-blue-500" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold">Expert Deal Analysis</h3>
                  <Badge className="bg-blue-500 text-white text-lg px-3">$97 / deal</Badge>
                </div>
                <p className="text-muted-foreground mb-3">
                  Our experts will analyze your deal and provide a detailed report including:
                </p>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Cash flow analysis with realistic expense projections
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    FMR verification and rent potential assessment
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Rehab cost estimate review and HQS compliance check
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Market analysis and investment recommendation
                  </li>
                  <li className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    24-48 hour turnaround time
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Deal Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Property Details
            </CardTitle>
            <CardDescription>
              Provide as much information as possible for the most accurate analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Property Address */}
              <div className="space-y-4">
                <div>
                  <Label>Property Address *</Label>
                  <Input
                    value={formData.propertyAddress}
                    onChange={(e) => setFormData({ ...formData, propertyAddress: e.target.value })}
                    placeholder="123 Main Street"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="col-span-2">
                    <Label>City *</Label>
                    <Input
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="City"
                      required
                    />
                  </div>
                  <div>
                    <Label>State *</Label>
                    <Input
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="State"
                      required
                    />
                  </div>
                  <div>
                    <Label>ZIP Code</Label>
                    <Input
                      value={formData.zipCode}
                      onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                      placeholder="ZIP"
                    />
                  </div>
                </div>
              </div>

              {/* Financial Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Asking Price *</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="number"
                      value={formData.askingPrice}
                      onChange={(e) => setFormData({ ...formData, askingPrice: e.target.value })}
                      className="pl-9"
                      placeholder="0"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label>Estimated Rehab</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="number"
                      value={formData.estimatedRehab}
                      onChange={(e) => setFormData({ ...formData, estimatedRehab: e.target.value })}
                      className="pl-9"
                      placeholder="0"
                    />
                  </div>
                </div>
                <div>
                  <Label>Estimated FMR/Month</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="number"
                      value={formData.estimatedFMR}
                      onChange={(e) => setFormData({ ...formData, estimatedFMR: e.target.value })}
                      className="pl-9"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              {/* Property Details */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label>Property Type</Label>
                  <Select
                    value={formData.propertyType}
                    onValueChange={(value) => setFormData({ ...formData, propertyType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single-family">Single Family</SelectItem>
                      <SelectItem value="duplex">Duplex</SelectItem>
                      <SelectItem value="triplex">Triplex</SelectItem>
                      <SelectItem value="fourplex">Fourplex</SelectItem>
                      <SelectItem value="condo">Condo</SelectItem>
                      <SelectItem value="townhouse">Townhouse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Bedrooms</Label>
                  <Input
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                    placeholder="3"
                  />
                </div>
                <div>
                  <Label>Bathrooms</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={formData.bathrooms}
                    onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                    placeholder="2"
                  />
                </div>
                <div>
                  <Label>Year Built</Label>
                  <Input
                    type="number"
                    value={formData.yearBuilt}
                    onChange={(e) => setFormData({ ...formData, yearBuilt: e.target.value })}
                    placeholder="1985"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Square Footage</Label>
                  <Input
                    type="number"
                    value={formData.squareFootage}
                    onChange={(e) => setFormData({ ...formData, squareFootage: e.target.value })}
                    placeholder="1500"
                  />
                </div>
                <div>
                  <Label>Current Condition</Label>
                  <Select
                    value={formData.currentCondition}
                    onValueChange={(value) => setFormData({ ...formData, currentCondition: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent - Move-in Ready</SelectItem>
                      <SelectItem value="good">Good - Minor Updates Needed</SelectItem>
                      <SelectItem value="fair">Fair - Moderate Rehab</SelectItem>
                      <SelectItem value="poor">Poor - Major Rehab Needed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Contact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Your Email *</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="your@email.com"
                    required
                  />
                </div>
                <div>
                  <Label>Phone (Optional)</Label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(555) 123-4567"
                  />
                </div>
              </div>

              {/* Additional Notes */}
              <div>
                <Label>Additional Notes</Label>
                <Textarea
                  value={formData.additionalNotes}
                  onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                  placeholder="Any additional information about the property, neighborhood, or specific concerns you'd like us to address..."
                  rows={4}
                />
              </div>

              {/* Submit */}
              <div className="flex items-center gap-4 pt-4">
                <Button type="submit" size="lg" disabled={submitting} className="flex-1">
                  <DollarSign className="mr-2 h-5 w-5" />
                  {submitting ? 'Submitting...' : 'Submit & Pay $97'}
                </Button>
              </div>

              <p className="text-sm text-muted-foreground text-center flex items-center justify-center gap-2">
                <AlertCircle className="h-4 w-4" />
                You'll be redirected to secure payment after submitting
              </p>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
