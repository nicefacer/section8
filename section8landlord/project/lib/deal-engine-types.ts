// Deal Engine Types

export interface PropertyAddress {
  street: string
  city: string
  state: string
  zip: string
  county?: string
  latitude?: number
  longitude?: number
}

export interface ListingAgent {
  name: string
  company: string
  phone: string
  email: string
}

export interface FairMarketRent {
  studio: number
  one_bed: number
  two_bed: number
  three_bed: number
  four_bed: number
}

export interface PriceHistoryEvent {
  id: string
  propertyId: string
  eventType: 'listed' | 'reduced' | 'pending' | 'sold'
  price: number
  eventDate: string
  source?: string
}

export interface CalculatedMetrics {
  capRate: number
  cashOnCash: number
  monthlyCashFlow: number
  annualCashFlow: number
  noi: number
  dscr: number
  grm: number
  dealGrade: DealGrade
  dealScore: number
  breakEvenOccupancy: number
  totalCashRequired: number
  monthlyMortgage: number
  grossMonthlyIncome: number
  totalMonthlyExpenses: number
}

export type DealGrade = 'A+' | 'A' | 'B' | 'C' | 'D'

export interface DealEngineProperty {
  id: string
  address: PropertyAddress
  listPrice: number
  estimatedValue?: number
  pricePerSqft?: number
  beds?: number
  baths?: number
  sqft?: number
  lotSize?: number
  yearBuilt?: number
  propertyType: 'single_family' | 'multi_family' | 'condo' | 'townhouse'
  condition: 'excellent' | 'good' | 'fair' | 'poor' | 'unknown'
  section8Status: 'eligible' | 'approved' | 'active_vouchers' | 'unknown'
  fairMarketRent?: FairMarketRent
  hudPaymentStandard?: number
  daysOnMarket?: number
  listingDate?: string
  status: 'active' | 'pending' | 'sold' | 'off_market'
  listingAgent?: ListingAgent
  sellerType?: 'owner' | 'wholesaler' | 'bank_owned' | 'auction'
  imageUrl?: string
  images?: string[]
  sourceUrl?: string
  dataSources?: string[]
  calculatedMetrics?: CalculatedMetrics
  lastUpdated: string
  createdAt: string
  priceHistory?: PriceHistoryEvent[]
}

export interface SavedDeal {
  id: string
  userId: string
  propertyId: string
  calculatorInputs?: CalculatorInputs
  calculatedMetrics?: CalculatedMetrics
  notes?: string
  status: 'watching' | 'analyzing' | 'offered' | 'rejected' | 'purchased'
  createdAt: string
  updatedAt: string
  property?: DealEngineProperty
}

export interface CalculatorInputs {
  purchasePrice: number
  downPaymentPercent: number
  interestRate: number
  loanTermYears: number
  closingCostPercent: number
  repairCosts: number
  monthlyRent: number
  vacancyRate: number
  propertyManagementPercent: number
  maintenancePercent: number
  propertyTaxAnnual: number
  insuranceAnnual: number
  hoaMonthly: number
}

export interface SearchCriteria {
  location?: string
  state?: string
  city?: string
  zip?: string
  priceMin?: number
  priceMax?: number
  bedsMin?: number
  bedsMax?: number
  bathsMin?: number
  propertyType?: string[]
  section8Status?: string[]
  capRateMin?: number
  cashOnCashMin?: number
  daysOnMarketMax?: number
  sortBy?: 'price_asc' | 'price_desc' | 'cap_rate' | 'cash_flow' | 'date_listed' | 'days_on_market'
  page?: number
  limit?: number
}

export interface SearchAlert {
  id: string
  userId: string
  name?: string
  criteria: SearchCriteria
  frequency: 'daily' | 'weekly' | 'realtime'
  lastSent?: string
  isActive: boolean
  createdAt: string
}

export interface DealSearchResult {
  total: number
  page: number
  pages: number
  properties: DealEngineProperty[]
}

// Deal grading thresholds
export const DEAL_GRADE_THRESHOLDS = {
  'A+': { cashOnCash: 12, capRate: 8, dscr: 1.25, color: '#059669', bgClass: 'bg-emerald-600', textClass: 'text-emerald-600' },
  'A':  { cashOnCash: 10, capRate: 7, dscr: 1.15, color: '#10B981', bgClass: 'bg-emerald-500', textClass: 'text-emerald-500' },
  'B':  { cashOnCash: 8,  capRate: 6, dscr: 1.05, color: '#F59E0B', bgClass: 'bg-yellow-500', textClass: 'text-yellow-500' },
  'C':  { cashOnCash: 6,  capRate: 5, dscr: 1.0,  color: '#F97316', bgClass: 'bg-orange-500', textClass: 'text-orange-500' },
  'D':  { cashOnCash: 0,  capRate: 0, dscr: 0,    color: '#EF4444', bgClass: 'bg-red-500', textClass: 'text-red-500' },
} as const

// US States for filter
export const US_STATES = [
  { value: 'AL', label: 'Alabama' }, { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' }, { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' }, { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' }, { value: 'DE', label: 'Delaware' },
  { value: 'FL', label: 'Florida' }, { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' }, { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' }, { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' }, { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' }, { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' }, { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' }, { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' }, { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' }, { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' }, { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' }, { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' }, { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' }, { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' }, { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' }, { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' }, { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' }, { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' }, { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' }, { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' }, { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' }, { value: 'WY', label: 'Wyoming' },
  { value: 'DC', label: 'District of Columbia' },
]
