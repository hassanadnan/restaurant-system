/**
 * Ingredient Service
 * Handles all ingredient-related database operations with full CRUD functionality
 */

import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/database.types'
import {
  validateCreateIngredient,
  validateUpdateIngredient,
  validateBulkIngredientAction,
  validateIngredientFilters,
  type Ingredient,
  type IngredientCategory,
  type DishIngredient,
  type CreateIngredientInput,
  type UpdateIngredientInput,
  type CreateIngredientCategoryInput,
  type UpdateIngredientCategoryInput,
  type CreateDishIngredientInput,
  type UpdateDishIngredientInput,
  type BulkIngredientAction,
  type IngredientFilters
} from '@/lib/validation/ingredientValidation'

// Type aliases for database types
type DbIngredient = Database['public']['Tables']['ingredients']['Row']
type DbIngredientCategory = Database['public']['Tables']['ingredient_categories']['Row']
type DbDishIngredient = Database['public']['Tables']['dish_ingredients']['Row']

export class IngredientService {
  /**
   * Get all ingredients for a restaurant with optional filtering
   */
  static async getIngredients(
    restaurantId: string, 
    filters?: IngredientFilters
  ): Promise<Ingredient[]> {
    try {
      let query = supabase
        .from('ingredients')
        .select(`
          *,
          category:ingredient_categories(id, name, sort_order)
        `)
        .eq('restaurant_id', restaurantId)
        .order('sort_index')

      // Apply filters
      if (filters) {
        const validFilters = validateIngredientFilters(filters)
        
        if (validFilters.category_id) {
          query = query.eq('category_id', validFilters.category_id)
        }
        
        if (validFilters.search_query) {
          query = query.or(`name.ilike.%${validFilters.search_query}%,description.ilike.%${validFilters.search_query}%`)
        }
        
        if (validFilters.stock_status) {
          query = query.eq('stock_status', validFilters.stock_status)
        }
        
        if (validFilters.is_active !== undefined) {
          query = query.eq('is_active', validFilters.is_active)
        }
        
        if (validFilters.is_standard_ingredient !== undefined) {
          query = query.eq('flags->>isStandardIngredient', validFilters.is_standard_ingredient.toString())
        }
        
        if (validFilters.min_usage_count !== undefined) {
          query = query.gte('usage_count', validFilters.min_usage_count)
        }
        
        if (validFilters.max_usage_count !== undefined) {
          query = query.lte('usage_count', validFilters.max_usage_count)
        }
      }

      const { data, error } = await query

      if (error) {
        console.error('Error fetching ingredients:', error)
        throw new Error(`Failed to fetch ingredients: ${error.message}`)
      }

      return (data || []).map(this.transformDbIngredientToIngredient)
    } catch (error) {
      console.error('IngredientService.getIngredients error:', error)
      throw error
    }
  }

  /**
   * Get a single ingredient by ID
   */
  static async getIngredientById(ingredientId: string): Promise<Ingredient | null> {
    try {
      const { data, error } = await supabase
        .from('ingredients')
        .select(`
          *,
          category:ingredient_categories(id, name, sort_order)
        `)
        .eq('id', ingredientId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return null
        }
        console.error('Error fetching ingredient:', error)
        throw new Error(`Failed to fetch ingredient: ${error.message}`)
      }

      return this.transformDbIngredientToIngredient(data)
    } catch (error) {
      console.error('IngredientService.getIngredientById error:', error)
      throw error
    }
  }

  /**
   * Create a new ingredient
   */
  static async createIngredient(ingredientData: CreateIngredientInput): Promise<Ingredient> {
    try {
      const validatedData = validateCreateIngredient(ingredientData)
      
      const { data, error } = await supabase
        .from('ingredients')
        .insert({
          restaurant_id: validatedData.restaurant_id,
          category_id: validatedData.category_id,
          name: validatedData.name,
          description: validatedData.description,
          base_price: validatedData.base_price,
          vat_code: validatedData.vat_code,
          vat_rate: validatedData.vat_rate,
          price_adjustments: validatedData.price_adjustments,
          flags: validatedData.flags,
          stock_status: validatedData.stock_status,
          image_id: validatedData.image_id,
          sort_index: validatedData.sort_index,
          is_active: validatedData.is_active
        })
        .select(`
          *,
          category:ingredient_categories(id, name, sort_order)
        `)
        .single()

      if (error) {
        console.error('Error creating ingredient:', error)
        throw new Error(`Failed to create ingredient: ${error.message}`)
      }

      return this.transformDbIngredientToIngredient(data)
    } catch (error) {
      console.error('IngredientService.createIngredient error:', error)
      throw error
    }
  }

  /**
   * Update an existing ingredient
   */
  static async updateIngredient(
    ingredientId: string, 
    updates: UpdateIngredientInput
  ): Promise<Ingredient> {
    try {
      const validatedUpdates = validateUpdateIngredient(updates)
      
      const { data, error } = await supabase
        .from('ingredients')
        .update({
          ...validatedUpdates,
          updated_at: new Date().toISOString()
        })
        .eq('id', ingredientId)
        .select(`
          *,
          category:ingredient_categories(id, name, sort_order)
        `)
        .single()

      if (error) {
        console.error('Error updating ingredient:', error)
        throw new Error(`Failed to update ingredient: ${error.message}`)
      }

      return this.transformDbIngredientToIngredient(data)
    } catch (error) {
      console.error('IngredientService.updateIngredient error:', error)
      throw error
    }
  }

  /**
   * Delete an ingredient
   */
  static async deleteIngredient(ingredientId: string): Promise<void> {
    try {
      // First check if ingredient is used in any dishes
      const { data: dishIngredients, error: checkError } = await supabase
        .from('dish_ingredients')
        .select('id')
        .eq('ingredient_id', ingredientId)
        .limit(1)

      if (checkError) {
        console.error('Error checking ingredient usage:', checkError)
        throw new Error(`Failed to check ingredient usage: ${checkError.message}`)
      }

      if (dishIngredients && dishIngredients.length > 0) {
        throw new Error('Cannot delete ingredient that is used in dishes. Remove from dishes first.')
      }

      const { error } = await supabase
        .from('ingredients')
        .delete()
        .eq('id', ingredientId)

      if (error) {
        console.error('Error deleting ingredient:', error)
        throw new Error(`Failed to delete ingredient: ${error.message}`)
      }
    } catch (error) {
      console.error('IngredientService.deleteIngredient error:', error)
      throw error
    }
  }

  /**
   * Get all ingredient categories for a restaurant
   */
  static async getIngredientCategories(restaurantId: string): Promise<IngredientCategory[]> {
    try {
      const { data, error } = await supabase
        .from('ingredient_categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('sort_order')

      if (error) {
        console.error('Error fetching ingredient categories:', error)
        throw new Error(`Failed to fetch ingredient categories: ${error.message}`)
      }

      return (data || []).map(this.transformDbIngredientCategoryToIngredientCategory)
    } catch (error) {
      console.error('IngredientService.getIngredientCategories error:', error)
      throw error
    }
  }

  /**
   * Create a new ingredient category
   */
  static async createIngredientCategory(
    categoryData: CreateIngredientCategoryInput
  ): Promise<IngredientCategory> {
    try {
      const { data, error } = await supabase
        .from('ingredient_categories')
        .insert(categoryData)
        .select()
        .single()

      if (error) {
        console.error('Error creating ingredient category:', error)
        throw new Error(`Failed to create ingredient category: ${error.message}`)
      }

      return this.transformDbIngredientCategoryToIngredientCategory(data)
    } catch (error) {
      console.error('IngredientService.createIngredientCategory error:', error)
      throw error
    }
  }

  /**
   * Update an ingredient category
   */
  static async updateIngredientCategory(
    categoryId: string,
    updates: UpdateIngredientCategoryInput
  ): Promise<IngredientCategory> {
    try {
      const { data, error } = await supabase
        .from('ingredient_categories')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', categoryId)
        .select()
        .single()

      if (error) {
        console.error('Error updating ingredient category:', error)
        throw new Error(`Failed to update ingredient category: ${error.message}`)
      }

      return this.transformDbIngredientCategoryToIngredientCategory(data)
    } catch (error) {
      console.error('IngredientService.updateIngredientCategory error:', error)
      throw error
    }
  }

  /**
   * Delete an ingredient category
   */
  static async deleteIngredientCategory(categoryId: string): Promise<void> {
    try {
      // First check if category has ingredients
      const { data: ingredients, error: checkError } = await supabase
        .from('ingredients')
        .select('id')
        .eq('category_id', categoryId)
        .limit(1)

      if (checkError) {
        console.error('Error checking category usage:', checkError)
        throw new Error(`Failed to check category usage: ${checkError.message}`)
      }

      if (ingredients && ingredients.length > 0) {
        throw new Error('Cannot delete category that contains ingredients. Move or delete ingredients first.')
      }

      const { error } = await supabase
        .from('ingredient_categories')
        .delete()
        .eq('id', categoryId)

      if (error) {
        console.error('Error deleting ingredient category:', error)
        throw new Error(`Failed to delete ingredient category: ${error.message}`)
      }
    } catch (error) {
      console.error('IngredientService.deleteIngredientCategory error:', error)
      throw error
    }
  }

  /**
   * Get dish-ingredient relationships for a dish
   */
  static async getDishIngredients(dishId: string): Promise<DishIngredient[]> {
    try {
      const { data, error } = await supabase
        .from('dish_ingredients')
        .select(`
          *,
          ingredient:ingredients(id, name, base_price, stock_status)
        `)
        .eq('dish_id', dishId)
        .order('created_at')

      if (error) {
        console.error('Error fetching dish ingredients:', error)
        throw new Error(`Failed to fetch dish ingredients: ${error.message}`)
      }

      return (data || []).map(this.transformDbDishIngredientToDishIngredient)
    } catch (error) {
      console.error('IngredientService.getDishIngredients error:', error)
      throw error
    }
  }

  /**
   * Add ingredient to dish
   */
  static async addIngredientToDish(
    relationshipData: CreateDishIngredientInput
  ): Promise<DishIngredient> {
    try {
      const { data, error } = await supabase
        .from('dish_ingredients')
        .insert(relationshipData)
        .select(`
          *,
          ingredient:ingredients(id, name, base_price, stock_status)
        `)
        .single()

      if (error) {
        console.error('Error adding ingredient to dish:', error)
        throw new Error(`Failed to add ingredient to dish: ${error.message}`)
      }

      return this.transformDbDishIngredientToDishIngredient(data)
    } catch (error) {
      console.error('IngredientService.addIngredientToDish error:', error)
      throw error
    }
  }

  /**
   * Update dish-ingredient relationship
   */
  static async updateDishIngredient(
    relationshipId: string,
    updates: UpdateDishIngredientInput
  ): Promise<DishIngredient> {
    try {
      const { data, error } = await supabase
        .from('dish_ingredients')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', relationshipId)
        .select(`
          *,
          ingredient:ingredients(id, name, base_price, stock_status)
        `)
        .single()

      if (error) {
        console.error('Error updating dish ingredient:', error)
        throw new Error(`Failed to update dish ingredient: ${error.message}`)
      }

      return this.transformDbDishIngredientToDishIngredient(data)
    } catch (error) {
      console.error('IngredientService.updateDishIngredient error:', error)
      throw error
    }
  }

  /**
   * Remove ingredient from dish
   */
  static async removeIngredientFromDish(relationshipId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('dish_ingredients')
        .delete()
        .eq('id', relationshipId)

      if (error) {
        console.error('Error removing ingredient from dish:', error)
        throw new Error(`Failed to remove ingredient from dish: ${error.message}`)
      }
    } catch (error) {
      console.error('IngredientService.removeIngredientFromDish error:', error)
      throw error
    }
  }

  /**
   * Perform bulk operations on ingredients
   */
  static async bulkUpdateIngredients(action: BulkIngredientAction): Promise<{
    success: boolean
    processedCount: number
    errors: string[]
  }> {
    try {
      const validatedAction = validateBulkIngredientAction(action)
      let processedCount = 0
      const errors: string[] = []

      switch (validatedAction.type) {
        case 'update_stock':
          if (validatedAction.config?.stock_status) {
            const { error } = await supabase
              .from('ingredients')
              .update({ 
                stock_status: validatedAction.config.stock_status,
                updated_at: new Date().toISOString()
              })
              .in('id', validatedAction.ingredient_ids)

            if (error) {
              errors.push(`Stock update failed: ${error.message}`)
            } else {
              processedCount = validatedAction.ingredient_ids.length
            }
          }
          break

        case 'update_category':
          if (validatedAction.config?.category_id) {
            const { error } = await supabase
              .from('ingredients')
              .update({ 
                category_id: validatedAction.config.category_id,
                updated_at: new Date().toISOString()
              })
              .in('id', validatedAction.ingredient_ids)

            if (error) {
              errors.push(`Category update failed: ${error.message}`)
            } else {
              processedCount = validatedAction.ingredient_ids.length
            }
          }
          break

        case 'activate':
        case 'deactivate':
          const isActive = validatedAction.type === 'activate'
          const { error } = await supabase
            .from('ingredients')
            .update({ 
              is_active: isActive,
              updated_at: new Date().toISOString()
            })
            .in('id', validatedAction.ingredient_ids)

          if (error) {
            errors.push(`${validatedAction.type} failed: ${error.message}`)
          } else {
            processedCount = validatedAction.ingredient_ids.length
          }
          break

        case 'delete':
          // Check for usage before deletion
          const { data: usedIngredients } = await supabase
            .from('dish_ingredients')
            .select('ingredient_id')
            .in('ingredient_id', validatedAction.ingredient_ids)

          const usedIds = new Set((usedIngredients || []).map(di => di.ingredient_id))
          const safeToDelete = validatedAction.ingredient_ids.filter(id => !usedIds.has(id))
          
          if (safeToDelete.length > 0) {
            const { error } = await supabase
              .from('ingredients')
              .delete()
              .in('id', safeToDelete)

            if (error) {
              errors.push(`Deletion failed: ${error.message}`)
            } else {
              processedCount = safeToDelete.length
            }
          }

          if (usedIds.size > 0) {
            errors.push(`${usedIds.size} ingredients could not be deleted because they are used in dishes`)
          }
          break

        default:
          errors.push(`Unknown bulk action type: ${validatedAction.type}`)
      }

      return {
        success: errors.length === 0,
        processedCount,
        errors
      }
    } catch (error) {
      console.error('IngredientService.bulkUpdateIngredients error:', error)
      return {
        success: false,
        processedCount: 0,
        errors: [error instanceof Error ? error.message : 'Unknown error occurred']
      }
    }
  }

  /**
   * Get ingredient usage statistics
   */
  static async getIngredientUsageStats(restaurantId: string): Promise<{
    totalIngredients: number
    availableIngredients: number
    mostUsedIngredients: Array<{ id: string; name: string; usage_count: number }>
    leastUsedIngredients: Array<{ id: string; name: string; usage_count: number }>
  }> {
    try {
      const { data: ingredients, error } = await supabase
        .from('ingredients')
        .select('id, name, usage_count, stock_status')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)

      if (error) {
        console.error('Error fetching ingredient stats:', error)
        throw new Error(`Failed to fetch ingredient stats: ${error.message}`)
      }

      const totalIngredients = ingredients?.length || 0
      const availableIngredients = ingredients?.filter(i => i.stock_status === 'available').length || 0
      
      const sortedByUsage = [...(ingredients || [])].sort((a, b) => b.usage_count - a.usage_count)
      const mostUsedIngredients = sortedByUsage.slice(0, 5)
      const leastUsedIngredients = sortedByUsage.slice(-5).reverse()

      return {
        totalIngredients,
        availableIngredients,
        mostUsedIngredients,
        leastUsedIngredients
      }
    } catch (error) {
      console.error('IngredientService.getIngredientUsageStats error:', error)
      throw error
    }
  }

  // Private helper methods for data transformation
  private static transformDbIngredientToIngredient(dbIngredient: any): Ingredient {
    return {
      id: dbIngredient.id,
      restaurant_id: dbIngredient.restaurant_id || '',
      category_id: dbIngredient.category_id,
      name: dbIngredient.name,
      description: dbIngredient.description,
      base_price: dbIngredient.base_price || 0,
      vat_code: dbIngredient.vat_code || '25%',
      vat_rate: dbIngredient.vat_rate || 0.25,
      price_adjustments: dbIngredient.price_adjustments || { dineIn: 0, takeAway: 0 },
      flags: dbIngredient.flags || {
        deliveryAvailable: true,
        pickupAvailable: true,
        upsellItem: false,
        isStandardIngredient: false
      },
      stock_status: dbIngredient.stock_status || 'available',
      image_id: dbIngredient.image_id,
      usage_count: dbIngredient.usage_count || 0,
      sort_index: dbIngredient.sort_index || 0,
      is_active: dbIngredient.is_active !== false,
      created_at: new Date(dbIngredient.created_at || Date.now()),
      updated_at: new Date(dbIngredient.updated_at || Date.now())
    }
  }

  private static transformDbIngredientCategoryToIngredientCategory(dbCategory: any): IngredientCategory {
    return {
      id: dbCategory.id,
      restaurant_id: dbCategory.restaurant_id || '',
      name: dbCategory.name,
      description: dbCategory.description,
      sort_order: dbCategory.sort_order || 0,
      is_active: dbCategory.is_active !== false,
      created_at: new Date(dbCategory.created_at || Date.now()),
      updated_at: new Date(dbCategory.updated_at || Date.now())
    }
  }

  private static transformDbDishIngredientToDishIngredient(dbDishIngredient: any): DishIngredient {
    return {
      id: dbDishIngredient.id,
      dish_id: dbDishIngredient.dish_id || '',
      ingredient_id: dbDishIngredient.ingredient_id || '',
      quantity: dbDishIngredient.quantity || 1,
      is_required: dbDishIngredient.is_required || false,
      is_default: dbDishIngredient.is_default || false,
      additional_price: dbDishIngredient.additional_price || 0,
      restrictions: dbDishIngredient.restrictions || [],
      created_at: new Date(dbDishIngredient.created_at || Date.now()),
      updated_at: new Date(dbDishIngredient.updated_at || Date.now())
    }
  }
}