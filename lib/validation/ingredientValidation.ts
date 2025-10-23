/**
 * Ingredient Validation Schemas
 * Provides Zod validation schemas for ingredient management operations
 */

import { z } from 'zod'

// Base validation schemas
export const vatCodeSchema = z.enum(['0%', '12%', '25%'])
export const stockStatusSchema = z.enum(['available', 'unavailable'])

// Price adjustments schema
export const priceAdjustmentsSchema = z.object({
  dineIn: z.number().min(0).max(999.99),
  takeAway: z.number().min(0).max(999.99)
})

// Ingredient flags schema
export const ingredientFlagsSchema = z.object({
  deliveryAvailable: z.boolean(),
  pickupAvailable: z.boolean(),
  upsellItem: z.boolean(),
  isStandardIngredient: z.boolean()
})

// Constraint rule schema for ingredient restrictions
export const constraintRuleSchema = z.object({
  type: z.enum(['item_level', 'category_level', 'order_minimum']),
  value: z.any(),
  operator: z.enum(['equals', 'greater_than', 'less_than', 'in'])
})

// Ingredient category validation
export const ingredientCategorySchema = z.object({
  id: z.string().uuid().optional(),
  restaurant_id: z.string().uuid(),
  name: z.string().min(1, 'Kategorinamn krävs').max(100, 'Kategorinamn får vara max 100 tecken'),
  description: z.string().max(500, 'Beskrivning får vara max 500 tecken').optional(),
  sort_order: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
  created_at: z.date().optional(),
  updated_at: z.date().optional()
})

// Ingredient validation
export const ingredientSchema = z.object({
  id: z.string().uuid().optional(),
  restaurant_id: z.string().uuid(),
  category_id: z.string().uuid().optional(),
  name: z.string().min(1, 'Ingrediensnamn krävs').max(100, 'Ingrediensnamn får vara max 100 tecken'),
  description: z.string().max(500, 'Beskrivning får vara max 500 tecken').optional(),
  base_price: z.number().min(0, 'Pris måste vara positivt').max(9999.99, 'Pris får vara max 9999.99 SEK'),
  vat_code: vatCodeSchema,
  vat_rate: z.number().min(0).max(1),
  price_adjustments: priceAdjustmentsSchema.default({ dineIn: 0, takeAway: 0 }),
  flags: ingredientFlagsSchema.default({
    deliveryAvailable: true,
    pickupAvailable: true,
    upsellItem: false,
    isStandardIngredient: false
  }),
  stock_status: stockStatusSchema.default('available'),
  image_id: z.string().optional(),
  usage_count: z.number().int().min(0).default(0),
  sort_index: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
  created_at: z.date().optional(),
  updated_at: z.date().optional()
})

// Dish-ingredient relationship validation
export const dishIngredientSchema = z.object({
  id: z.string().uuid().optional(),
  dish_id: z.string().uuid(),
  ingredient_id: z.string().uuid(),
  quantity: z.number().min(0.001, 'Kvantitet måste vara större än 0').max(999.999, 'Kvantitet får vara max 999.999'),
  is_required: z.boolean().default(false),
  is_default: z.boolean().default(false),
  additional_price: z.number().min(0).max(999.99).default(0),
  restrictions: z.array(constraintRuleSchema).default([]),
  created_at: z.date().optional(),
  updated_at: z.date().optional()
})

// Bulk operations validation
export const bulkIngredientActionSchema = z.object({
  type: z.enum(['update_stock', 'update_prices', 'update_category', 'activate', 'deactivate', 'delete']),
  ingredient_ids: z.array(z.string().uuid()).min(1, 'Minst en ingrediens måste väljas'),
  config: z.object({
    stock_status: stockStatusSchema.optional(),
    price_adjustment: z.number().optional(),
    category_id: z.string().uuid().optional(),
    is_active: z.boolean().optional()
  }).optional()
})

// Ingredient filters validation
export const ingredientFiltersSchema = z.object({
  category_id: z.string().uuid().optional(),
  search_query: z.string().max(100).optional(),
  stock_status: stockStatusSchema.optional(),
  is_active: z.boolean().optional(),
  is_standard_ingredient: z.boolean().optional(),
  min_usage_count: z.number().int().min(0).optional(),
  max_usage_count: z.number().int().min(0).optional()
})

// Create ingredient input validation (for API)
export const createIngredientSchema = ingredientSchema.omit({
  id: true,
  usage_count: true,
  created_at: true,
  updated_at: true
})

// Update ingredient input validation (for API)
export const updateIngredientSchema = ingredientSchema.partial().omit({
  id: true,
  restaurant_id: true,
  usage_count: true,
  created_at: true,
  updated_at: true
})

// Create ingredient category input validation (for API)
export const createIngredientCategorySchema = ingredientCategorySchema.omit({
  id: true,
  created_at: true,
  updated_at: true
})

// Update ingredient category input validation (for API)
export const updateIngredientCategorySchema = ingredientCategorySchema.partial().omit({
  id: true,
  restaurant_id: true,
  created_at: true,
  updated_at: true
})

// Create dish-ingredient relationship input validation (for API)
export const createDishIngredientSchema = dishIngredientSchema.omit({
  id: true,
  created_at: true,
  updated_at: true
})

// Update dish-ingredient relationship input validation (for API)
export const updateDishIngredientSchema = dishIngredientSchema.partial().omit({
  id: true,
  dish_id: true,
  ingredient_id: true,
  created_at: true,
  updated_at: true
})

// Type exports for TypeScript
export type IngredientCategory = z.infer<typeof ingredientCategorySchema>
export type Ingredient = z.infer<typeof ingredientSchema>
export type DishIngredient = z.infer<typeof dishIngredientSchema>
export type BulkIngredientAction = z.infer<typeof bulkIngredientActionSchema>
export type IngredientFilters = z.infer<typeof ingredientFiltersSchema>
export type CreateIngredientInput = z.infer<typeof createIngredientSchema>
export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>
export type CreateIngredientCategoryInput = z.infer<typeof createIngredientCategorySchema>
export type UpdateIngredientCategoryInput = z.infer<typeof updateIngredientCategorySchema>
export type CreateDishIngredientInput = z.infer<typeof createDishIngredientSchema>
export type UpdateDishIngredientInput = z.infer<typeof updateDishIngredientSchema>

// Validation helper functions
export function validateIngredient(data: unknown): Ingredient {
  return ingredientSchema.parse(data)
}

export function validateIngredientCategory(data: unknown): IngredientCategory {
  return ingredientCategorySchema.parse(data)
}

export function validateDishIngredient(data: unknown): DishIngredient {
  return dishIngredientSchema.parse(data)
}

export function validateCreateIngredient(data: unknown): CreateIngredientInput {
  return createIngredientSchema.parse(data)
}

export function validateUpdateIngredient(data: unknown): UpdateIngredientInput {
  return updateIngredientSchema.parse(data)
}

export function validateBulkIngredientAction(data: unknown): BulkIngredientAction {
  return bulkIngredientActionSchema.parse(data)
}

export function validateIngredientFilters(data: unknown): IngredientFilters {
  return ingredientFiltersSchema.parse(data)
}

// Custom validation functions
export function validateVATConsistency(vatCode: string, vatRate: number): boolean {
  const vatMapping: Record<string, number> = {
    '0%': 0.0,
    '12%': 0.12,
    '25%': 0.25
  }
  
  return vatMapping[vatCode] === vatRate
}

export function validatePriceRange(basePrice: number, adjustments: { dineIn: number; takeAway: number }): boolean {
  const minPrice = basePrice + Math.min(adjustments.dineIn, adjustments.takeAway)
  return minPrice >= 0
}

export function validateIngredientUsage(ingredient: Ingredient, dishIngredients: DishIngredient[]): boolean {
  const actualUsageCount = dishIngredients.filter(di => di.ingredient_id === ingredient.id).length
  return Math.abs(ingredient.usage_count - actualUsageCount) <= 1 // Allow for slight discrepancies due to timing
}