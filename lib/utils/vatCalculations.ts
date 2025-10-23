/**
 * VAT Calculation Utilities
 * Swedish VAT compliance and calculation functions
 */

import { VATCode, VATRate, VATCalculation } from '../types/menu'

// Swedish VAT rates mapping
export const SWEDISH_VAT_RATES: Record<VATCode, VATRate> = {
  '0%': 0.0,   // Tips, service charges
  '12%': 0.12, // Food items, non-alcoholic beverages
  '25%': 0.25  // Alcoholic beverages, some services
}

// VAT categories for Swedish market
export const VAT_CATEGORIES = {
  TIPS: { code: '0%' as VATCode, rate: 0.0 as VATRate, description: 'Dricks (Tips)' },
  FOOD: { code: '12%' as VATCode, rate: 0.12 as VATRate, description: 'Livsmedel (Food)' },
  ALCOHOL: { code: '25%' as VATCode, rate: 0.25 as VATRate, description: 'Alkohol (Alcohol)' }
} as const

/**
 * Calculate VAT for a given amount and VAT code
 */
export const calculateVAT = (nettoAmount: number, vatCode: VATCode): VATCalculation => {
  const vatRate = SWEDISH_VAT_RATES[vatCode]
  
  if (vatRate === undefined) {
    throw new Error(`Invalid VAT code: ${vatCode}`)
  }
  
  // Calculate VAT amount and round to nearest öre (0.01 SEK)
  const vatAmount = Math.round(nettoAmount * vatRate * 100) / 100
  const bruttoAmount = Math.round((nettoAmount + vatAmount) * 100) / 100
  
  return {
    nettoAmount: Math.round(nettoAmount * 100) / 100,
    vatAmount,
    bruttoAmount,
    vatCode,
    vatRate
  }
}

/**
 * Calculate VAT from gross amount (reverse calculation)
 */
export const calculateVATFromGross = (bruttoAmount: number, vatCode: VATCode): VATCalculation => {
  const vatRate = SWEDISH_VAT_RATES[vatCode]
  
  if (vatRate === undefined) {
    throw new Error(`Invalid VAT code: ${vatCode}`)
  }
  
  // Calculate netto amount from brutto
  const nettoAmount = Math.round((bruttoAmount / (1 + vatRate)) * 100) / 100
  const vatAmount = Math.round((bruttoAmount - nettoAmount) * 100) / 100
  
  return {
    nettoAmount,
    vatAmount,
    bruttoAmount: Math.round(bruttoAmount * 100) / 100,
    vatCode,
    vatRate
  }
}

/**
 * Validate VAT calculation consistency
 */
export const validateVATConsistency = (
  nettoAmount: number,
  vatAmount: number,
  bruttoAmount: number,
  vatCode: VATCode
): { isValid: boolean; expectedVAT: VATCalculation; errors: string[] } => {
  const errors: string[] = []
  const expectedVAT = calculateVAT(nettoAmount, vatCode)
  
  // Check if amounts match expected calculations (allow for small rounding differences)
  const tolerance = 0.01
  
  if (Math.abs(vatAmount - expectedVAT.vatAmount) > tolerance) {
    errors.push(`VAT amount mismatch: expected ${expectedVAT.vatAmount}, got ${vatAmount}`)
  }
  
  if (Math.abs(bruttoAmount - expectedVAT.bruttoAmount) > tolerance) {
    errors.push(`Brutto amount mismatch: expected ${expectedVAT.bruttoAmount}, got ${bruttoAmount}`)
  }
  
  // Check if VAT code matches rate
  const expectedRate = SWEDISH_VAT_RATES[vatCode]
  if (expectedRate === undefined) {
    errors.push(`Invalid VAT code: ${vatCode}`)
  }
  
  return {
    isValid: errors.length === 0,
    expectedVAT,
    errors
  }
}

/**
 * Get VAT breakdown for multiple items
 */
export const calculateVATBreakdown = (
  items: Array<{ nettoAmount: number; vatCode: VATCode }>
): {
  byVATCode: Record<VATCode, { nettoAmount: number; vatAmount: number; bruttoAmount: number }>
  totals: { nettoAmount: number; vatAmount: number; bruttoAmount: number }
} => {
  const breakdown: Record<VATCode, { nettoAmount: number; vatAmount: number; bruttoAmount: number }> = {
    '0%': { nettoAmount: 0, vatAmount: 0, bruttoAmount: 0 },
    '12%': { nettoAmount: 0, vatAmount: 0, bruttoAmount: 0 },
    '25%': { nettoAmount: 0, vatAmount: 0, bruttoAmount: 0 }
  }
  
  let totalNetto = 0
  let totalVAT = 0
  let totalBrutto = 0
  
  items.forEach(item => {
    const vatCalc = calculateVAT(item.nettoAmount, item.vatCode)
    
    breakdown[item.vatCode].nettoAmount += vatCalc.nettoAmount
    breakdown[item.vatCode].vatAmount += vatCalc.vatAmount
    breakdown[item.vatCode].bruttoAmount += vatCalc.bruttoAmount
    
    totalNetto += vatCalc.nettoAmount
    totalVAT += vatCalc.vatAmount
    totalBrutto += vatCalc.bruttoAmount
  })
  
  // Round all amounts to nearest öre
  Object.keys(breakdown).forEach(vatCode => {
    const key = vatCode as VATCode
    breakdown[key].nettoAmount = Math.round(breakdown[key].nettoAmount * 100) / 100
    breakdown[key].vatAmount = Math.round(breakdown[key].vatAmount * 100) / 100
    breakdown[key].bruttoAmount = Math.round(breakdown[key].bruttoAmount * 100) / 100
  })
  
  return {
    byVATCode: breakdown,
    totals: {
      nettoAmount: Math.round(totalNetto * 100) / 100,
      vatAmount: Math.round(totalVAT * 100) / 100,
      bruttoAmount: Math.round(totalBrutto * 100) / 100
    }
  }
}

/**
 * Format Swedish currency
 */
export const formatSwedishCurrency = (amount: number): string => {
  return new Intl.NumberFormat('sv-SE', {
    style: 'currency',
    currency: 'SEK',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

/**
 * Format VAT percentage for display
 */
export const formatVATPercentage = (vatCode: VATCode): string => {
  return vatCode
}

/**
 * Get VAT description in Swedish
 */
export const getVATDescription = (vatCode: VATCode): string => {
  switch (vatCode) {
    case '0%':
      return 'Momsfri (0%)'
    case '12%':
      return 'Reducerad moms (12%)'
    case '25%':
      return 'Ordinarie moms (25%)'
    default:
      return `Okänd moms (${vatCode})`
  }
}

/**
 * Determine appropriate VAT code for item type
 */
export const getVATCodeForItemType = (itemType: 'food' | 'alcohol' | 'tip' | 'service'): VATCode => {
  switch (itemType) {
    case 'food':
      return '12%'
    case 'alcohol':
      return '25%'
    case 'tip':
    case 'service':
      return '0%'
    default:
      return '12%' // Default to food VAT
  }
}

/**
 * Calculate price with VAT included
 */
export const addVATToPrice = (nettoPrice: number, vatCode: VATCode): number => {
  const vatCalc = calculateVAT(nettoPrice, vatCode)
  return vatCalc.bruttoAmount
}

/**
 * Calculate price without VAT
 */
export const removeVATFromPrice = (bruttoPrice: number, vatCode: VATCode): number => {
  const vatCalc = calculateVATFromGross(bruttoPrice, vatCode)
  return vatCalc.nettoAmount
}

/**
 * Validate Swedish organization number (for invoicing)
 */
export const validateSwedishOrgNumber = (orgNumber: string): boolean => {
  // Remove any formatting
  const cleaned = orgNumber.replace(/\D/g, '')
  
  if (cleaned.length !== 10) return false
  
  // Implement Luhn algorithm for Swedish org numbers
  const digits = cleaned.split('').map(Number)
  let sum = 0
  
  for (let i = 0; i < 9; i++) {
    let digit = digits[i]
    if (i % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  
  const checkDigit = (10 - (sum % 10)) % 10
  return checkDigit === digits[9]
}

/**
 * Format Swedish organization number
 */
export const formatSwedishOrgNumber = (orgNumber: string): string => {
  const cleaned = orgNumber.replace(/\D/g, '')
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 6)}-${cleaned.slice(6)}`
  }
  return orgNumber
}