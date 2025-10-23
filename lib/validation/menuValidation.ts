/**
 * Menu Data Validation Utilities
 * Implements Swedish compliance and data integrity validation
 */

import { z } from 'zod'
import { Dish, Ingredient, Category, VATCode, VATRate, DiscountRule } from '../types/menu'

// Swedish organization number validation
const swedishOrgNumberRegex = /^\d{6}-\d{4}$/

// Swedish phone number validation
const swedishPhoneRegex = /^\+46[0-9]{8,9}$/

// VAT validation schemas
const vatCodeSchema = z.enum(['0%', '12%', '25%'])
const vatRateSchema = z.union([z.literal(0.0), z.literal(0.12), z.literal(0.25)])

// Base entity validation
const baseEntitySchema = z.object({
  id: z.string().uuid('ID måste vara en giltig UUID'),
  createdAt: z.date(),
  updatedAt: z.date(),
})

// Discount rule validation
const discountRuleSchema = z.object({
  ...baseEntitySchema.shape,
  type: z.enum(['percentage', 'fixed_amount'], {
    errorMap: () => ({ message: 'Rabattyp måste vara percentage eller fixed_amount' })
  }),
  value: z.number().min(0, 'Rabattvärde måste vara positivt'),
  scope: z.object({
    channels: z.array(z.enum(['pickup', 'delivery', 'dine_in'])).min(1, 'Minst en kanal måste väljas'),
    timeWindows: z.array(z.object({
      startTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Ogiltig tidsformat (HH:MM)'),
      endTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Ogiltig tidsformat (HH:MM)'),
      weekdays: z.array(z.number().min(0).max(6)).min(1, 'Minst en veckodag måste väljas'),
    })).optional(),
    constraints: z.array(z.object({
      type: z.enum(['item_level', 'category_level', 'order_minimum']),
      value: z.any(),
      operator: z.enum(['equals', 'greater_than', 'less_than', 'in']),
    })).optional(),
  }),
  precedence: z.number().min(0, 'Prioritet måste vara positiv'),
  validFrom: z.date(),
  validTo: z.date(),
  isActive: z.boolean(),
}).refine(
  (data) => data.validTo > data.validFrom,
  {
    message: 'Slutdatum måste vara efter startdatum',
    path: ['validTo'],
  }
).refine(
  (data) => {
    if (data.type === 'percentage') {
      return data.value <= 100
    }
    return true
  },
  {
    message: 'Procentuell rabatt kan inte överstiga 100%',
    path: ['value'],
  }
)

// Category validation
const categorySchema = z.object({
  ...baseEntitySchema.shape,
  branchId: z.string().uuid('Branch ID måste vara en giltig UUID'),
  name: z.string()
    .min(1, 'Kategorinamn krävs')
    .max(100, 'Kategorinamn får inte överstiga 100 tecken')
    .trim(),
  description: z.string()
    .max(500, 'Beskrivning får inte överstiga 500 tecken')
    .optional(),
  sortIndex: z.number().min(0, 'Sorteringsindex måste vara positivt'),
  channelVisibility: z.array(z.enum(['web', 'mobile', 'qr']))
    .min(1, 'Minst en kanal måste väljas'),
  imageId: z.string().uuid().optional(),
  isActive: z.boolean(),
})

// Dish validation
const dishSchema = z.object({
  ...baseEntitySchema.shape,
  branchId: z.string().uuid('Branch ID måste vara en giltig UUID'),
  categoryId: z.string().uuid('Kategori ID måste vara en giltig UUID'),
  number: z.string()
    .min(1, 'Rättnummer krävs')
    .max(10, 'Rättnummer får inte överstiga 10 tecken')
    .regex(/^[A-Za-z0-9]+$/, 'Rättnummer får endast innehålla bokstäver och siffror'),
  name: z.string()
    .min(1, 'Rättnamn krävs')
    .max(200, 'Rättnamn får inte överstiga 200 tecken')
    .trim(),
  description: z.string()
    .max(1000, 'Beskrivning får inte överstiga 1000 tecken')
    .optional(),
  basePrice: z.number()
    .min(0, 'Pris måste vara positivt')
    .max(10000, 'Pris får inte överstiga 10 000 SEK')
    .multipleOf(0.01, 'Pris måste vara i hela ören'),
  vatCode: vatCodeSchema,
  vatRate: vatRateSchema,
  discountRules: z.array(discountRuleSchema).optional(),
  stockStatus: z.enum(['available', 'unavailable'], {
    errorMap: () => ({ message: 'Lagerstatus måste vara available eller unavailable' })
  }),
  showChooseDrink: z.boolean(),
  imageIds: z.array(z.string().uuid()),
  sortIndex: z.number().min(0, 'Sorteringsindex måste vara positivt'),
  isActive: z.boolean(),
}).refine(
  (data) => {
    // Validate VAT code matches VAT rate
    const vatMapping: Record<VATCode, VATRate> = {
      '0%': 0.0,
      '12%': 0.12,
      '25%': 0.25,
    }
    return vatMapping[data.vatCode] === data.vatRate
  },
  {
    message: 'Momskod och momssats stämmer inte överens',
    path: ['vatRate'],
  }
)

// Ingredient validation
const ingredientSchema = z.object({
  ...baseEntitySchema.shape,
  categoryId: z.string().uuid('Kategori ID måste vara en giltig UUID'),
  branchId: z.string().uuid('Branch ID måste vara en giltig UUID'),
  name: z.string()
    .min(1, 'Ingrediensnamn krävs')
    .max(100, 'Ingrediensnamn får inte överstiga 100 tecken')
    .trim(),
  description: z.string()
    .max(500, 'Beskrivning får inte överstiga 500 tecken')
    .optional(),
  basePrice: z.number()
    .min(0, 'Pris måste vara positivt')
    .max(1000, 'Ingredienspris får inte överstiga 1 000 SEK')
    .multipleOf(0.01, 'Pris måste vara i hela ören'),
  vatCode: vatCodeSchema,
  vatRate: vatRateSchema,
  priceAdjustments: z.object({
    dineIn: z.number().min(0, 'Prisjustering måste vara positiv'),
    takeAway: z.number().min(0, 'Prisjustering måste vara positiv'),
  }),
  discountRules: z.array(discountRuleSchema).optional(),
  flags: z.object({
    deliveryAvailable: z.boolean(),
    pickupAvailable: z.boolean(),
    upsellItem: z.boolean(),
    isStandardIngredient: z.boolean(),
  }),
  stockStatus: z.enum(['available', 'unavailable']),
  imageId: z.string().uuid().optional(),
  usageCount: z.number().min(0, 'Användningsantal måste vara positivt'),
  sortIndex: z.number().min(0, 'Sorteringsindex måste vara positivt'),
  isActive: z.boolean(),
}).refine(
  (data) => {
    // Validate VAT code matches VAT rate
    const vatMapping: Record<VATCode, VATRate> = {
      '0%': 0.0,
      '12%': 0.12,
      '25%': 0.25,
    }
    return vatMapping[data.vatCode] === data.vatRate
  },
  {
    message: 'Momskod och momssats stämmer inte överens',
    path: ['vatRate'],
  }
).refine(
  (data) => {
    // Standard ingredients should have zero base price
    if (data.flags.isStandardIngredient && data.basePrice > 0) {
      return false
    }
    return true
  },
  {
    message: 'Standardingredienser ska ha noll som baspris',
    path: ['basePrice'],
  }
)

// Validation functions
export const validateDish = (dish: Partial<Dish>) => {
  try {
    dishSchema.parse(dish)
    return { isValid: true, errors: [] }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
          value: null,
        }))
      }
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Okänt valideringsfel', code: 'unknown', value: null }]
    }
  }
}

export const validateIngredient = (ingredient: Partial<Ingredient>) => {
  try {
    ingredientSchema.parse(ingredient)
    return { isValid: true, errors: [] }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
          value: null,
        }))
      }
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Okänt valideringsfel', code: 'unknown', value: null }]
    }
  }
}

export const validateCategory = (category: Partial<Category>) => {
  try {
    categorySchema.parse(category)
    return { isValid: true, errors: [] }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        isValid: false,
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
          value: null,
        }))
      }
    }
    return {
      isValid: false,
      errors: [{ field: 'unknown', message: 'Okänt valideringsfel', code: 'unknown', value: null }]
    }
  }
}

// Swedish-specific validation functions
export const validateSwedishOrgNumber = (orgNumber: string): boolean => {
  if (!swedishOrgNumberRegex.test(orgNumber)) {
    return false
  }
  
  // Implement Luhn algorithm for Swedish organization numbers
  const digits = orgNumber.replace('-', '').split('').map(Number)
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

export const validateSwedishPhone = (phone: string): boolean => {
  return swedishPhoneRegex.test(phone)
}

// VAT calculation validation
export const validateVATCalculation = (
  nettoAmount: number,
  vatCode: VATCode,
  vatRate: VATRate
): { isValid: boolean; calculatedVAT: number; calculatedTotal: number } => {
  const vatMapping: Record<VATCode, VATRate> = {
    '0%': 0.0,
    '12%': 0.12,
    '25%': 0.25,
  }
  
  const expectedRate = vatMapping[vatCode]
  const isValid = Math.abs(expectedRate - vatRate) < 0.001 // Allow for floating point precision
  
  const calculatedVAT = Math.round(nettoAmount * expectedRate * 100) / 100
  const calculatedTotal = Math.round((nettoAmount + calculatedVAT) * 100) / 100
  
  return {
    isValid,
    calculatedVAT,
    calculatedTotal,
  }
}

// Bulk validation for imports
export const validateBulkData = <T>(
  data: T[],
  validator: (item: T) => { isValid: boolean; errors: any[] }
) => {
  const results = data.map((item, index) => ({
    index,
    item,
    validation: validator(item),
  }))
  
  const validItems = results.filter(r => r.validation.isValid)
  const invalidItems = results.filter(r => !r.validation.isValid)
  
  return {
    totalCount: data.length,
    validCount: validItems.length,
    invalidCount: invalidItems.length,
    validItems: validItems.map(r => r.item),
    invalidItems: invalidItems.map(r => ({
      index: r.index,
      item: r.item,
      errors: r.validation.errors,
    })),
    isValid: invalidItems.length === 0,
  }
}

// Menu consistency validation
export const validateMenuConsistency = (
  dishes: Dish[],
  categories: Category[],
  ingredients: Ingredient[]
) => {
  const errors: string[] = []
  const warnings: string[] = []
  
  // Check for orphaned dishes (dishes without valid categories)
  const categoryIds = new Set(categories.map(c => c.id))
  const orphanedDishes = dishes.filter(d => !categoryIds.has(d.categoryId))
  if (orphanedDishes.length > 0) {
    errors.push(`${orphanedDishes.length} rätter har ogiltiga kategorier`)
  }
  
  // Check for duplicate dish numbers
  const dishNumbers = dishes.map(d => d.number)
  const duplicateNumbers = dishNumbers.filter((num, index) => dishNumbers.indexOf(num) !== index)
  if (duplicateNumbers.length > 0) {
    errors.push(`Duplicerade rättnummer: ${Array.from(new Set(duplicateNumbers)).join(', ')}`)
  }
  
  // Check for empty categories
  const usedCategoryIds = new Set(dishes.map(d => d.categoryId))
  const emptyCategories = categories.filter(c => c.isActive && !usedCategoryIds.has(c.id))
  if (emptyCategories.length > 0) {
    warnings.push(`${emptyCategories.length} aktiva kategorier har inga rätter`)
  }
  
  // Check for inactive dishes in active categories
  const activeCategoryIds = new Set(categories.filter(c => c.isActive).map(c => c.id))
  const inactiveDishesInActiveCategories = dishes.filter(d => 
    !d.isActive && activeCategoryIds.has(d.categoryId)
  )
  if (inactiveDishesInActiveCategories.length > 0) {
    warnings.push(`${inactiveDishesInActiveCategories.length} inaktiva rätter finns i aktiva kategorier`)
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  }
}

// Export validation schemas for use in forms
export {
  dishSchema,
  ingredientSchema,
  categorySchema,
  discountRuleSchema,
  vatCodeSchema,
  vatRateSchema,
}