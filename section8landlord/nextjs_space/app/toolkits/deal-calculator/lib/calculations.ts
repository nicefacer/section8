// Section 8 Deal Calculator - Financial Calculation Functions

import { DEAL_RATINGS, SAMPLE_FMR_DATA, PROJECTION_DEFAULTS } from './constants'

export interface PropertyInputs {
  address: string
  units: number
  unitMix: string
  yearBuilt: number
  sqft: number
  condition: string
  bedrooms: number
}

export interface AcquisitionInputs {
  purchasePrice: number
  renovationCosts: number
  closingCostPercent: number
  inspectionCosts: number
  appraisalFees: number
}

export interface FinancingInputs {
  downPaymentPercent: number
  interestRate: number
  loanTermYears: number
  loanType: string
}

export interface IncomeInputs {
  fmr: number
  paymentStandardPercent: number
  utilityAllowance: number
  tenantPaysUtilities: boolean
  zipCode: string
}

export interface ExpenseInputs {
  propertyTaxMonthly: number
  insuranceMonthly: number
  maintenancePerUnit: number
  capexPerUnit: number
  vacancyPercent: number
  propertyManagementPercent: number
  landlordUtilities: number
  hoaFees: number
  lawnSnow: number
  pestControl: number
}

export interface CalculatedValues {
  // Acquisition
  closingCosts: number
  totalInvestment: number
  
  // Financing
  downPaymentAmount: number
  loanAmount: number
  monthlyMortgage: number
  totalCashRequired: number
  
  // Income
  paymentStandard: number
  contractRent: number
  grossMonthlyIncome: number
  grossAnnualIncome: number
  
  // Expenses
  totalMonthlyExpenses: number
  totalAnnualExpenses: number
  expenseRatio: number
  
  // Cash Flow
  noi: number
  annualNoi: number
  monthlyDebtService: number
  annualDebtService: number
  monthlyCashFlow: number
  annualCashFlow: number
  cashFlowPerUnit: number
  
  // Metrics
  cashOnCashRoi: number
  capRate: number
  dscr: number
  rentToPrice: number
  grm: number
  breakEvenOccupancy: number
  paybackPeriodYears: number
  
  // Deal Rating
  dealRating: keyof typeof DEAL_RATINGS
  dealScore: number
  
  // Rules of thumb
  passes1PercentRule: boolean
  passes50PercentRule: boolean
}

export interface SensitivityResult {
  scenario: string
  adjustment: string
  newCashFlow: number
  cashFlowChange: number
  stillPositive: boolean
}

export interface ProjectionYear {
  year: number
  rent: number
  expenses: number
  noi: number
  debtService: number
  cashFlow: number
  cumulativeCashFlow: number
  propertyValue: number
  equity: number
  loanBalance: number
}

// Calculate monthly mortgage payment using PMT formula
export function calculateMonthlyMortgage(
  principal: number,
  annualRate: number,
  years: number
): number {
  if (principal <= 0 || annualRate <= 0) return 0
  
  const monthlyRate = annualRate / 12
  const numPayments = years * 12
  
  const payment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
    (Math.pow(1 + monthlyRate, numPayments) - 1)
  
  return Math.round(payment * 100) / 100
}

// Get FMR for a ZIP code and bedroom count
export function getFMRForZip(zipCode: string, bedrooms: number): number {
  const fmrData = SAMPLE_FMR_DATA[zipCode] || SAMPLE_FMR_DATA['default']
  return fmrData[Math.min(bedrooms, 4)] || fmrData[2]
}

// Calculate Section 8 contract rent
export function calculateContractRent(
  fmr: number,
  paymentStandardPercent: number,
  utilityAllowance: number,
  tenantPaysUtilities: boolean
): number {
  const paymentStandard = fmr * paymentStandardPercent
  const deduction = tenantPaysUtilities ? utilityAllowance : 0
  return Math.max(0, paymentStandard - deduction)
}

// Main calculation function
export function calculateDealMetrics(
  property: PropertyInputs,
  acquisition: AcquisitionInputs,
  financing: FinancingInputs,
  income: IncomeInputs,
  expenses: ExpenseInputs
): CalculatedValues {
  // Acquisition calculations
  const closingCosts = Math.round(acquisition.purchasePrice * acquisition.closingCostPercent)
  const totalInvestment = acquisition.purchasePrice + acquisition.renovationCosts + 
    closingCosts + acquisition.inspectionCosts + acquisition.appraisalFees
  
  // Financing calculations
  const downPaymentAmount = Math.round(acquisition.purchasePrice * financing.downPaymentPercent)
  const loanAmount = acquisition.purchasePrice - downPaymentAmount
  
  let monthlyMortgage = 0
  if (financing.loanType !== 'cash' && loanAmount > 0) {
    monthlyMortgage = calculateMonthlyMortgage(
      loanAmount,
      financing.interestRate,
      financing.loanTermYears
    )
  }
  
  const totalCashRequired = downPaymentAmount + acquisition.renovationCosts + 
    closingCosts + acquisition.inspectionCosts + acquisition.appraisalFees
  
  // Income calculations
  const paymentStandard = income.fmr * income.paymentStandardPercent
  const contractRent = calculateContractRent(
    income.fmr,
    income.paymentStandardPercent,
    income.utilityAllowance,
    income.tenantPaysUtilities
  )
  const grossMonthlyIncome = contractRent * property.units
  const grossAnnualIncome = grossMonthlyIncome * 12
  
  // Expense calculations
  const vacancyReserve = grossMonthlyIncome * expenses.vacancyPercent
  const propertyManagement = grossMonthlyIncome * expenses.propertyManagementPercent
  const maintenanceTotal = expenses.maintenancePerUnit * property.units
  const capexTotal = expenses.capexPerUnit * property.units
  
  const totalMonthlyExpenses = 
    expenses.propertyTaxMonthly +
    expenses.insuranceMonthly +
    maintenanceTotal +
    capexTotal +
    vacancyReserve +
    propertyManagement +
    expenses.landlordUtilities +
    expenses.hoaFees +
    expenses.lawnSnow +
    expenses.pestControl
  
  const totalAnnualExpenses = totalMonthlyExpenses * 12
  const expenseRatio = grossMonthlyIncome > 0 ? totalMonthlyExpenses / grossMonthlyIncome : 0
  
  // Cash flow calculations
  const noi = grossMonthlyIncome - totalMonthlyExpenses
  const annualNoi = noi * 12
  const monthlyDebtService = monthlyMortgage
  const annualDebtService = monthlyDebtService * 12
  const monthlyCashFlow = noi - monthlyDebtService
  const annualCashFlow = monthlyCashFlow * 12
  const cashFlowPerUnit = property.units > 0 ? monthlyCashFlow / property.units : 0
  
  // Key metrics
  const cashOnCashRoi = totalCashRequired > 0 ? annualCashFlow / totalCashRequired : 0
  const capRate = acquisition.purchasePrice > 0 ? annualNoi / acquisition.purchasePrice : 0
  const dscr = annualDebtService > 0 ? annualNoi / annualDebtService : 999
  const rentToPrice = acquisition.purchasePrice > 0 ? grossMonthlyIncome / acquisition.purchasePrice : 0
  const grm = grossAnnualIncome > 0 ? acquisition.purchasePrice / grossAnnualIncome : 0
  
  // Break-even occupancy
  const totalMonthlyObligations = totalMonthlyExpenses + monthlyDebtService
  const breakEvenOccupancy = grossMonthlyIncome > 0 
    ? totalMonthlyObligations / (contractRent * property.units) 
    : 1
  
  // Payback period
  const paybackPeriodYears = annualCashFlow > 0 ? totalCashRequired / annualCashFlow : 999
  
  // Deal rating
  const { rating, score } = calculateDealRating(cashFlowPerUnit, cashOnCashRoi, rentToPrice)
  
  // Rules of thumb
  const passes1PercentRule = rentToPrice >= 0.01
  const passes50PercentRule = expenseRatio <= 0.50
  
  return {
    closingCosts,
    totalInvestment,
    downPaymentAmount,
    loanAmount,
    monthlyMortgage,
    totalCashRequired,
    paymentStandard,
    contractRent,
    grossMonthlyIncome,
    grossAnnualIncome,
    totalMonthlyExpenses,
    totalAnnualExpenses,
    expenseRatio,
    noi,
    annualNoi,
    monthlyDebtService,
    annualDebtService,
    monthlyCashFlow,
    annualCashFlow,
    cashFlowPerUnit,
    cashOnCashRoi,
    capRate,
    dscr,
    rentToPrice,
    grm,
    breakEvenOccupancy,
    paybackPeriodYears,
    dealRating: rating,
    dealScore: score,
    passes1PercentRule,
    passes50PercentRule,
  }
}

// Calculate deal rating based on metrics
export function calculateDealRating(
  cashFlowPerUnit: number,
  cashOnCash: number,
  rentToPrice: number
): { rating: keyof typeof DEAL_RATINGS; score: number } {
  let score = 0
  
  // Score based on cash flow per unit (max 40 points)
  if (cashFlowPerUnit >= 500) score += 40
  else if (cashFlowPerUnit >= 300) score += 30
  else if (cashFlowPerUnit >= 150) score += 20
  else if (cashFlowPerUnit > 0) score += 10
  
  // Score based on cash-on-cash ROI (max 35 points)
  if (cashOnCash >= 0.20) score += 35
  else if (cashOnCash >= 0.15) score += 25
  else if (cashOnCash >= 0.10) score += 15
  else if (cashOnCash > 0) score += 5
  
  // Score based on rent-to-price (max 25 points)
  if (rentToPrice >= 0.02) score += 25
  else if (rentToPrice >= 0.015) score += 18
  else if (rentToPrice >= 0.012) score += 10
  else if (rentToPrice >= 0.01) score += 5
  
  // Determine rating
  let rating: keyof typeof DEAL_RATINGS
  if (score >= 85) rating = 'EXCELLENT'
  else if (score >= 65) rating = 'GOOD'
  else if (score >= 40) rating = 'MARGINAL'
  else rating = 'AVOID'
  
  return { rating, score }
}

// Calculate sensitivity analysis scenarios
export function calculateSensitivityAnalysis(
  baseValues: CalculatedValues,
  property: PropertyInputs,
  acquisition: AcquisitionInputs,
  financing: FinancingInputs,
  income: IncomeInputs,
  expenses: ExpenseInputs
): SensitivityResult[] {
  const results: SensitivityResult[] = []
  const baseMonthlyIncome = baseValues.grossMonthlyIncome
  const baseExpenses = baseValues.totalMonthlyExpenses
  const baseDebt = baseValues.monthlyDebtService
  
  // Rent drops 5%
  const rent5 = baseMonthlyIncome * 0.95 - baseExpenses - baseDebt
  results.push({
    scenario: 'Rent Drops 5%',
    adjustment: '-5%',
    newCashFlow: rent5,
    cashFlowChange: rent5 - baseValues.monthlyCashFlow,
    stillPositive: rent5 > 0,
  })
  
  // Rent drops 10%
  const rent10 = baseMonthlyIncome * 0.90 - baseExpenses - baseDebt
  results.push({
    scenario: 'Rent Drops 10%',
    adjustment: '-10%',
    newCashFlow: rent10,
    cashFlowChange: rent10 - baseValues.monthlyCashFlow,
    stillPositive: rent10 > 0,
  })
  
  // Expenses increase 15%
  const exp15 = baseMonthlyIncome - (baseExpenses * 1.15) - baseDebt
  results.push({
    scenario: 'Expenses +15%',
    adjustment: '+15%',
    newCashFlow: exp15,
    cashFlowChange: exp15 - baseValues.monthlyCashFlow,
    stillPositive: exp15 > 0,
  })
  
  // Vacancy 10%
  const vac10 = baseMonthlyIncome * 0.90 - baseExpenses - baseDebt
  results.push({
    scenario: 'Vacancy 10%',
    adjustment: '+5%',
    newCashFlow: vac10,
    cashFlowChange: vac10 - baseValues.monthlyCashFlow,
    stillPositive: vac10 > 0,
  })
  
  // Interest rate +1%
  const newMortgage = calculateMonthlyMortgage(
    baseValues.loanAmount,
    financing.interestRate + 0.01,
    financing.loanTermYears
  )
  const int1 = baseMonthlyIncome - baseExpenses - newMortgage
  results.push({
    scenario: 'Interest Rate +1%',
    adjustment: '+1%',
    newCashFlow: int1,
    cashFlowChange: int1 - baseValues.monthlyCashFlow,
    stillPositive: int1 > 0,
  })
  
  // FMR increases 5% (positive scenario)
  const fmr5 = baseMonthlyIncome * 1.05 - baseExpenses - baseDebt
  results.push({
    scenario: 'FMR Increases 5%',
    adjustment: '+5%',
    newCashFlow: fmr5,
    cashFlowChange: fmr5 - baseValues.monthlyCashFlow,
    stillPositive: fmr5 > 0,
  })
  
  return results
}

// Calculate 10-year projections
export function calculateProjections(
  baseValues: CalculatedValues,
  acquisition: AcquisitionInputs,
  financing: FinancingInputs,
  years: number = 10
): ProjectionYear[] {
  const projections: ProjectionYear[] = []
  const { rentAppreciationRate, expenseInflationRate, propertyAppreciationRate } = PROJECTION_DEFAULTS
  
  let cumulativeCashFlow = 0
  let loanBalance = baseValues.loanAmount
  const monthlyRate = financing.interestRate / 12
  
  for (let year = 1; year <= years; year++) {
    // Calculate appreciated values
    const rentMultiplier = Math.pow(1 + rentAppreciationRate, year - 1)
    const expenseMultiplier = Math.pow(1 + expenseInflationRate, year - 1)
    const valueMultiplier = Math.pow(1 + propertyAppreciationRate, year - 1)
    
    const yearlyRent = baseValues.grossAnnualIncome * rentMultiplier
    const yearlyExpenses = baseValues.totalAnnualExpenses * expenseMultiplier
    const yearlyNoi = yearlyRent - yearlyExpenses
    const yearlyCashFlow = yearlyNoi - baseValues.annualDebtService
    
    cumulativeCashFlow += yearlyCashFlow
    
    // Calculate loan balance after this year
    // Using loan amortization formula
    const paymentsRemaining = (financing.loanTermYears - year) * 12
    if (paymentsRemaining > 0 && monthlyRate > 0) {
      const monthlyPayment = baseValues.monthlyDebtService
      loanBalance = baseValues.loanAmount * 
        (Math.pow(1 + monthlyRate, financing.loanTermYears * 12) - Math.pow(1 + monthlyRate, year * 12)) /
        (Math.pow(1 + monthlyRate, financing.loanTermYears * 12) - 1)
    } else {
      loanBalance = 0
    }
    
    const propertyValue = acquisition.purchasePrice * valueMultiplier
    const equity = propertyValue - Math.max(0, loanBalance)
    
    projections.push({
      year,
      rent: Math.round(yearlyRent),
      expenses: Math.round(yearlyExpenses),
      noi: Math.round(yearlyNoi),
      debtService: Math.round(baseValues.annualDebtService),
      cashFlow: Math.round(yearlyCashFlow),
      cumulativeCashFlow: Math.round(cumulativeCashFlow),
      propertyValue: Math.round(propertyValue),
      equity: Math.round(equity),
      loanBalance: Math.round(Math.max(0, loanBalance)),
    })
  }
  
  return projections
}

// Calculate max purchase price to hit target ROI
export function calculateMaxPurchasePrice(
  targetCashOnCash: number,
  monthlyRent: number,
  units: number,
  downPaymentPercent: number,
  interestRate: number,
  loanTermYears: number,
  monthlyExpenses: number,
  renovationCosts: number,
  closingCostPercent: number
): number {
  // This is an iterative calculation since mortgage depends on price
  let minPrice = 50000
  let maxPrice = 500000
  let targetPrice = 0
  
  for (let i = 0; i < 50; i++) {
    const midPrice = (minPrice + maxPrice) / 2
    const downPayment = midPrice * downPaymentPercent
    const loanAmount = midPrice - downPayment
    const mortgage = calculateMonthlyMortgage(loanAmount, interestRate, loanTermYears)
    const closingCosts = midPrice * closingCostPercent
    const totalCash = downPayment + renovationCosts + closingCosts
    
    const grossIncome = monthlyRent * units
    const monthlyCashFlow = grossIncome - monthlyExpenses - mortgage
    const annualCashFlow = monthlyCashFlow * 12
    const actualRoi = totalCash > 0 ? annualCashFlow / totalCash : 0
    
    if (Math.abs(actualRoi - targetCashOnCash) < 0.001) {
      targetPrice = midPrice
      break
    } else if (actualRoi > targetCashOnCash) {
      minPrice = midPrice
    } else {
      maxPrice = midPrice
    }
    
    targetPrice = midPrice
  }
  
  return Math.round(targetPrice)
}

// Format currency
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

// Format percentage
export function formatPercent(value: number, decimals: number = 1): string {
  return `${(value * 100).toFixed(decimals)}%`
}
