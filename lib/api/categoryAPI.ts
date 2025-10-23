/**
 * Category API Client
 * Implements CRUD operations for menu categories with Swedish compliance
 */

import { Category, MenuAPIResponse } from '../types/menu'

// Base API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api'

class CategoryAPIClient {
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
  
  // Category CRUD operations
  async getCategories(branchId: string): Promise<MenuAPIResponse<Category[]>> {
    return this.request<Category[]>(`/v1/branches/${branchId}/categories`)
  }
  
  async getCategory(branchId: string, categoryId: string): Promise<MenuAPIResponse<Category>> {
    return this.request<Category>(`/v1/branches/${branchId}/categories/${categoryId}`)
  }
  
  async createCategory(
    branchId: string, 
    category: Partial<Category>
  ): Promise<MenuAPIResponse<Category>> {
    return this.request<Category>(`/v1/branches/${branchId}/categories`, {
      method: 'POST',
      body: JSON.stringify(category),
    })
  }
  
  async updateCategory(
    branchId: string,
    categoryId: string,
    updates: Partial<Category>
  ): Promise<MenuAPIResponse<Category>> {
    return this.request<Category>(`/v1/branches/${branchId}/categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
  }
  
  async deleteCategory(branchId: string, categoryId: string): Promise<MenuAPIResponse<void>> {
    return this.request<void>(`/v1/branches/${branchId}/categories/${categoryId}`, {
      method: 'DELETE',
    })
  }
  
  // Category ordering operations
  async reorderCategories(
    branchId: string,
    categoryIds: string[]
  ): Promise<MenuAPIResponse<Category[]>> {
    return this.request<Category[]>(`/v1/branches/${branchId}/categories/reorder`, {
      method: 'POST',
      body: JSON.stringify({ categoryIds }),
    })
  }
  
  async moveCategoryUp(
    branchId: string,
    categoryId: string
  ): Promise<MenuAPIResponse<Category[]>> {
    return this.request<Category[]>(`/v1/branches/${branchId}/categories/${categoryId}/move-up`, {
      method: 'POST',
    })
  }
  
  async moveCategoryDown(
    branchId: string,
    categoryId: string
  ): Promise<MenuAPIResponse<Category[]>> {
    return this.request<Category[]>(`/v1/branches/${branchId}/categories/${categoryId}/move-down`, {
      method: 'POST',
    })
  }
  
  // Channel visibility management
  async updateChannelVisibility(
    branchId: string,
    categoryId: string,
    channelVisibility: ('web' | 'mobile' | 'qr')[]
  ): Promise<MenuAPIResponse<Category>> {
    return this.request<Category>(`/v1/branches/${branchId}/categories/${categoryId}/visibility`, {
      method: 'PATCH',
      body: JSON.stringify({ channelVisibility }),
    })
  }
  
  async getCategoriesForChannel(
    branchId: string,
    channel: 'web' | 'mobile' | 'qr'
  ): Promise<MenuAPIResponse<Category[]>> {
    return this.request<Category[]>(`/v1/branches/${branchId}/categories?channel=${channel}`)
  }
  
  // Bulk operations
  async bulkUpdateCategories(
    branchId: string,
    updates: Array<{
      categoryId: string
      updates: Partial<Category>
    }>
  ): Promise<MenuAPIResponse<{ success: boolean; processedCount: number; errors: string[] }>> {
    return this.request(`/v1/branches/${branchId}/categories/bulk`, {
      method: 'PATCH',
      body: JSON.stringify({ updates }),
    })
  }
  
  async bulkToggleActive(
    branchId: string,
    categoryIds: string[],
    isActive: boolean
  ): Promise<MenuAPIResponse<{ success: boolean; processedCount: number; errors: string[] }>> {
    return this.request(`/v1/branches/${branchId}/categories/bulk/toggle-active`, {
      method: 'PATCH',
      body: JSON.stringify({ categoryIds, isActive }),
    })
  }
  
  // Category analytics
  async getCategoryAnalytics(
    branchId: string,
    period: 'day' | 'week' | 'month' | 'year' = 'month'
  ): Promise<MenuAPIResponse<{
    categoryPerformance: Array<{
      categoryId: string
      name: string
      dishCount: number
      orderCount: number
      revenue: number
      averageOrderValue: number
    }>
    channelPerformance: Array<{
      channel: 'web' | 'mobile' | 'qr'
      categoryCount: number
      orderCount: number
      revenue: number
    }>
  }>> {
    return this.request(`/v1/branches/${branchId}/categories/analytics?period=${period}`)
  }
  
  // Category with dish counts
  async getCategoriesWithDishCounts(branchId: string): Promise<MenuAPIResponse<Array<Category & { dishCount: number }>>> {
    return this.request<Array<Category & { dishCount: number }>>(`/v1/branches/${branchId}/categories/with-counts`)
  }
  
  // Import/Export operations
  async exportCategories(
    branchId: string,
    format: 'json' | 'csv' | 'xlsx' = 'json',
    categoryIds?: string[]
  ): Promise<MenuAPIResponse<{ downloadUrl: string }>> {
    return this.request<{ downloadUrl: string }>(`/v1/branches/${branchId}/categories/export`, {
      method: 'POST',
      body: JSON.stringify({
        format,
        categoryIds,
      }),
    })
  }
  
  async importCategories(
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
      `/v1/branches/${branchId}/categories/import`,
      {
        method: 'POST',
        body: formData,
        headers: {}, // Let browser set Content-Type for FormData
      }
    )
  }
  
  // Category templates (for copying between branches)
  async getCategoryTemplates(): Promise<MenuAPIResponse<Array<{
    id: string
    name: string
    description: string
    categories: Category[]
  }>>> {
    return this.request<Array<{
      id: string
      name: string
      description: string
      categories: Category[]
    }>>('/v1/category-templates')
  }
  
  async applyCategoryTemplate(
    branchId: string,
    templateId: string,
    options: {
      overwriteExisting: boolean
      preserveOrder: boolean
    }
  ): Promise<MenuAPIResponse<Category[]>> {
    return this.request<Category[]>(`/v1/branches/${branchId}/categories/apply-template`, {
      method: 'POST',
      body: JSON.stringify({
        templateId,
        options,
      }),
    })
  }
  
  // Copy categories between branches
  async copyCategoriesToBranch(
    sourceBranchId: string,
    targetBranchId: string,
    categoryIds: string[],
    options: {
      preserveOrder: boolean
      overwriteExisting: boolean
    }
  ): Promise<MenuAPIResponse<Category[]>> {
    return this.request<Category[]>(`/v1/branches/${sourceBranchId}/categories/copy`, {
      method: 'POST',
      body: JSON.stringify({
        targetBranchId,
        categoryIds,
        options,
      }),
    })
  }
}

// Export singleton instance
export const categoryAPI = new CategoryAPIClient()

// Export types for use in components
export type { MenuAPIResponse }