/**
 * API Client Index
 * Exports all API clients for menu management
 */

export { menuAPI } from './menuAPI'
export { ingredientAPI } from './ingredientAPI'
export { categoryAPI } from './categoryAPI'

// Re-export types
export type { MenuAPIResponse, BulkAction, BulkResult } from './menuAPI'

// Combined API client for convenience
export class MenuManagementAPI {
  dishes = menuAPI
  ingredients = ingredientAPI
  categories = categoryAPI
  
  /**
   * Health check for all menu management APIs
   */
  async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; services: Record<string, boolean> }> {
    const results = {
      dishes: false,
      ingredients: false,
      categories: false
    }
    
    try {
      // Test each service with a simple request
      await Promise.allSettled([
        this.dishes.getDishes('test-branch-id').catch(() => {}),
        this.ingredients.getIngredients('test-branch-id').catch(() => {}),
        this.categories.getCategories('test-branch-id').catch(() => {})
      ]).then(([dishResult, ingredientResult, categoryResult]) => {
        results.dishes = dishResult.status !== 'rejected'
        results.ingredients = ingredientResult.status !== 'rejected'
        results.categories = categoryResult.status !== 'rejected'
      })
    } catch (error) {
      console.error('Health check failed:', error)
    }
    
    const allHealthy = Object.values(results).every(status => status)
    
    return {
      status: allHealthy ? 'healthy' : 'unhealthy',
      services: results
    }
  }
  
  /**
   * Bulk operations across multiple entity types
   */
  async bulkSync(branchId: string): Promise<{
    dishes: any[]
    ingredients: any[]
    categories: any[]
    syncTime: Date
  }> {
    const [dishesResponse, ingredientsResponse, categoriesResponse] = await Promise.all([
      this.dishes.getDishes(branchId),
      this.ingredients.getIngredients(branchId),
      this.categories.getCategories(branchId)
    ])
    
    return {
      dishes: dishesResponse.data,
      ingredients: ingredientsResponse.data,
      categories: categoriesResponse.data,
      syncTime: new Date()
    }
  }
}

// Export singleton instance
export const menuManagementAPI = new MenuManagementAPI()