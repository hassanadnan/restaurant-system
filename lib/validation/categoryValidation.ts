/**
 * Category Validation Schema
 * Implements validation for category CRUD operations with Swedish compliance
 */

import { z } from 'zod'

// Base category validation schema
export const categorySchema = z.object({
  restaurant_id: z.string().uuid('Restaurant ID must be a valid UUID'),
  name: z.string()
    .min(1, 'Category name is required')
    .max(255, 'Category name must be less than 255 characters')
    .trim(),
  description: z.string()
    .max(1000, 'Description must be less than 1000 characters')
    .optional()
    .nullable(),
  sort_order: z.number()
    .int('Sort order must be an integer')
    .min(0, 'Sort order must be non-negative')
    .default(0),
  is_active: z.boolean().default(true)
})

// Schema for creating a new category
export const createCategorySchema = categorySchema.omit({
  // These fields are auto-generated
})

// Schema for updating an existing category
export const updateCategorySchema = categorySchema.partial().omit({
  restaurant_id: true // Cannot change restaurant association
})

// Schema for bulk operations
export const bulkCategoryUpdateSchema = z.object({
  categoryIds: z.array(z.string().uuid()).min(1, 'At least one category ID is required'),
  updates: updateCategorySchema
})

// Schema for reordering categories
export const reorderCategoriesSchema = z.object({
  restaurant_id: z.string().uuid(),
  categoryIds: z.array(z.string().uuid()).min(1, 'At least one category ID is required')
})

// Schema for category filters
export const categoryFiltersSchema = z.object({
  restaurant_id: z.string().uuid(),
  is_active: z.boolean().optional(),
  name_search: z.string().optional(),
  sort_by: z.enum(['name', 'sort_order', 'created_at', 'updated_at']).default('sort_order'),
  sort_direction: z.enum(['asc', 'desc']).default('asc'),
  limit: z.number().int().min(1).max(1000).default(100),
  offset: z.number().int().min(0).default(0)
})

// Type exports for use in services
export type CategoryData = z.infer<typeof categorySchema>
export type CreateCategoryData = z.infer<typeof createCategorySchema>
export type UpdateCategoryData = z.infer<typeof updateCategorySchema>
export type BulkCategoryUpdateData = z.infer<typeof bulkCategoryUpdateSchema>
export type ReorderCategoriesData = z.infer<typeof reorderCategoriesSchema>
export type CategoryFilters = z.infer<typeof categoryFiltersSchema>

// Validation helper functions
export function validateCategory(data: unknown): CategoryData {
  return categorySchema.parse(data)
}

export function validateCreateCategory(data: unknown): CreateCategoryData {
  return createCategorySchema.parse(data)
}

export function validateUpdateCategory(data: unknown): UpdateCategoryData {
  return updateCategorySchema.parse(data)
}

export function validateBulkCategoryUpdate(data: unknown): BulkCategoryUpdateData {
  return bulkCategoryUpdateSchema.parse(data)
}

export function validateReorderCategories(data: unknown): ReorderCategoriesData {
  return reorderCategoriesSchema.parse(data)
}

export function validateCategoryFilters(data: unknown): CategoryFilters {
  return categoryFiltersSchema.parse(data)
}