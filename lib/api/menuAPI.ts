/**
 * Menu API Client
 * Implements CRUD operations for dishes with Swedish compliance
 */

import { Dish, MenuAPIResponse, BulkAction, BulkResult } from '../types/menu'

// Base API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api'

class MenuAPIClient {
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
  
  // Dish CRUD operations
  async getDishes(branchId: string): Promise<MenuAPIResponse<Dish[]>> {
    return this.request<Dish[]>(`/v1/branches/${branchId}/dishes`)
  }
  
  async getDish(branchId: string, dishId: string): Promise<MenuAPIResponse<Dish>> {
    return this.request<Dish>(`/v1/branches/${branchId}/dishes/${dishId}`)
  }
  
  async createDish(branchId: string, dish: Partial<Dish>): Promise<MenuAPIResponse<Dish>> {
    return this.request<Dish>(`/v1/branches/${branchId}/dishes`, {
      method: 'POST',
      body: JSON.stringify(dish),
    })
  }
  
  async updateDish(
    branchId: string, 
    dishId: string, 
    updates: Partial<Dish>
  ): Promise<MenuAPIResponse<Dish>> {
    return this.request<Dish>(`/v1/branches/${branchId}/dishes/${dishId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }
  
  async deleteDish(branchId: string, dishId: string): Promise<MenuAPIResponse<void>> {
    return this.request<void>(`/v1/branches/${branchId}/dishes/${dishId}`, {
      method: 'DELETE',
    })
  }
  
  // Bulk operations
  async bulkUpdateDishes(
    branchId: string, 
    action: BulkAction
  ): Promise<MenuAPIResponse<BulkResult>> {
    return this.request<BulkResult>(`/v1/branches/${branchId}/dishes/bulk`, {
      method: 'POST',
      body: JSON.stringify(action),
    })
  }
  
  async copyDishesToBranch(
    sourceBranchId: string,
    targetBranchId: string,
    dishIds: string[]
  ): Promise<MenuAPIResponse<Dish[]>> {
    return this.request<Dish[]>(`/v1/branches/${sourceBranchId}/dishes/copy`, {
      method: 'POST',
      body: JSON.stringify({
        targetBranchId,
        dishIds,
      }),
    })
  }
  
  // Dish numbering operations
  async renumberDishes(
    branchId: string,
    startNumber: number = 1,
    categoryId?: string
  ): Promise<MenuAPIResponse<Dish[]>> {
    const params = new URLSearchParams({
      startNumber: startNumber.toString(),
      ...(categoryId && { categoryId }),
    })
    
    return this.request<Dish[]>(`/v1/branches/${branchId}/dishes/renumber?${params}`, {
      method: 'POST',
    })
  }
  
  // Stock management
  async updateDishStock(
    branchId: string,
    dishId: string,
    stockStatus: 'available' | 'unavailable'
  ): Promise<MenuAPIResponse<Dish>> {
    return this.request<Dish>(`/v1/branches/${branchId}/dishes/${dishId}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stockStatus }),
    })
  }
  
  async bulkUpdateStock(
    branchId: string,
    updates: Array<{ dishId: string; stockStatus: 'available' | 'unavailable' }>
  ): Promise<MenuAPIResponse<BulkResult>> {
    return this.request<BulkResult>(`/v1/branches/${branchId}/dishes/stock/bulk`, {
      method: 'PATCH',
      body: JSON.stringify({ updates }),
    })
  }
  
  // Price management with VAT calculations
  async updateDishPrice(
    branchId: string,
    dishId: string,
    basePrice: number,
    vatCode: '0%' | '12%' | '25%'
  ): Promise<MenuAPIResponse<Dish>> {
    const vatRates = { '0%': 0.0, '12%': 0.12, '25%': 0.25 }
    
    return this.request<Dish>(`/v1/branches/${branchId}/dishes/${dishId}/price`, {
      method: 'PATCH',
      body: JSON.stringify({
        basePrice,
        vatCode,
        vatRate: vatRates[vatCode],
      }),
    })
  }
  
  async bulkUpdatePrices(
    branchId: string,
    updates: Array<{
      dishId: string
      basePrice: number
      vatCode: '0%' | '12%' | '25%'
    }>
  ): Promise<MenuAPIResponse<BulkResult>> {
    return this.request<BulkResult>(`/v1/branches/${branchId}/dishes/prices/bulk`, {
      method: 'PATCH',
      body: JSON.stringify({ updates }),
    })
  }
  
  // Search and filtering
  async searchDishes(
    branchId: string,
    query: string,
    filters?: {
      categoryId?: string
      stockStatus?: 'available' | 'unavailable'
      vatCode?: '0%' | '12%' | '25%'
      isActive?: boolean
    }
  ): Promise<MenuAPIResponse<Dish[]>> {
    const params = new URLSearchParams({ q: query })
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, String(value))
        }
      })
    }
    
    return this.request<Dish[]>(`/v1/branches/${branchId}/dishes/search?${params}`)
  }
  
  // Import/Export operations
  async exportDishes(
    branchId: string,
    format: 'json' | 'csv' | 'xlsx' = 'json',
    dishIds?: string[]
  ): Promise<MenuAPIResponse<{ downloadUrl: string }>> {
    return this.request<{ downloadUrl: string }>(`/v1/branches/${branchId}/dishes/export`, {
      method: 'POST',
      body: JSON.stringify({
        format,
        dishIds,
      }),
    })
  }
  
  async importDishes(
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
      `/v1/branches/${branchId}/dishes/import`,
      {
        method: 'POST',
        body: formData,
        headers: {}, // Let browser set Content-Type for FormData
      }
    )
  }
  
  // Analytics and reporting
  async getDishAnalytics(
    branchId: string,
    period: 'day' | 'week' | 'month' | 'year' = 'month'
  ): Promise<MenuAPIResponse<{
    topSellingDishes: Array<{ dishId: string; name: string; orderCount: number }>
    categoryPerformance: Array<{ categoryId: string; name: string; revenue: number }>
    stockOutages: Array<{ dishId: string; name: string; outageHours: number }>
  }>> {
    return this.request(`/v1/branches/${branchId}/dishes/analytics?period=${period}`)
  }
}

// Export singleton instance
export const menuAPI = new MenuAPIClient()

// Export types for use in components
export type { MenuAPIResponse, BulkAction, BulkResult }