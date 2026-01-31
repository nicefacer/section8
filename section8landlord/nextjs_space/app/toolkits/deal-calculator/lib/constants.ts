// Section 8 Deal Calculator - Constants and Default Values

// Deal Rating Thresholds
export const DEAL_RATINGS = {
  EXCELLENT: {
    label: 'EXCELLENT DEAL',
    color: 'emerald',
    bgColor: 'bg-emerald-500',
    textColor: 'text-emerald-500',
    borderColor: 'border-emerald-500',
    emoji: '🟢',
    cashFlowPerUnit: 500,
    cashOnCash: 0.20,
    rentToPrice: 0.02,
  },
  GOOD: {
    label: 'GOOD DEAL',
    color: 'blue',
    bgColor: 'bg-blue-500',
    textColor: 'text-blue-500',
    borderColor: 'border-blue-500',
    emoji: '🔵',
    cashFlowPerUnit: 300,
    cashOnCash: 0.15,
    rentToPrice: 0.015,
  },
  MARGINAL: {
    label: 'MARGINAL DEAL',
    color: 'yellow',
    bgColor: 'bg-yellow-500',
    textColor: 'text-yellow-500',
    borderColor: 'border-yellow-500',
    emoji: '🟡',
    cashFlowPerUnit: 150,
    cashOnCash: 0.10,
    rentToPrice: 0.012,
  },
  AVOID: {
    label: 'AVOID THIS DEAL',
    color: 'red',
    bgColor: 'bg-red-500',
    textColor: 'text-red-500',
    borderColor: 'border-red-500',
    emoji: '🔴',
    cashFlowPerUnit: 0,
    cashOnCash: 0,
    rentToPrice: 0,
  },
} as const

// Default property values
export const DEFAULT_PROPERTY = {
  address: '',
  units: 2,
  unitMix: '2x 2BR',
  yearBuilt: 2000,
  sqft: 1800,
  condition: 'light-rehab' as const,
}

// Default acquisition costs
export const DEFAULT_ACQUISITION = {
  purchasePrice: 130000,
  renovationCosts: 20000,
  closingCostPercent: 0.03,
  inspectionCosts: 500,
  appraisalFees: 500,
}

// Default financing
export const DEFAULT_FINANCING = {
  downPaymentPercent: 0.25,
  interestRate: 0.07,
  loanTermYears: 30,
  loanType: 'conventional' as const,
}

// Default Section 8 income
export const DEFAULT_INCOME = {
  fmr: 1250,
  paymentStandardPercent: 1.0, // 100% of FMR
  utilityAllowance: 150,
  tenantPaysUtilities: true,
}

// Default operating expenses
export const DEFAULT_EXPENSES = {
  propertyTaxMonthly: 200,
  insuranceMonthly: 150,
  maintenancePerUnit: 75,
  capexPerUnit: 75,
  vacancyPercent: 0.05,
  propertyManagementPercent: 0.08,
  landlordUtilities: 0,
  hoaFees: 0,
  lawnSnow: 0,
  pestControl: 0,
}

// Utility allowance defaults by bedroom count
export const UTILITY_ALLOWANCES = {
  allUtilities: {
    1: 175,
    2: 200,
    3: 225,
    4: 250,
    5: 275,
  },
  electricOnly: {
    1: 75,
    2: 90,
    3: 100,
    4: 115,
    5: 130,
  },
  gasElectric: {
    1: 125,
    2: 150,
    3: 175,
    4: 200,
    5: 225,
  },
}

// Sample FMR data by ZIP (would be replaced by API in production)
export const SAMPLE_FMR_DATA: Record<string, Record<number, number>> = {
  // Atlanta area
  '30310': { 0: 1150, 1: 1250, 2: 1450, 3: 1650, 4: 1850 },
  '30318': { 0: 1200, 1: 1300, 2: 1500, 3: 1700, 4: 1900 },
  // Birmingham area
  '35203': { 0: 850, 1: 950, 2: 1100, 3: 1250, 4: 1400 },
  '35211': { 0: 800, 1: 900, 2: 1050, 3: 1200, 4: 1350 },
  // Cleveland area
  '44102': { 0: 750, 1: 850, 2: 1000, 3: 1150, 4: 1300 },
  '44109': { 0: 800, 1: 900, 2: 1050, 3: 1200, 4: 1350 },
  // Memphis area
  '38104': { 0: 850, 1: 950, 2: 1100, 3: 1250, 4: 1400 },
  '38108': { 0: 800, 1: 900, 2: 1050, 3: 1200, 4: 1350 },
  // Indianapolis area
  '46201': { 0: 800, 1: 900, 2: 1050, 3: 1200, 4: 1350 },
  '46218': { 0: 750, 1: 850, 2: 1000, 3: 1150, 4: 1300 },
  // Default for unknown ZIPs
  'default': { 0: 900, 1: 1000, 2: 1150, 3: 1300, 4: 1450 },
}

// Loan types
export const LOAN_TYPES = [
  { value: 'conventional', label: 'Conventional (20-25% down)', minDown: 0.20 },
  { value: 'fha203k', label: 'FHA 203k (3.5% down)', minDown: 0.035 },
  { value: 'dscr', label: 'DSCR Loan (20-25% down)', minDown: 0.20 },
  { value: 'portfolio', label: 'Portfolio Loan (15-25% down)', minDown: 0.15 },
  { value: 'hardmoney', label: 'Hard Money (10-20% down)', minDown: 0.10 },
  { value: 'cash', label: 'All Cash (No Financing)', minDown: 1.0 },
]

// Property conditions
export const PROPERTY_CONDITIONS = [
  { value: 'turnkey', label: 'Turnkey (Move-in Ready)', rehabMultiplier: 0 },
  { value: 'light-rehab', label: 'Light Rehab ($5-15k)', rehabMultiplier: 0.08 },
  { value: 'major-rehab', label: 'Major Rehab ($15-40k+)', rehabMultiplier: 0.20 },
]

// Sensitivity analysis scenarios
export const SENSITIVITY_SCENARIOS = [
  { id: 'rent-drop-5', label: 'Rent Drops 5%', adjustment: 'rent', value: -0.05 },
  { id: 'rent-drop-10', label: 'Rent Drops 10%', adjustment: 'rent', value: -0.10 },
  { id: 'expense-up-15', label: 'Expenses +15%', adjustment: 'expenses', value: 0.15 },
  { id: 'vacancy-10', label: 'Vacancy 10%', adjustment: 'vacancy', value: 0.10 },
  { id: 'interest-up-1', label: 'Interest Rate +1%', adjustment: 'interest', value: 0.01 },
  { id: 'fmr-up-5', label: 'FMR Increases 5%', adjustment: 'rent', value: 0.05 },
]

// Projection defaults
export const PROJECTION_DEFAULTS = {
  yearsToProject: 10,
  rentAppreciationRate: 0.03, // 3% annual
  expenseInflationRate: 0.025, // 2.5% annual
  propertyAppreciationRate: 0.03, // 3% annual
}

// Tooltip descriptions
export const TOOLTIPS = {
  cashOnCash: 'Annual cash flow divided by total cash invested. Target: 15%+ for Section 8.',
  capRate: 'Net Operating Income divided by purchase price. Useful for comparing properties without financing.',
  dscr: 'Debt Service Coverage Ratio. NOI divided by annual debt payments. Lenders require 1.20+, target 1.25+.',
  rentToPrice: 'Monthly rent divided by purchase price. Target: 1.5%+ for Section 8 properties.',
  fmr: 'Fair Market Rent set by HUD annually. Determines maximum Section 8 payment.',
  utilityAllowance: 'Deduction from gross rent when tenant pays utilities. Varies by PHA and bedroom count.',
  paymentStandard: 'PHAs can set payment standards from 90-110% of FMR. Most use 100-105%.',
  noi: 'Net Operating Income. Gross income minus operating expenses (before debt service).',
  cashFlow: 'Money left after all expenses and mortgage payment. Target: $300+ per unit monthly.',
  vacancyReserve: 'Money set aside for vacant periods. Section 8 typically has 3-5% vacancy vs 8-10% market.',
  capexReserve: 'Money set aside for major repairs (roof, HVAC, appliances). $50-100 per unit monthly.',
}
