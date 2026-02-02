'use client'

import { useState } from 'react'
import { NavHeader } from '@/components/nav-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Download, FileSpreadsheet, FileText, Package, Calculator, ArrowRight, Zap } from 'lucide-react'
import Link from 'next/link'

type Toolkit = {
  id: string
  name: string
  fileName: string
  fileType: 'excel' | 'pdf'
  category: string
  description: string
  whatInside: string[]
  howToUse: string[]
  keyFeatures?: string[]
  icon: typeof FileSpreadsheet | typeof FileText
}

const toolkits: Toolkit[] = [
  {
    id: '1',
    name: 'Market Selection Spreadsheet',
    fileName: 'Market_Selection_Spreadsheet.xlsx',
    fileType: 'excel',
    category: 'THE SYSTEM TOOLKIT',
    description: 'Eliminate bad cities before they cost you money. Compare 20+ pre-loaded major markets with automatic scoring formulas.',
    whatInside: [
      'Market Scoring Matrix: Compare 20+ pre-loaded major markets with automatic scoring formulas',
      '2024-2025 FMR Data: Current Fair Market Rent data for all major metros',
      'PHA Performance Ratings: Efficiency scores, inspection timelines, payment reliability',
      'Instructions & Scoring Guide: Step-by-step methodology for ranking markets'
    ],
    howToUse: [
      'Review pre-populated markets to see examples',
      'Add your target markets in empty rows',
      'Formulas automatically calculate rent-to-price ratios and overall scores',
      'Focus on "A+" and "A" rated markets first',
      'Update annually when HUD releases new FMRs (October)'
    ],
    keyFeatures: [
      'Automatic scoring based on 5 criteria',
      'Color-coded grades (A+ through D)',
      'Ready-to-use with 20+ markets pre-loaded',
      'Easy to customize for your target areas'
    ],
    icon: FileSpreadsheet
  },
  {
    id: '2',
    name: 'Deal Analysis Calculator',
    fileName: 'Deal_Analysis_Calculator.xlsx',
    fileType: 'excel',
    category: 'THE SYSTEM TOOLKIT',
    description: 'Know your cashflow in 5 minutes. Complete financial analysis spreadsheet with built-in formulas for property evaluation.',
    whatInside: [
      'Complete financial analysis spreadsheet with built-in formulas',
      'Property information inputs',
      'Acquisition cost tracking',
      'Financing calculator (mortgage payments, PITI)',
      'Operating expense projections',
      'Cash flow analysis (monthly and annual)',
      'Key investment metrics (Cash-on-Cash ROI, Cap Rate, DSCR, Rent-to-Price)',
      'Sensitivity analysis (what-if scenarios)'
    ],
    howToUse: [
      'Enter property details (address, units, bedroom mix)',
      'Input acquisition costs (purchase price, renovation, closing)',
      'Configure financing terms',
      'Enter Section 8 payment standards from local PHA',
      'Estimate operating expenses',
      'Review automatic calculations for cash flow and ROI',
      'Check sensitivity analysis to stress-test the deal'
    ],
    keyFeatures: [
      'Excellent Deal: $500+ per unit/month cash flow, 20%+ ROI',
      'Good Deal: $300-500 per unit/month, 15-20% ROI',
      'Marginal Deal: $150-300 per unit/month, 10-15% ROI',
      'Avoid: <$150 per unit/month, <10% ROI'
    ],
    icon: FileSpreadsheet
  },
  {
    id: '3',
    name: 'PHA Vetting Checklist',
    fileName: 'PHA_Vetting_Checklist.pdf',
    fileType: 'pdf',
    category: 'THE SYSTEM TOOLKIT',
    description: 'Avoid slow, broken PHAs. Complete checklist to assess Public Housing Authority performance before investing.',
    whatInside: [
      'Core PHA performance metrics checklist',
      'Operational efficiency assessment',
      'Program capacity & stability evaluation',
      'Red flags warning list (10 automatic disqualifiers)',
      'Resources section (where to find PHA information)',
      'Scoring guide (Pass/Fail criteria)',
      'Final assessment form'
    ],
    howToUse: [
      'Complete this checklist BEFORE investing in any new market',
      'Research each PHA using provided resources',
      'Document findings for each metric',
      'Identify any red flags (if 2+ exist, avoid market)',
      'Make final decision: Approved / Conditional / Rejected',
      'Keep completed checklists for all target markets'
    ],
    keyFeatures: [
      'SEMAP Score (target: 90+)',
      'Inspection turnaround time (target: <30 days)',
      'Payment reliability (target: 100% on-time)',
      'Voucher utilization rate (target: >95%)'
    ],
    icon: FileText
  },
  {
    id: '4',
    name: 'Inspection Readiness Checklist',
    fileName: 'Inspection_Readiness_Checklist.pdf',
    fileType: 'pdf',
    category: 'THE SYSTEM TOOLKIT',
    description: 'Prevent $10,000 surprises. Comprehensive pre-inspection checklist to pass HQS/NSPIRE inspections first time.',
    whatInside: [
      'Pre-inspection preparation timeline (30 days out to day-of)',
      'Critical universal requirements (most common failures)',
      'Room-by-room inspection checklists',
      'Systems checks (HVAC, plumbing, electrical)',
      'Automatic failure items (fix immediately)',
      'Day-of-inspection checklist'
    ],
    howToUse: [
      'Use this 30 days before scheduled PHA inspection',
      'Walk through property with checklist in hand',
      'Mark off each item as you verify it',
      'Create repair list for any failures',
      'Complete repairs 10+ days before inspection',
      'Final walkthrough 2 days before inspection',
      'Day-of preparation (lights on, heat/AC set, etc.)'
    ],
    keyFeatures: [
      'Missing/non-functional smoke or CO detectors',
      'Windows that don\'t open, close, or lock',
      'Non-functional GFI outlets',
      'Water heater issues',
      'Broken appliances'
    ],
    icon: FileText
  },
  {
    id: '5',
    name: 'Entity Structure Diagram',
    fileName: 'Entity_Structure_Diagram.pdf',
    fileType: 'pdf',
    category: 'THE SYSTEM TOOLKIT',
    description: 'Protect assets the right way. Visual flowchart of recommended multi-state LLC structure for your portfolio.',
    whatInside: [
      'Visual flowchart of recommended multi-state LLC structure',
      'Wyoming Holding Company explanation',
      'State subsidiary LLCs structure',
      'Banking structure diagram',
      'Liability firewall explanation',
      'Insurance umbrella positioning',
      'Alternative structures for different portfolio sizes (1-3, 4-20, 20+ properties)',
      'Setup costs table',
      'Critical compliance requirements',
      'Benefits annotations'
    ],
    howToUse: [
      'Review recommended structure for your portfolio size',
      'Consult with real estate attorney to implement',
      'Use as template when discussing with CPA',
      'Follow banking structure exactly (separate accounts critical)',
      'Maintain compliance checklist (annual meetings, separate funds, etc.)'
    ],
    keyFeatures: [
      'Asset protection across multiple states',
      'Tax optimization opportunities',
      'Operational clarity',
      'Financing flexibility',
      'Scalability as portfolio grows'
    ],
    icon: FileText
  },
  {
    id: '6',
    name: 'Risk Mitigation Framework',
    fileName: 'Risk_Mitigation_Framework.pdf',
    fileType: 'pdf',
    category: 'THE SYSTEM TOOLKIT',
    description: 'Sleep-at-night investing. Comprehensive framework covering 6 major risk categories with mitigation strategies.',
    whatInside: [
      '6 major risk categories with mitigation strategies',
      'Regulatory Risks (HUD & PHA policy changes)',
      'Operational Risks (inspection failures, payment delays)',
      'Financial Risks (interest rates, reserves)',
      'Market Risks (concentration, neighborhood decline)',
      'Tenant Risks (damage, legal action)',
      'PHA-Specific Risks (budget freezes, program reduction)',
      'Reserve formulas and calculations',
      'Diversification rules (geographic, PHA, property type)',
      'Portfolio Risk Assessment Scorecard',
      'Quarterly risk review checklist'
    ],
    howToUse: [
      'Review all 6 risk categories',
      'Implement mitigation strategies for your portfolio',
      'Complete Risk Assessment Scorecard quarterly',
      'Calculate and maintain minimum reserves (formula provided)',
      'Apply diversification rules as you scale',
      'Review and update risk strategies every 90 days'
    ],
    icon: FileText
  },
  {
    id: '7',
    name: 'Seller Call Scripts',
    fileName: 'Seller_Call_Scripts.pdf',
    fileType: 'pdf',
    category: 'CLOSING SCRIPTS & AGREEMENTS',
    description: 'Professional scripts for calling property sellers with proven objection responses.',
    whatInside: [
      'Script 1: Initial Cold Call (Listed Property)',
      'Script 2: Follow-Up Call (After Initial Contact)',
      'Script 3: Voicemail Template',
      'Script 4: Text Message Template',
      'Common objections & responses (5 scenarios)',
      'Motivated seller identification signals',
      'Rapport-building techniques',
      'Call-to-action scripts',
      'Pre-call preparation checklist'
    ],
    howToUse: [
      'Review scripts before making calls',
      'Customize to your personality (don\'t sound robotic)',
      'Practice objection responses until natural',
      'Use pre-call checklist every time',
      'Document conversations immediately after calls',
      'Follow up consistently (scripts provided)'
    ],
    icon: FileText
  },
  {
    id: '8',
    name: 'Offer Framing Language',
    fileName: 'Offer_Framing_Language.pdf',
    fileType: 'pdf',
    category: 'CLOSING SCRIPTS & AGREEMENTS',
    description: 'How to present offers that get accepted. Templates for verbal and written offer presentations.',
    whatInside: [
      'Verbal offer presentation script (phone or in-person)',
      'Written offer letter template (professional email format)',
      'Framing strategies by offer type',
      'Addressing seller concerns',
      'Contingency explanation language',
      'Closing timeline presentation strategies',
      'Win-win framing techniques'
    ],
    howToUse: [
      'Choose appropriate script based on offer type',
      'Customize with your specific deal details',
      'Present rationale BEFORE numbers',
      'Emphasize non-price benefits (speed, certainty, flexibility)',
      'Use written template for formal offer submission',
      'Reference specific comps and renovation costs',
      'Always include proof of funds or pre-approval letter'
    ],
    icon: FileText
  },
  {
    id: '9',
    name: 'Follow-Up Email Templates',
    fileName: 'Follow_Up_Email_Templates.pdf',
    fileType: 'pdf',
    category: 'CLOSING SCRIPTS & AGREEMENTS',
    description: 'Email templates for consistent follow-up with proven cadence recommendations.',
    whatInside: [
      'Initial Contact Email',
      'Post-Call Follow-Up Email',
      'Offer Submission Email',
      'Offer Follow-Up (No Response)',
      'Counteroffer Response Email',
      'Deal Fell Through - Stay in Touch',
      '30-Day Check-In (Nurture Sequence)',
      '60/90-Day Check-In (Long-Term Nurture)',
      '6-12 Month Nurture Sequence',
      'Email best practices guide',
      'Follow-up cadence recommendations',
      'Subject line formulas'
    ],
    howToUse: [
      'Select appropriate template for situation',
      'Customize with specific property details',
      'Personalize with conversation references',
      'Send during business hours (9am-5pm weekdays)',
      'Follow recommended cadence: Day 2, Day 4, Day 7, then weekly',
      'Track responses in CRM or spreadsheet',
      'Long-term nurture: monthly for 6-12 months'
    ],
    icon: FileText
  },
  {
    id: '10',
    name: 'Off-Market Negotiation Templates',
    fileName: 'Off_Market_Negotiation_Templates.pdf',
    fileType: 'pdf',
    category: 'CLOSING SCRIPTS & AGREEMENTS',
    description: 'Templates for direct-to-seller negotiations including creative financing scenarios.',
    whatInside: [
      'Direct Mail Letter (Yellow Letter Style)',
      'Professional Letter Template',
      'Door Hanger Template',
      'Initial Offer Letter for Off-Market Deals',
      'LOI (Letter of Intent) Template',
      'Purchase Agreement Addendum for Section 8 Properties',
      'Seller Financing Proposal Template',
      'Creative Financing Scenarios',
      'Negotiation Tactics & Strategies',
      'Closing Cost Negotiation Language',
      'Inspection Negotiation Templates'
    ],
    howToUse: [
      'Choose appropriate template for your approach',
      'Customize with target property information',
      'For direct mail: Use yellow letter for personal touch OR professional letter for credibility',
      'For seller financing: Calculate attractive terms for both parties',
      'LOI before formal contract (non-binding framework)',
      'Follow negotiation principles (listen more than talk, find pain points)'
    ],
    icon: FileText
  },
  {
    id: '11',
    name: 'Tenant Screening Framework',
    fileName: 'Tenant_Screening_Framework.pdf',
    fileType: 'pdf',
    category: 'PROPERTY MANAGEMENT & COMPLIANCE',
    description: 'Protect your investment with comprehensive 5-step tenant screening system and 100-point scorecard.',
    whatInside: [
      '5-Step Tenant Screening System (Pre-qualification through Home Visit)',
      'Pre-qualification questions to filter applicants',
      'Required document checklist',
      'Background screening criteria (credit, criminal, eviction)',
      'Landlord reference verification scripts',
      'Home visit procedures and red flags',
      '100-Point Tenant Scorecard System',
      'Fair Housing compliance guidelines',
      'Rejection procedures and documentation',
      'Sample rejection letters'
    ],
    howToUse: [
      'Start with Step 1 pre-qualification (phone/email)',
      'Request all documents before showing property',
      'Run background checks on all applicants',
      'Verify 2+ landlord references using scripts provided',
      'Conduct home visit before approval',
      'Score using 100-point system (minimum 70 to approve)',
      'Document all decisions for Fair Housing compliance',
      'Use rejection letters if declining applicant'
    ],
    keyFeatures: [
      'Income verification: 3x rent minimum',
      'No evictions in past 7 years',
      'No violent crimes or sex offenses',
      'Previous landlord references verify on-time rent payments'
    ],
    icon: FileText
  },
  {
    id: '12',
    name: 'Lease Agreement Templates',
    fileName: 'Lease_Agreement_Templates.pdf',
    fileType: 'pdf',
    category: 'PROPERTY MANAGEMENT & COMPLIANCE',
    description: '50-state lease templates with HUD-required Section 8 addendum and state-specific provisions.',
    whatInside: [
      'HUD-Required Section 8 Tenancy Addendum (complete template)',
      'State-by-state lease variations and requirements',
      'Complete lease agreement structure (17 sections)',
      'Lead-based paint disclosure form',
      'Pet addendum template',
      'Smoking policy addendum',
      'Mold prevention addendum',
      'Bed bug disclosure requirements',
      'Fair Housing compliance checklist',
      'HAP contract basics',
      'Lease renewal procedures',
      'Eviction notice templates by state'
    ],
    howToUse: [
      'Select your state-specific provisions from guide',
      'Complete standard residential lease (consult attorney)',
      'Attach HUD Section 8 Tenancy Addendum (REQUIRED)',
      'Add lead-based paint disclosure if pre-1978 property',
      'Include relevant addendums (pets, smoking, etc.)',
      'Have tenant and landlord sign all pages',
      'Provide copy to tenant and PHA',
      'Keep original in property file'
    ],
    keyFeatures: [
      'Federal Section 8 requirements included',
      'State-specific termination notice periods',
      'Security deposit limits by state',
      'Just-cause eviction requirements (where applicable)'
    ],
    icon: FileText
  },
  {
    id: '13',
    name: 'Property Compliance Checklist',
    fileName: 'Property_Compliance_Checklist.pdf',
    fileType: 'pdf',
    category: 'PROPERTY MANAGEMENT & COMPLIANCE',
    description: '47-point HQS/NSPIRE inspection checklist with pre-inspection timeline and common failures guide.',
    whatInside: [
      'Pre-inspection timeline (30 days before to day-of)',
      '47-Point Inspection Checklist covering:',
      'Critical safety items (smoke detectors, CO detectors, fire extinguisher)',
      'Room-by-room requirements (living, kitchen, bedrooms, bathrooms)',
      'Exterior and common areas',
      'Utilities and systems (HVAC, plumbing, electrical)',
      'Lead-based paint compliance',
      'Accessibility requirements',
      'Common inspection failures with estimated fix costs',
      'Emergency repair prioritization guide',
      'Inspector communication tips'
    ],
    howToUse: [
      'Use this 30 days before scheduled inspection',
      'Walk property with checklist systematically',
      'Mark PASS/FAIL for each of 47 items',
      'Create repair list prioritizing safety items',
      'Complete all repairs 10+ days before inspection',
      'Final walkthrough 2 days before using checklist again',
      'Day-of preparation: lights on, heat/AC at 68-72°F, clean',
      'Keep completed checklists for compliance records'
    ],
    keyFeatures: [
      'HQS and new NSPIRE standards both covered',
      'Estimated repair costs for common failures',
      'Emergency vs. non-emergency prioritization',
      'Tenant communication scripts for access'
    ],
    icon: FileText
  },
  {
    id: '14',
    name: 'Insider Investor Interviews',
    fileName: 'Insider_Investor_Interviews.pdf',
    fileType: 'pdf',
    category: 'INVESTOR MINDSET & STRATEGIES',
    description: 'Learn from 4 investors who built 7-figure Section 8 portfolios - their exact strategies, numbers, and lessons.',
    whatInside: [
      'Interview #1: Marcus Johnson - 87 units, $302K/year cashflow (DSCR loans strategy)',
      'Interview #2: Jennifer Martinez - 112 units with 580 credit score (seller financing & subject-to)',
      'Interview #3: Robert & Lisa Chen - 203 units multifamily (commercial loans & BRRRR)',
      'Interview #4: David Thompson - 41 units part-time (systems & automation)',
      'Deal sourcing strategies that generate 6-10 deals per month',
      'Creative financing techniques (seller financing, subject-to, DSCR, commercial)',
      'Exact portfolio numbers and breakdowns',
      'Property management systems',
      'Scaling strategies from 1 to 200+ units',
      'Biggest mistakes and lessons learned',
      'Interview questions to ask when networking'
    ],
    howToUse: [
      'Read all 4 interviews to see different paths to success',
      'Identify which strategy matches your situation (credit, capital, time)',
      'Study the deal analysis formulas provided',
      'Model your own portfolio projections using their numbers',
      'Use networking questions when meeting local investors',
      'Apply specific tactics (direct mail, wholesaler relationships, etc.)',
      'Set realistic goals based on time commitment (part-time vs. full-time)'
    ],
    keyFeatures: [
      'Real investor names and verified portfolios',
      'Complete financial breakdowns (purchase prices, rents, cashflow)',
      'Multiple financing strategies for any credit/capital situation',
      'Both single-family and multifamily approaches'
    ],
    icon: FileText
  }
]

export function ToolkitsClient() {
  const [selectedToolkit, setSelectedToolkit] = useState<Toolkit | null>(null)

  const handleDownload = (fileName: string) => {
    // Create a download link
    const link = document.createElement('a')
    link.href = `/toolkit/${fileName}`
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const systemToolkits = toolkits.filter(t => t.category === 'THE SYSTEM TOOLKIT')
  const closingToolkits = toolkits.filter(t => t.category === 'CLOSING SCRIPTS & AGREEMENTS')
  const complianceToolkits = toolkits.filter(t => t.category === 'PROPERTY MANAGEMENT & COMPLIANCE')
  const mindsetToolkits = toolkits.filter(t => t.category === 'INVESTOR MINDSET & STRATEGIES')

  return (
    <div className="min-h-screen bg-background">
      <NavHeader />
      
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">Professional Toolkit</h1>
          <p className="text-muted-foreground">
            Complete implementation resources for building your Section 8 portfolio
          </p>
        </div>

        {/* Interactive Deal Calculator CTA */}
        <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-primary/30 overflow-hidden">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary/20 rounded-lg">
                  <Calculator className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xl font-bold">Interactive Deal Calculator</h3>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-500 text-white">
                      <Zap className="h-3 w-3 mr-1" />
                      NEW
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground max-w-xl">
                    Analyze any Section 8 property in 30 seconds. Get instant cash flow projections, ROI calculations, 
                    expense breakdowns, sensitivity analysis, and 10-year wealth projections.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs bg-muted px-2 py-1 rounded">Section 8 FMR Integration</span>
                    <span className="text-xs bg-muted px-2 py-1 rounded">Utility Allowance Calculator</span>
                    <span className="text-xs bg-muted px-2 py-1 rounded">Deal Rating System</span>
                    <span className="text-xs bg-muted px-2 py-1 rounded">Stress Testing</span>
                  </div>
                </div>
              </div>
              <Button asChild size="lg" className="shrink-0">
                <Link href="/toolkits/deal-calculator">
                  Open Calculator
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* System Toolkit Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            <h2 className="text-2xl font-bold">The System Toolkit</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {systemToolkits.map((toolkit) => {
              const Icon = toolkit.icon
              return (
                <Card key={toolkit.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedToolkit(toolkit)}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <Icon className="h-8 w-8 text-blue-600 mb-2" />
                      <span className="text-xs font-medium text-muted-foreground uppercase">
                        {toolkit.fileType}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{toolkit.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {toolkit.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full" 
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDownload(toolkit.fileName)
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Closing Scripts & Agreements Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            <h2 className="text-2xl font-bold">Closing Scripts & Agreements</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {closingToolkits.map((toolkit) => {
              const Icon = toolkit.icon
              return (
                <Card key={toolkit.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedToolkit(toolkit)}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <Icon className="h-8 w-8 text-green-600 mb-2" />
                      <span className="text-xs font-medium text-muted-foreground uppercase">
                        {toolkit.fileType}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{toolkit.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {toolkit.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full" 
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDownload(toolkit.fileName)
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Property Management & Compliance Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            <h2 className="text-2xl font-bold">Property Management & Compliance</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {complianceToolkits.map((toolkit) => {
              const Icon = toolkit.icon
              return (
                <Card key={toolkit.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedToolkit(toolkit)}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <Icon className="h-8 w-8 text-purple-600 mb-2" />
                      <span className="text-xs font-medium text-muted-foreground uppercase">
                        {toolkit.fileType}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{toolkit.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {toolkit.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full" 
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDownload(toolkit.fileName)
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Investor Mindset & Strategies Section */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            <h2 className="text-2xl font-bold">Investor Mindset & Strategies</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mindsetToolkits.map((toolkit) => {
              const Icon = toolkit.icon
              return (
                <Card key={toolkit.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedToolkit(toolkit)}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <Icon className="h-8 w-8 text-amber-600 mb-2" />
                      <span className="text-xs font-medium text-muted-foreground uppercase">
                        {toolkit.fileType}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{toolkit.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {toolkit.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full" 
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDownload(toolkit.fileName)
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </main>

      {/* Toolkit Detail Modal */}
      <Dialog open={!!selectedToolkit} onOpenChange={(open) => !open && setSelectedToolkit(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedToolkit && (
            <>
              <DialogHeader>
                <div className="flex items-start gap-3">
                  {selectedToolkit.icon === FileSpreadsheet ? (
                    <FileSpreadsheet className="h-10 w-10 text-blue-600 flex-shrink-0" />
                  ) : (
                    <FileText className="h-10 w-10 text-green-600 flex-shrink-0" />
                  )}
                  <div className="flex-1">
                    <DialogTitle className="text-2xl">{selectedToolkit.name}</DialogTitle>
                    <DialogDescription className="text-base mt-1">
                      {selectedToolkit.description}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* What's Inside */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">What's Inside</h3>
                  <ul className="space-y-2">
                    {selectedToolkit.whatInside.map((item, index) => (
                      <li key={index} className="flex gap-2">
                        <span className="text-blue-600 font-bold">•</span>
                        <span className="text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* How to Use */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">How to Use</h3>
                  <ol className="space-y-2">
                    {selectedToolkit.howToUse.map((step, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="text-blue-600 font-bold flex-shrink-0">{index + 1}.</span>
                        <span className="text-sm">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Key Features (if available) */}
                {selectedToolkit.keyFeatures && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Key Features</h3>
                    <ul className="space-y-2">
                      {selectedToolkit.keyFeatures.map((feature, index) => (
                        <li key={index} className="flex gap-2">
                          <span className="text-green-600 font-bold">✓</span>
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Download Button */}
                <div className="pt-4 border-t">
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={() => handleDownload(selectedToolkit.fileName)}
                  >
                    <Download className="h-5 w-5 mr-2" />
                    Download {selectedToolkit.name}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
