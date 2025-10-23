/**
 * Dish Service Layer
 * Handles all CRUD operations for dishes with Supabase integration
 */

import { supabase } from '@/lib/supabase/client'
import type { Database } from '@/lib/supabase/database.types'
import type { Dish } from '@/lib/types'
import { 
  dishCreateSchema, 
  dishUpdateSchema, 
  legacyDishToDbSchema,
  dbRowToLegacyDish,
  type DishCreateInput,
  type DishUpdateInput 
} from '@/lib/validation/dishValidation'

type DishRow = Database['public']['Tables']['dishes']['Row']
type DishInsert = Database['public']['Tables']['dishes']['Insert']
type DishUpdate = Database['public']['Tables']['dishes']['Update']

export class DishService {
  /**
   * Get all dishes for a restaurant
   */
  static async getDishes(restaurantId: string): Promise<Dish[]> {
    try {
      const { data, error } = await supabase
        .from('dishes')
        .select(`
          *,
          category:categories(id, name)
        `)
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('sort_index', { ascending: true })

      if (error) {
        console.error('Error fetching dishes:', error)
        throw new Error(`Failed to fetch dishes: ${error.message}`)
      }

      return (data || []).map(dbRowToLegacyDish)
    } catch (error) {
      console.error('DishService.getDishes error:', error)
      throw error
    }
  }

  /**
   * Get a single dish by ID
   */
  static async getDishById(dishId: string, restaurantId: string): Promise<Dish | null> {
    try {
      const { data, error } = await supabase
        .from('dishes')
        .select(`
          *,
          category:categories(id, name)
        `)
        .eq('id', dishId)
        .eq('restaurant_id', restaurantId)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          return null // Not found
        }
        console.error('Error fetching dish:', error)
        throw new Error(`Failed to fetch dish: ${error.message}`)
      }

      return dbRowToLegacyDish(data)
    } catch (error) {
      console.error('DishService.getDishById error:', error)
      throw error
    }
  }

  /**
   * Create a new dish
   */
  static async createDish(dishData: Partial<Dish>, restaurantId: string): Promise<Dish> {
    try {
      // Transform legacy format to database format
      const transformedData = legacyDishToDbSchema.parse(dishData)
      
      // Add restaurant_id and validate
      const validatedData = dishCreateSchema.parse({
        ...transformedData,
        restaurant_id: restaurantId,
      })

      const { data, error } = await supabase
        .from('dishes')
        .insert(validatedData)
        .select(`
          *,
          category:categories(id, name)
        `)
        .single()

      if (error) {
        console.error('Error creating dish:', error)
        throw new Error(`Failed to create dish: ${error.message}`)
      }

      return dbRowToLegacyDish(data)
    } catch (error) {
      console.error('DishService.createDish error:', error)
      throw error
    }
  }

  /**
   * Update an existing dish
   */
  static async updateDish(dishId: string, updates: Partial<Dish>, restaurantId: string): Promise<Dish> {
    try {
      // Transform legacy format to database format
      const transformedUpdates = legacyDishToDbSchema.partial().parse(updates)
      
      // Validate updates
      const validatedUpdates = dishUpdateSchema.parse({
        ...transformedUpdates,
        updated_at: new Date().toISOString(),
      })

      const { data, error } = await supabase
        .from('dishes')
        .update(validatedUpdates)
        .eq('id', dishId)
        .eq('restaurant_id', restaurantId)
        .select(`
          *,
          category:categories(id, name)
        `)
        .single()

      if (error) {
        console.error('Error updating dish:', error)
        throw new Error(`Failed to update dish: ${error.message}`)
      }

      return dbRowToLegacyDish(data)
    } catch (error) {
      console.error('DishService.updateDish error:', error)
      throw error
    }
  }

  /**
   * Delete a dish (soft delete by setting is_active to false)
   */
  static async deleteDish(dishId: string, restaurantId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('dishes')
        .update({ 
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', dishId)
        .eq('restaurant_id', restaurantId)

      if (error) {
        console.error('Error deleting dish:', error)
        throw new Error(`Failed to delete dish: ${error.message}`)
      }
    } catch (error) {
      console.error('DishService.deleteDish error:', error)
      throw error
    }
  }

  /**
   * Hard delete a dish (permanently remove from database)
   */
  static async hardDeleteDish(dishId: string, restaurantId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('dishes')
        .delete()
        .eq('id', dishId)
        .eq('restaurant_id', restaurantId)

      if (error) {
        console.error('Error hard deleting dish:', error)
        throw new Error(`Failed to permanently delete dish: ${error.message}`)
      }
    } catch (error) {
      console.error('DishService.hardDeleteDish error:', error)
      throw error
    }
  }

  /**
   * Get dishes by category
   */
  static async getDishesByCategory(categoryId: string, restaurantId: string): Promise<Dish[]> {
    try {
      const { data, error } = await supabase
        .from('dishes')
        .select(`
          *,
          category:categories(id, name)
        `)
        .eq('category_id', categoryId)
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('sort_index', { ascending: true })

      if (error) {
        console.error('Error fetching dishes by category:', error)
        throw new Error(`Failed to fetch dishes by category: ${error.message}`)
      }

      return (data || []).map(dbRowToLegacyDish)
    } catch (error) {
      console.error('DishService.getDishesByCategory error:', error)
      throw error
    }
  }

  /**
   * Search dishes by name or description
   */
  static async searchDishes(query: string, restaurantId: string): Promise<Dish[]> {
    try {
      const { data, error } = await supabase
        .from('dishes')
        .select(`
          *,
          category:categories(id, name)
        `)
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
        .order('sort_index', { ascending: true })

      if (error) {
        console.error('Error searching dishes:', error)
        throw new Error(`Failed to search dishes: ${error.message}`)
      }

      return (data || []).map(dbRowToLegacyDish)
    } catch (error) {
      console.error('DishService.searchDishes error:', error)
      throw error
    }
  }

  /**
   * Update dish stock status
   */
  static async updateDishStock(dishId: string, stockStatus: 'available' | 'unavailable', restaurantId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('dishes')
        .update({ 
          stock_status: stockStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', dishId)
        .eq('restaurant_id', restaurantId)

      if (error) {
        console.error('Error updating dish stock:', error)
        throw new Error(`Failed to update dish stock: ${error.message}`)
      }
    } catch (error) {
      console.error('DishService.updateDishStock error:', error)
      throw error
    }
  }

  /**
   * Bulk update dishes
   */
  static async bulkUpdateDishes(
    dishIds: string[], 
    updates: Partial<DishUpdateInput>, 
    restaurantId: string
  ): Promise<Dish[]> {
    try {
      const validatedUpdates = dishUpdateSchema.parse({
        ...updates,
        updated_at: new Date().toISOString(),
      })

      const { data, error } = await supabase
        .from('dishes')
        .update(validatedUpdates)
        .in('id', dishIds)
        .eq('restaurant_id', restaurantId)
        .select(`
          *,
          category:categories(id, name)
        `)

      if (error) {
        console.error('Error bulk updating dishes:', error)
        throw new Error(`Failed to bulk update dishes: ${error.message}`)
      }

      return (data || []).map(dbRowToLegacyDish)
    } catch (error) {
      console.error('DishService.bulkUpdateDishes error:', error)
      throw error
    }
  }

  /**
   * Reorder dishes within a category
   */
  static async reorderDishes(dishUpdates: { id: string; sort_index: number }[], restaurantId: string): Promise<void> {
    try {
      // Use a transaction to update all dishes atomically
      const updates = dishUpdates.map(({ id, sort_index }) => 
        supabase
          .from('dishes')
          .update({ 
            sort_index,
            updated_at: new Date().toISOString()
          })
          .eq('id', id)
          .eq('restaurant_id', restaurantId)
      )

      // Execute all updates
      const results = await Promise.all(updates)
      
      // Check for errors
      const errors = results.filter(result => result.error)
      if (errors.length > 0) {
        console.error('Error reordering dishes:', errors)
        throw new Error('Failed to reorder some dishes')
      }
    } catch (error) {
      console.error('DishService.reorderDishes error:', error)
      throw error
    }
  }

  /**
   * Get dish count by category
   */
  static async getDishCountByCategory(restaurantId: string): Promise<Record<string, number>> {
    try {
      const { data, error } = await supabase
        .from('dishes')
        .select('category_id')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)

      if (error) {
        console.error('Error getting dish count by category:', error)
        throw new Error(`Failed to get dish count by category: ${error.message}`)
      }

      // Count dishes by category
      const counts: Record<string, number> = {}
      data?.forEach(dish => {
        if (dish.category_id) {
          counts[dish.category_id] = (counts[dish.category_id] || 0) + 1
        }
      })

      return counts
    } catch (error) {
      console.error('DishService.getDishCountByCategory error:', error)
      throw error
    }
  }
}