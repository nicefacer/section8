// Deal Engine - Profitability Calculation Functions

import { CalculatorInputs, CalculatedMetrics, DealGrade, DEAL_GRADE_THRESHOLDS } from './deal-engine-types'

/**
 * Calculate monthly mortgage payment using standard amortization formula
 */
export function calculateMonthlyMortgage(
  principal: number,
  annualRate: number,
  years: number
): number {
  if (principal <= 0 || annualRate <= 0 || years <= 0) return 0
  const monthlyRate = annualRate / 100 / 12
  const numPayments = years * 12
  const payment =
    principal *
    (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1)
  return Math.round(payment * 100) / 100
}

/**
 * Grade a deal based on calculated metrics
 */
export function gradeDeal(capRate: number, cashOnCash: number, dscr: number): DealGrade {
  if (cashOnCash > 12 && capRate > 8 && dscr > 1.25) return 'A+'
  if (cashOnCash >= 10 && capRate >= 7 && dscr >= 1.15) return 'A'
  if (cashOnCash >= 8 && capRate >= 6 && dscr >= 1.05) return 'B'
  if (cashOnCash >= 6 && capRate >= 5 && dscr >= 1.0) return 'C'
  return 'D'
}

/**
 * Calculate all profitability metrics for a Section 8 deal
 */
export function calculateProfitability(
  listPrice: number,
  inputs: CalculatorInputs
): CalculatedMetrics {
  const purchasePrice = inputs.purchasePrice || listPrice

  // Financing
  const downPaymentAmount = purchasePrice * (inputs.downPaymentPercent / 100)
  const loanAmount = purchasePrice - downPaymentAmount
  const closingCosts = purchasePrice * (inputs.closingCostPercent / 100)
  const totalCashRequired = downPaymentAmount + closingCosts + inputs.repairCosts
  const monthlyMortgage = calculateMonthlyMortgage(loanAmount, inputs.interestRate, inputs.loanTermYears)

  // Income
  const grossMonthlyIncome = inputs.monthlyRent
  const grossAnnualIncome = grossMonthlyIncome * 12
  const effectiveGrossIncome = grossAnnualIncome * (1 - inputs.vacancyRate / 100)

  // Operating Expenses (annual)
  const propertyManagement = grossAnnualIncome * (inputs.propertyManagementPercent / 100)
  const maintenance = grossAnnualIncome * (inputs.maintenancePercent / 100)
  const vacancyLoss = grossAnnualIncome * (inputs.vacancyRate / 100)
  const totalAnnualExpenses =
    propertyManagement +
    maintenance +
    vacancyLoss +
    inputs.propertyTaxAnnual +
    inputs.insuranceAnnual +
    inputs.hoaMonthly * 12

  const totalMonthlyExpenses = totalAnnualExpenses / 12

  // Net Operating Income
  const noi = effectiveGrossIncome - (totalAnnualExpenses - vacancyLoss)
  const annualDebtService = monthlyMortgage * 12
  const annualCashFlow = noi - annualDebtService
  const monthlyCashFlow = annualCashFlow / 12

  // Key Metrics
  const capRate = purchasePrice > 0 ? (noi / purchasePrice) * 100 : 0
  const cashOnCash = totalCashRequired > 0 ? (annualCashFlow / totalCashRequired) * 100 : 0
  const dscr = annualDebtService > 0 ? noi / annualDebtService : 0
  const grm = grossAnnualIncome > 0 ? purchasePrice / grossAnnualIncome : 0
  const breakEvenOccupancy =
    grossAnnualIncome > 0
      ? ((totalAnnualExpenses + annualDebtService) / grossAnnualIncome) * 100
      : 0

  // Deal grading
  const dealGrade = gradeDeal(capRate, cashOnCash, dscr)

  // Score 0-100
  let dealScore = 0
  dealScore += Math.min(cashOnCash * 3, 40) // up to 40 points from CoC
  dealScore += Math.min(capRate * 4, 30) // up to 30 points from cap rate
  dealScore += Math.min(dscr * 15, 20) // up to 20 points from DSCR
  dealScore += monthlyCashFlow > 0 ? 10 : 0 // 10 points for positive cash flow
  dealScore = Math.min(Math.round(dealScore), 100)

  return {
    capRate: round2(capRate),
    cashOnCash: round2(cashOnCash),
    monthlyCashFlow: round2(monthlyCashFlow),
    annualCashFlow: round2(annualCashFlow),
    noi: round2(noi),
    dscr: round2(dscr),
    grm: round2(grm),
    dealGrade,
    dealScore,
    breakEvenOccupancy: round2(breakEvenOccupancy),
    totalCashRequired: round2(totalCashRequired),
    monthlyMortgage: round2(monthlyMortgage),
    grossMonthlyIncome: round2(grossMonthlyIncome),
    totalMonthlyExpenses: round2(totalMonthlyExpenses),
  }
}

/**
 * Get default calculator inputs for a property
 */
export function getDefaultCalculatorInputs(
  listPrice: number,
  beds?: number,
  hudPaymentStandard?: number
): CalculatorInputs {
  // Estimate rent from HUD data or rough estimate
  const estimatedRent = hudPaymentStandard || estimateRentByBeds(beds || 3)

  return {
    purchasePrice: listPrice,
    downPaymentPercent: 25,
    interestRate: 7.0,
    loanTermYears: 30,
    closingCostPercent: 3,
    repairCosts: 10000,
    monthlyRent: estimatedRent,
    vacancyRate: 5,
    propertyManagementPercent: 10,
    maintenancePercent: 8,
    propertyTaxAnnual: Math.round(listPrice * 0.012), // ~1.2% of purchase price
    insuranceAnnual: Math.round(listPrice * 0.005) + 600, // rough estimate
    hoaMonthly: 0,
  }
}

/**
 * Rough rent estimate by bedroom count (national averages)
 */
function estimateRentByBeds(beds: number): number {
  const estimates: Record<number, number> = {
    0: 900,
    1: 1050,
    2: 1250,
    3: 1500,
    4: 1750,
    5: 2000,
  }
  return estimates[Math.min(beds, 5)] || 1250
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Format currency for display
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

/**
 * Format percentage for display
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}
