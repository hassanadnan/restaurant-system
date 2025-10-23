/**
 * Ingredient API Client
 * Implements CRUD operations for ingredients with Swedish compliance
 */

import { Ingredient, IngredientCategory, MenuAPIResponse } from '../types/menu'

// Base API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api'

class IngredientAPIClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<MenuAPIResponse<T>> {
    const url = `${API_BASE_URL}${endpoint}`
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }
    
    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    }
    
    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error)
      throw error
    }
  }
  
  // Ingredient CRUD operations
  async getIngredients(branchId: string): Promise<MenuAPIResponse<Ingredient[]>> {
    return this.request<Ingredient[]>(`/v1/branches/${branchId}/ingredients`)
  }
  
  async getIngredient(branchId: string, ingredientId: string): Promise<MenuAPIResponse<Ingredient>> {
    return this.request<Ingredient>(`/v1/branches/${branchId}/ingredients/${ingredientId}`)
  }
  
  async createIngredient(
    branchId: string, 
    ingredient: Partial<Ingredient>
  ): Promise<MenuAPIResponse<Ingredient>> {
    return this.request<Ingredient>(`/v1/branches/${branchId}/ingredients`, {
      method: 'POST',
      body: JSON.stringify(ingredient),
    })
  }
  
  async updateIngredient(
    branchId: string,
    ingredientId: string,
    updates: Partial<Ingredient>
  ): Promise<MenuAPIResponse<Ingredient>> {
    return this.request<Ingredient>(`/v1/branches/${branchId}/ingredients/${ingredientId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }
  
  async deleteIngredient(branchId: string, ingredientId: string): Promise<MenuAPIResponse<void>> {
    return this.request<void>(`/v1/branches/${branchId}/ingredients/${ingredientId}`, {
      method: 'DELETE',
    })
  }
  
  // Ingredient category operations
  async getIngredientCategories(): Promise<MenuAPIResponse<IngredientCategory[]>> {
    return this.request<IngredientCategory[]>('/v1/ingredient-categories')
  }
  
  async createIngredientCategory(
    category: Partial<IngredientCategory>
  ): Promise<MenuAPIResponse<IngredientCategory>> {
    return this.request<IngredientCategory>('/v1/ingredient-categories', {
      method: 'POST',
      body: JSON.stringify(category),
    })
  }
  
  async updateIngredientCategory(
    categoryId: string,
    updates: Partial<IngredientCategory>
  ): Promise<MenuAPIResponse<IngredientCategory>> {
    return this.request<IngredientCategory>(`/v1/ingredient-categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }
  
  async deleteIngredientCategory(categoryId: string): Promise<MenuAPIResponse<void>> {
    return this.request<void>(`/v1/ingredient-categories/${categoryId}`, {
      method: 'DELETE',
    })
  }
  
  // Bulk operations
  async bulkUpdateIngredients(
    branchId: string,
    updates: Array<{
      ingredientId: string
      updates: Partial<Ingredient>
    }>
  ): Promise<MenuAPIResponse<{ success: boolean; processedCount: number; errors: string[] }>> {
    return this.request(`/v1/branches/${branchId}/ingredients/bulk`, {
      method: 'PATCH',
      body: JSON.stringify({ updates }),
    })
  }
  
  // Stock management
  async updateIngredientStock(
    branchId: string,
    ingredientId: string,
    stockStatus: 'available' | 'unavailable'
  ): Promise<MenuAPIResponse<Ingredient>> {
    return this.request<Ingredient>(`/v1/branches/${branchId}/ingredients/${ingredientId}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stockStatus }),
    })
  }
  
  async bulkUpdateIngredientStock(
    branchId: string,
    updates: Array<{ ingredientId: string; stockStatus: 'available' | 'unavailable' }>
  ): Promise<MenuAPIResponse<{ success: boolean; processedCount: number; errors: string[] }>> {
    return this.request(`/v1/branches/${branchId}/ingredients/stock/bulk`, {
      method: 'PATCH',
      body: JSON.stringify({ updates }),
    })
  }
  
  // Price management with VAT calculations
  async updateIngredientPrice(
    branchId: string,
    ingredientId: string,
    basePrice: number,
    vatCode: '0%' | '12%' | '25%',
    priceAdjustments: {
      dineIn: number
      takeAway: number
    }
  ): Promise<MenuAPIResponse<Ingredient>> {
    const vatRates = { '0%': 0.0, '12%': 0.12, '25%': 0.25 }
    
    return this.request<Ingredient>(`/v1/branches/${branchId}/ingredients/${ingredientId}/price`, {
      method: 'PATCH',
      body: JSON.stringify({
        basePrice,
        vatCode,
        vatRate: vatRates[vatCode],
        priceAdjustments,
      }),
    })
  }
  
  // Search and filtering
  async searchIngredients(
    branchId: string,
    query: string,
    filters?: {
      categoryId?: string
      stockStatus?: 'available' | 'unavailable'
      isStandardIngredient?: boolean
      deliveryAvailable?: boolean
      pickupAvailable?: boolean
    }
  ): Promise<MenuAPIResponse<Ingredient[]>> {
    const params = new URLSearchParams({ q: query })
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, String(value))
        }
      })
    }
    
    return this.request<Ingredient[]>(`/v1/branches/${branchId}/ingredients/search?${params}`)
  }
  
  // Usage analytics
  async getIngredientUsageAnalytics(
    branchId: string,
    period: 'day' | 'week' | 'month' | 'year' = 'month'
  ): Promise<MenuAPIResponse<{
    mostUsedIngredients: Array<{ ingredientId: string; name: string; usageCount: number }>
    categoryUsage: Array<{ categoryId: string; name: string; totalUsage: number }>
    stockOutages: Array<{ ingredientId: string; name: string; outageHours: number }>
    revenueByIngredient: Array<{ ingredientId: string; name: string; revenue: number }>
  }>> {
    return this.request(`/v1/branches/${branchId}/ingredients/analytics?period=${period}`)
  }
  
  // Import/Export operations
  async exportIngredients(
    branchId: string,
    format: 'json' | 'csv' | 'xlsx' = 'json',
    ingredientIds?: string[]
  ): Promise<MenuAPIResponse<{ downloadUrl: string }>> {
    return this.request<{ downloadUrl: string }>(`/v1/branches/${branchId}/ingredients/export`, {
      method: 'POST',
      body: JSON.stringify({
        format,
        ingredientIds,
      }),
    })
  }
  
  async importIngredients(
    branchId: string,
    file: File,
    options: {
      overwriteExisting: boolean
      validateOnly: boolean
    }
  ): Promise<MenuAPIResponse<{ importId: string; validationResults: any[] }>> {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('options', JSON.stringify(options))
    
    return this.request<{ importId: string; validationResults: any[] }>(
      `/v1/branches/${branchId}/ingredients/import`,
      {
        method: 'POST',
        body: formData,
        headers: {}, // Let browser set Content-Type for FormData
      }
    )
  }
  
  // Ingredient relationships (which dishes use which ingredients)
  async getIngredientUsage(
    branchId: string,
    ingredientId: string
  ): Promise<MenuAPIResponse<{
    dishes: Array<{ dishId: string; name: string; quantity: number; isRequired: boolean }>
    totalUsage: number
  }>> {
    return this.request(`/v1/branches/${branchId}/ingredients/${ingredientId}/usage`)
  }
  
  // Standard ingredient management
  async getStandardIngredients(branchId: string): Promise<MenuAPIResponse<Ingredient[]>> {
    return this.request<Ingredient[]>(`/v1/branches/${branchId}/ingredients?standard=true`)
  }
  
  async getPremiumIngredients(branchId: string): Promise<MenuAPIResponse<Ingredient[]>> {
    return this.request<Ingredient[]>(`/v1/branches/${branchId}/ingredients?standard=false`)
  }
  
  async toggleStandardIngredient(
    branchId: string,
    ingredientId: string,
    isStandard: boolean
  ): Promise<MenuAPIResponse<Ingredient>> {
    return this.request<Ingredient>(`/v1/branches/${branchId}/ingredients/${ingredientId}/standard`, {
      method: 'PATCH',
      body: JSON.stringify({ isStandardIngredient: isStandard }),
    })
  }
}

// Export singleton instance
export const ingredientAPI = new IngredientAPIClient()

// Export types for use in components
export type { MenuAPIResponse }