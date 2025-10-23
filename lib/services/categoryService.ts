/**
 * Category Service
 * Implements CRUD operations for menu categories using Supabase
 * Replaces mock category data with real database operations
 */

import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/database.types'
import {
  validateCreateCategory,
  validateUpdateCategory,
  validateBulkCategoryUpdate,
  validateReorderCategories,
  validateCategoryFilters,
  type CreateCategoryData,
  type UpdateCategoryData,
  type BulkCategoryUpdateData,
  type ReorderCategoriesData,
  type CategoryFilters
} from '@/lib/validation/categoryValidation'

// Database types
type CategoryRow = Database['public']['Tables']['categories']['Row']
type CategoryInsert = Database['public']['Tables']['categories']['Insert']
type CategoryUpdate = Database['public']['Tables']['categories']['Update']

// Extended category type with dish count
export interface CategoryWithDishCount extends CategoryRow {
  dishCount: number
}

// Service result types
export interface CategoryServiceResult<T> {
  data: T | null
  error: string | null
  success: boolean
}

export interface BulkOperationResult {
  success: boolean
  processedCount: number
  errors: string[]
}

export class CategoryService {
  /**
   * Get all categories for a restaurant
   */
  static async getCategories(
    restaurantId: string,
    filters?: Partial<CategoryFilters>
  ): Promise<CategoryServiceResult<CategoryRow[]>> {
    try {
      const validatedFilters = validateCategoryFilters({
        restaurant_id: restaurantId,
        ...filters
      })

      let query = supabase
        .from('categories')
        .select('*')
        .eq('restaurant_id', restaurantId)

      // Apply filters
      if (validatedFilters.is_active !== undefined) {
        query = query.eq('is_active', validatedFilters.is_active)
      }

      if (validatedFilters.name_search) {
        query = query.ilike('name', `%${validatedFilters.name_search}%`)
      }

      // Apply sorting
      query = query.order(validatedFilters.sort_by, { 
        ascending: validatedFilters.sort_direction === 'asc' 
      })

      // Apply pagination
      if (validatedFilters.limit) {
        query = query.range(validatedFilters.offset, validatedFilters.offset + validatedFilters.limit - 1)
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching categories:', error)
        return {
          data: null,
          error: `Failed to fetch categories: ${error.message}`,
          success: false
        }
      }

      return {
        data: data || [],
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Error in getCategories:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Get categories with dish counts
   */
  static async getCategoriesWithDishCounts(
    restaurantId: string
  ): Promise<CategoryServiceResult<CategoryWithDishCount[]>> {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select(`
          *,
          dishes!inner(count)
        `)
        .eq('restaurant_id', restaurantId)
        .order('sort_order', { ascending: true })

      if (error) {
        console.error('Error fetching categories with dish counts:', error)
        return {
          data: null,
          error: `Failed to fetch categories with dish counts: ${error.message}`,
          success: false
        }
      }

      // Transform the data to include dish count
      const categoriesWithCounts = (data || []).map(category => ({
        ...category,
        dishCount: Array.isArray(category.dishes) ? category.dishes.length : 0
      })) as CategoryWithDishCount[]

      return {
        data: categoriesWithCounts,
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Error in getCategoriesWithDishCounts:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Get a single category by ID
   */
  static async getCategory(
    restaurantId: string,
    categoryId: string
  ): Promise<CategoryServiceResult<CategoryRow>> {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('id', categoryId)
        .single()

      if (error) {
        console.error('Error fetching category:', error)
        return {
          data: null,
          error: `Failed to fetch category: ${error.message}`,
          success: false
        }
      }

      return {
        data,
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Error in getCategory:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Create a new category
   */
  static async createCategory(
    categoryData: CreateCategoryData
  ): Promise<CategoryServiceResult<CategoryRow>> {
    try {
      const validatedData = validateCreateCategory(categoryData)

      const { data, error } = await supabase
        .from('categories')
        .insert({
          ...validatedData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating category:', error)
        return {
          data: null,
          error: `Failed to create category: ${error.message}`,
          success: false
        }
      }

      return {
        data,
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Error in createCategory:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Update an existing category
   */
  static async updateCategory(
    restaurantId: string,
    categoryId: string,
    updates: UpdateCategoryData
  ): Promise<CategoryServiceResult<CategoryRow>> {
    try {
      const validatedUpdates = validateUpdateCategory(updates)

      const { data, error } = await supabase
        .from('categories')
        .update({
          ...validatedUpdates,
          updated_at: new Date().toISOString()
        })
        .eq('restaurant_id', restaurantId)
        .eq('id', categoryId)
        .select()
        .single()

      if (error) {
        console.error('Error updating category:', error)
        return {
          data: null,
          error: `Failed to update category: ${error.message}`,
          success: false
        }
      }

      return {
        data,
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Error in updateCategory:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Delete a category
   */
  static async deleteCategory(
    restaurantId: string,
    categoryId: string
  ): Promise<CategoryServiceResult<void>> {
    try {
      // First check if category has dishes
      const { data: dishes, error: dishError } = await supabase
        .from('dishes')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .eq('category_id', categoryId)
        .limit(1)

      if (dishError) {
        console.error('Error checking category dishes:', dishError)
        return {
          data: null,
          error: `Failed to check category dependencies: ${dishError.message}`,
          success: false
        }
      }

      if (dishes && dishes.length > 0) {
        return {
          data: null,
          error: 'Cannot delete category that contains dishes. Please move or delete all dishes first.',
          success: false
        }
      }

      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('restaurant_id', restaurantId)
        .eq('id', categoryId)

      if (error) {
        console.error('Error deleting category:', error)
        return {
          data: null,
          error: `Failed to delete category: ${error.message}`,
          success: false
        }
      }

      return {
        data: null,
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Error in deleteCategory:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Reorder categories by updating sort_order
   */
  static async reorderCategories(
    reorderData: ReorderCategoriesData
  ): Promise<CategoryServiceResult<CategoryRow[]>> {
    try {
      const validatedData = validateReorderCategories(reorderData)
      const { restaurant_id, categoryIds } = validatedData

      // Update each category with its new sort order
      const updates = categoryIds.map((categoryId, index) => ({
        id: categoryId,
        sort_order: index,
        updated_at: new Date().toISOString()
      }))

      // Use a transaction to update all categories
      const { data, error } = await supabase.rpc('update_category_order', {
        restaurant_id,
        category_updates: updates
      })

      if (error) {
        // Fallback to individual updates if RPC function doesn't exist
        const results = []
        for (let i = 0; i < categoryIds.length; i++) {
          const { data: updatedCategory, error: updateError } = await supabase
            .from('categories')
            .update({
              sort_order: i,
              updated_at: new Date().toISOString()
            })
            .eq('restaurant_id', restaurant_id)
            .eq('id', categoryIds[i])
            .select()
            .single()

          if (updateError) {
            console.error('Error updating category order:', updateError)
            return {
              data: null,
              error: `Failed to reorder categories: ${updateError.message}`,
              success: false
            }
          }

          results.push(updatedCategory)
        }

        return {
          data: results,
          error: null,
          success: true
        }
      }

      // Get the updated categories
      const { data: updatedCategories, error: fetchError } = await supabase
        .from('categories')
        .select('*')
        .eq('restaurant_id', restaurant_id)
        .in('id', categoryIds)
        .order('sort_order', { ascending: true })

      if (fetchError) {
        console.error('Error fetching reordered categories:', fetchError)
        return {
          data: null,
          error: `Failed to fetch reordered categories: ${fetchError.message}`,
          success: false
        }
      }

      return {
        data: updatedCategories || [],
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Error in reorderCategories:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Move category up in sort order
   */
  static async moveCategoryUp(
    restaurantId: string,
    categoryId: string
  ): Promise<CategoryServiceResult<CategoryRow[]>> {
    try {
      // Get current category
      const { data: currentCategory, error: currentError } = await supabase
        .from('categories')
        .select('sort_order')
        .eq('restaurant_id', restaurantId)
        .eq('id', categoryId)
        .single()

      if (currentError || !currentCategory) {
        return {
          data: null,
          error: 'Category not found',
          success: false
        }
      }

      // Get category with the previous sort order
      const { data: previousCategory, error: previousError } = await supabase
        .from('categories')
        .select('id, sort_order')
        .eq('restaurant_id', restaurantId)
        .lt('sort_order', currentCategory.sort_order)
        .order('sort_order', { ascending: false })
        .limit(1)
        .single()

      if (previousError || !previousCategory) {
        // Already at the top
        return this.getCategories(restaurantId)
      }

      // Swap sort orders
      const { error: swapError } = await supabase.rpc('swap_category_order', {
        restaurant_id: restaurantId,
        category_id_1: categoryId,
        category_id_2: previousCategory.id
      })

      if (swapError) {
        // Fallback to manual swap
        await supabase
          .from('categories')
          .update({ 
            sort_order: previousCategory.sort_order,
            updated_at: new Date().toISOString()
          })
          .eq('id', categoryId)

        await supabase
          .from('categories')
          .update({ 
            sort_order: currentCategory.sort_order,
            updated_at: new Date().toISOString()
          })
          .eq('id', previousCategory.id)
      }

      return this.getCategories(restaurantId)
    } catch (error) {
      console.error('Error in moveCategoryUp:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Move category down in sort order
   */
  static async moveCategoryDown(
    restaurantId: string,
    categoryId: string
  ): Promise<CategoryServiceResult<CategoryRow[]>> {
    try {
      // Get current category
      const { data: currentCategory, error: currentError } = await supabase
        .from('categories')
        .select('sort_order')
        .eq('restaurant_id', restaurantId)
        .eq('id', categoryId)
        .single()

      if (currentError || !currentCategory) {
        return {
          data: null,
          error: 'Category not found',
          success: false
        }
      }

      // Get category with the next sort order
      const { data: nextCategory, error: nextError } = await supabase
        .from('categories')
        .select('id, sort_order')
        .eq('restaurant_id', restaurantId)
        .gt('sort_order', currentCategory.sort_order)
        .order('sort_order', { ascending: true })
        .limit(1)
        .single()

      if (nextError || !nextCategory) {
        // Already at the bottom
        return this.getCategories(restaurantId)
      }

      // Swap sort orders
      const { error: swapError } = await supabase.rpc('swap_category_order', {
        restaurant_id: restaurantId,
        category_id_1: categoryId,
        category_id_2: nextCategory.id
      })

      if (swapError) {
        // Fallback to manual swap
        await supabase
          .from('categories')
          .update({ 
            sort_order: nextCategory.sort_order,
            updated_at: new Date().toISOString()
          })
          .eq('id', categoryId)

        await supabase
          .from('categories')
          .update({ 
            sort_order: currentCategory.sort_order,
            updated_at: new Date().toISOString()
          })
          .eq('id', nextCategory.id)
      }

      return this.getCategories(restaurantId)
    } catch (error) {
      console.error('Error in moveCategoryDown:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Bulk update categories
   */
  static async bulkUpdateCategories(
    restaurantId: string,
    bulkData: BulkCategoryUpdateData
  ): Promise<CategoryServiceResult<BulkOperationResult>> {
    try {
      const validatedData = validateBulkCategoryUpdate(bulkData)
      const { categoryIds, updates } = validatedData

      const results: BulkOperationResult = {
        success: true,
        processedCount: 0,
        errors: []
      }

      // Update each category individually
      for (const categoryId of categoryIds) {
        try {
          const { error } = await supabase
            .from('categories')
            .update({
              ...updates,
              updated_at: new Date().toISOString()
            })
            .eq('restaurant_id', restaurantId)
            .eq('id', categoryId)

          if (error) {
            results.errors.push(`Category ${categoryId}: ${error.message}`)
          } else {
            results.processedCount++
          }
        } catch (error) {
          results.errors.push(`Category ${categoryId}: ${error instanceof Error ? error.message : 'Unknown error'}`)
        }
      }

      results.success = results.errors.length === 0

      return {
        data: results,
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Error in bulkUpdateCategories:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }

  /**
   * Bulk toggle active status
   */
  static async bulkToggleActive(
    restaurantId: string,
    categoryIds: string[],
    isActive: boolean
  ): Promise<CategoryServiceResult<BulkOperationResult>> {
    return this.bulkUpdateCategories(restaurantId, {
      categoryIds,
      updates: { is_active: isActive }
    })
  }

  /**
   * Get dish count for each category
   */
  static async getDishCountByCategory(
    restaurantId: string
  ): Promise<CategoryServiceResult<Record<string, number>>> {
    try {
      const { data, error } = await supabase
        .from('dishes')
        .select('category_id')
        .eq('restaurant_id', restaurantId)
        .not('category_id', 'is', null)

      if (error) {
        console.error('Error fetching dish counts:', error)
        return {
          data: null,
          error: `Failed to fetch dish counts: ${error.message}`,
          success: false
        }
      }

      // Count dishes by category
      const counts: Record<string, number> = {}
      data?.forEach(dish => {
        if (dish.category_id) {
          counts[dish.category_id] = (counts[dish.category_id] || 0) + 1
        }
      })

      return {
        data: counts,
        error: null,
        success: true
      }
    } catch (error) {
      console.error('Error in getDishCountByCategory:', error)
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        success: false
      }
    }
  }
}