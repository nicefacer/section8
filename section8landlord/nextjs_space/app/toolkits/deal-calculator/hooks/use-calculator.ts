'use client'

import { useState, useMemo, useCallback } from 'react'
import {
  PropertyInputs,
  AcquisitionInputs,
  FinancingInputs,
  IncomeInputs,
  ExpenseInputs,
  CalculatedValues,
  calculateDealMetrics,
  calculateSensitivityAnalysis,
  calculateProjections,
  SensitivityResult,
  ProjectionYear,
} from '../lib/calculations'
import {
  DEFAULT_PROPERTY,
  DEFAULT_ACQUISITION,
  DEFAULT_FINANCING,
  DEFAULT_INCOME,
  DEFAULT_EXPENSES,
} from '../lib/constants'

export interface CalculatorState {
  property: PropertyInputs
  acquisition: AcquisitionInputs
  financing: FinancingInputs
  income: IncomeInputs
  expenses: ExpenseInputs
}

export interface UseCalculatorReturn {
  // State
  state: CalculatorState
  
  // Setters
  setProperty: (updates: Partial<PropertyInputs>) => void
  setAcquisition: (updates: Partial<AcquisitionInputs>) => void
  setFinancing: (updates: Partial<FinancingInputs>) => void
  setIncome: (updates: Partial<IncomeInputs>) => void
  setExpenses: (updates: Partial<ExpenseInputs>) => void
  
  // Calculated values
  calculated: CalculatedValues
  sensitivity: SensitivityResult[]
  projections: ProjectionYear[]
  
  // Actions
  resetToDefaults: () => void
  loadExample: (example: 'duplex' | 'triplex' | 'quad') => void
}

const defaultState: CalculatorState = {
  property: { ...DEFAULT_PROPERTY, bedrooms: 2 },
  acquisition: { ...DEFAULT_ACQUISITION },
  financing: { ...DEFAULT_FINANCING },
  income: { ...DEFAULT_INCOME, zipCode: '' },
  expenses: { ...DEFAULT_EXPENSES },
}

// Example deals for quick loading
const exampleDeals: Record<string, CalculatorState> = {
  duplex: {
    property: {
      address: '123 Main St, Atlanta, GA 30310',
      units: 2,
      unitMix: '2x 2BR',
      yearBuilt: 1985,
      sqft: 1800,
      condition: 'light-rehab',
      bedrooms: 2,
    },
    acquisition: {
      purchasePrice: 130000,
      renovationCosts: 15000,
      closingCostPercent: 0.03,
      inspectionCosts: 500,
      appraisalFees: 500,
    },
    financing: {
      downPaymentPercent: 0.25,
      interestRate: 0.07,
      loanTermYears: 30,
      loanType: 'conventional',
    },
    income: {
      fmr: 1450,
      paymentStandardPercent: 1.0,
      utilityAllowance: 150,
      tenantPaysUtilities: true,
      zipCode: '30310',
    },
    expenses: {
      propertyTaxMonthly: 180,
      insuranceMonthly: 120,
      maintenancePerUnit: 75,
      capexPerUnit: 75,
      vacancyPercent: 0.05,
      propertyManagementPercent: 0.08,
      landlordUtilities: 0,
      hoaFees: 0,
      lawnSnow: 50,
      pestControl: 25,
    },
  },
  triplex: {
    property: {
      address: '456 Oak Ave, Birmingham, AL 35211',
      units: 3,
      unitMix: '2x 2BR, 1x 3BR',
      yearBuilt: 1978,
      sqft: 2800,
      condition: 'light-rehab',
      bedrooms: 2,
    },
    acquisition: {
      purchasePrice: 175000,
      renovationCosts: 25000,
      closingCostPercent: 0.03,
      inspectionCosts: 600,
      appraisalFees: 550,
    },
    financing: {
      downPaymentPercent: 0.25,
      interestRate: 0.0725,
      loanTermYears: 30,
      loanType: 'conventional',
    },
    income: {
      fmr: 1100,
      paymentStandardPercent: 1.05,
      utilityAllowance: 175,
      tenantPaysUtilities: true,
      zipCode: '35211',
    },
    expenses: {
      propertyTaxMonthly: 220,
      insuranceMonthly: 160,
      maintenancePerUnit: 80,
      capexPerUnit: 80,
      vacancyPercent: 0.05,
      propertyManagementPercent: 0.10,
      landlordUtilities: 0,
      hoaFees: 0,
      lawnSnow: 60,
      pestControl: 30,
    },
  },
  quad: {
    property: {
      address: '789 Elm St, Cleveland, OH 44109',
      units: 4,
      unitMix: '4x 2BR',
      yearBuilt: 1965,
      sqft: 3600,
      condition: 'major-rehab',
      bedrooms: 2,
    },
    acquisition: {
      purchasePrice: 180000,
      renovationCosts: 40000,
      closingCostPercent: 0.035,
      inspectionCosts: 700,
      appraisalFees: 600,
    },
    financing: {
      downPaymentPercent: 0.25,
      interestRate: 0.0675,
      loanTermYears: 30,
      loanType: 'conventional',
    },
    income: {
      fmr: 1050,
      paymentStandardPercent: 1.0,
      utilityAllowance: 150,
      tenantPaysUtilities: true,
      zipCode: '44109',
    },
    expenses: {
      propertyTaxMonthly: 250,
      insuranceMonthly: 200,
      maintenancePerUnit: 100,
      capexPerUnit: 100,
      vacancyPercent: 0.05,
      propertyManagementPercent: 0.10,
      landlordUtilities: 100,
      hoaFees: 0,
      lawnSnow: 80,
      pestControl: 40,
    },
  },
}

export function useCalculator(): UseCalculatorReturn {
  const [state, setState] = useState<CalculatorState>(defaultState)
  
  const setProperty = useCallback((updates: Partial<PropertyInputs>) => {
    setState(prev => ({
      ...prev,
      property: { ...prev.property, ...updates },
    }))
  }, [])
  
  const setAcquisition = useCallback((updates: Partial<AcquisitionInputs>) => {
    setState(prev => ({
      ...prev,
      acquisition: { ...prev.acquisition, ...updates },
    }))
  }, [])
  
  const setFinancing = useCallback((updates: Partial<FinancingInputs>) => {
    setState(prev => ({
      ...prev,
      financing: { ...prev.financing, ...updates },
    }))
  }, [])
  
  const setIncome = useCallback((updates: Partial<IncomeInputs>) => {
    setState(prev => ({
      ...prev,
      income: { ...prev.income, ...updates },
    }))
  }, [])
  
  const setExpenses = useCallback((updates: Partial<ExpenseInputs>) => {
    setState(prev => ({
      ...prev,
      expenses: { ...prev.expenses, ...updates },
    }))
  }, [])
  
  const resetToDefaults = useCallback(() => {
    setState(defaultState)
  }, [])
  
  const loadExample = useCallback((example: 'duplex' | 'triplex' | 'quad') => {
    setState(exampleDeals[example])
  }, [])
  
  // Calculate all values whenever inputs change
  const calculated = useMemo(() => {
    return calculateDealMetrics(
      state.property,
      state.acquisition,
      state.financing,
      state.income,
      state.expenses
    )
  }, [state])
  
  // Calculate sensitivity analysis
  const sensitivity = useMemo(() => {
    return calculateSensitivityAnalysis(
      calculated,
      state.property,
      state.acquisition,
      state.financing,
      state.income,
      state.expenses
    )
  }, [calculated, state])
  
  // Calculate projections
  const projections = useMemo(() => {
    return calculateProjections(calculated, state.acquisition, state.financing, 10)
  }, [calculated, state.acquisition, state.financing])
  
  return {
    state,
    setProperty,
    setAcquisition,
    setFinancing,
    setIncome,
    setExpenses,
    calculated,
    sensitivity,
    projections,
    resetToDefaults,
    loadExample,
  }
}
