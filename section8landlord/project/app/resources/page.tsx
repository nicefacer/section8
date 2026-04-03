'use client'

import { useState, useEffect } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useGoogleAdsConversion } from '@/hooks/useGoogleAdsConversion'
import { 
  Download, 
  FileSpreadsheet, 
  Calculator, 
  FileText, 
  CheckSquare, 
  Building, 
  DollarSign,
  Package,
  ArrowLeft
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

const resources = [
  {
    id: 'deal-calculator',
    name: 'Section 8 Deal Calculator',
    description: 'Comprehensive spreadsheet to analyze potential Section 8 properties with cash flow projections, cap rates, and ROI calculations.',
    icon: Calculator,
    format: 'Excel (.xlsx)',
    size: '245 KB',
    category: 'Analysis Tools'
  },
  {
    id: 'property-checklist',
    name: 'Property Inspection Checklist',
    description: 'Complete HUD inspection checklist with all 13 areas covered. Use this before purchasing any property.',
    icon: CheckSquare,
    format: 'PDF',
    size: '180 KB',
    category: 'Checklists'
  },
  {
    id: 'tenant-screening',
    name: 'Tenant Screening Template',
    description: 'Professional tenant application and screening criteria template specifically designed for Section 8 tenants.',
    icon: FileText,
    format: 'Word (.docx)',
    size: '95 KB',
    category: 'Templates'
  },
  {
    id: 'market-analysis',
    name: 'Market Analysis Worksheet',
    description: 'Step-by-step worksheet to evaluate Section 8 markets including FMR data, vacancy rates, and demand analysis.',
    icon: FileSpreadsheet,
    format: 'Excel (.xlsx)',
    size: '320 KB',
    category: 'Analysis Tools'
  },
  {
    id: 'lease-agreement',
    name: 'Section 8 Lease Agreement',
    description: 'HUD-compliant lease agreement template with all required addendums for Section 8 rentals.',
    icon: FileText,
    format: 'Word (.docx)',
    size: '156 KB',
    category: 'Legal Documents'
  },
  {
    id: 'rehab-estimator',
    name: 'Rehab Cost Estimator',
    description: 'Detailed renovation cost estimator with line items for all major repair categories to pass HQS inspection.',
    icon: Building,
    format: 'Excel (.xlsx)',
    size: '275 KB',
    category: 'Analysis Tools'
  },
  {
    id: 'cashflow-tracker',
    name: 'Monthly Cash Flow Tracker',
    description: 'Track income, expenses, and net cash flow for your Section 8 portfolio with automated calculations.',
    icon: DollarSign,
    format: 'Excel (.xlsx)',
    size: '198 KB',
    category: 'Financial Tools'
  },
  {
    id: 'pha-contacts',
    name: 'Top 100 PHA Contact List',
    description: 'Curated list of the top 100 Public Housing Authorities with contact information and voucher availability.',
    icon: FileText,
    format: 'PDF',
    size: '420 KB',
    category: 'Reference'
  }
]

export default function ResourcesPage() {
  const [downloading, setDownloading] = useState<string | null>(null)
  const { reportConversion } = useGoogleAdsConversion()

  useEffect(() => {
    reportConversion(
      '9guaCN-19ZEcEOLH-55D',
      1.0,
      'USD',
      `resources_page_view_${Date.now()}`
    )
  }, [reportConversion])

  const handleDownload = async (resourceId: string) => {
    setDownloading(resourceId)
    try {
      // Simulate download - in production, this would fetch from your storage
      const res = await fetch(`/api/resources/download/${resourceId}`)
      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${resourceId}.${resources.find(r => r.id === resourceId)?.format.includes('xlsx') ? 'xlsx' : resources.find(r => r.id === resourceId)?.format.includes('docx') ? 'docx' : 'pdf'}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        a.remove()
        toast.success('Download started!')
      } else {
        toast.error('Download temporarily unavailable')
      }
    } catch (error) {
      toast.error('Failed to download resource')
    } finally {
      setDownloading(null)
    }
  }

  const handleDownloadAll = async () => {
    setDownloading('all')
    try {
      const res = await fetch('/api/resources/download-all')
      if (res.ok) {
        const blob = await res.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'section8-complete-toolkit.zip'
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        a.remove()
        toast.success('Complete toolkit download started!')
      } else {
        toast.error('Download temporarily unavailable')
      }
    } catch (error) {
      toast.error('Failed to download toolkit')
    } finally {
      setDownloading(null)
    }
  }

  const categories = [...new Set(resources.map(r => r.category))]

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <Link href="/dashboard" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold mb-2">Course Resources</h1>
            <p className="text-muted-foreground">
              Download tools, templates, and checklists to support your Section 8 investing journey
            </p>
          </div>
          <Button 
            onClick={handleDownloadAll} 
            disabled={downloading === 'all'}
            size="lg"
            className="hidden md:flex"
          >
            <Package className="mr-2 h-5 w-5" />
            {downloading === 'all' ? 'Preparing...' : 'Download All'}
          </Button>
        </div>

        <Button 
          onClick={handleDownloadAll} 
          disabled={downloading === 'all'}
          className="w-full md:hidden"
        >
          <Package className="mr-2 h-5 w-5" />
          {downloading === 'all' ? 'Preparing...' : 'Download Complete Toolkit'}
        </Button>

        {categories.map(category => (
          <div key={category} className="space-y-4">
            <h2 className="text-xl font-semibold">{category}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {resources.filter(r => r.category === category).map(resource => {
                const Icon = resource.icon
                return (
                  <Card key={resource.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                            <Icon className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <CardTitle className="text-base">{resource.name}</CardTitle>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="secondary" className="text-xs">{resource.format}</Badge>
                              <span className="text-xs text-muted-foreground">{resource.size}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => handleDownload(resource.id)}
                        disabled={downloading === resource.id}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        {downloading === resource.id ? 'Downloading...' : 'Download'}
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        ))}
      </main>
    </div>
  )
}
