/**
 * Category Slice - Redux state management for menu categories
 * Implements normalized state structure with Swedish compliance
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { Category } from '../../types/menu'
import { CategoryService } from '@/lib/services/categoryService'
import type { Database } from '@/lib/supabase/database.types'
import type { UpdateCategoryData } from '@/lib/validation/categoryValidation'

type CategoryRow = Database['public']['Tables']['categories']['Row']

const mapCategoryRowToCategory = (row: CategoryRow): Category => {
  const createdAt = row.created_at ? new Date(row.created_at) : new Date()
  const updatedAt = row.updated_at ? new Date(row.updated_at) : createdAt

  return {
    id: row.id,
    branchId: row.restaurant_id ?? '',
    name: row.name,
    description: row.description ?? '',
    sortIndex: row.sort_order ?? 0,
    channelVisibility: ['web', 'mobile', 'qr'],
    imageId: undefined,
    isActive: row.is_active ?? true,
    createdAt,
    updatedAt,
  }
}

interface CategoryState {
  categories: {
    byId: Record<string, Category>
    allIds: string[]
    loading: boolean
    error: string | null
  }
  selectedCategories: string[]
  reorderMode: boolean
}

const initialState: CategoryState = {
  categories: {
    byId: {},
    allIds: [],
    loading: false,
    error: null,
  },
  selectedCategories: [],
  reorderMode: false,
}

// Async thunks
export const fetchCategories = createAsyncThunk<Category[], string>(
  'categories/fetchCategories',
  async (restaurantId: string) => {
    const result = await CategoryService.getCategories(restaurantId)

    if (!result.success || !result.data) {
      throw new Error(result.error ?? 'Failed to fetch categories')
    }

    return result.data.map(mapCategoryRowToCategory)
  }
)

export const createCategory = createAsyncThunk<Category, { restaurantId: string; category: Partial<Category> }>(
  'categories/createCategory',
  async ({ restaurantId, category }) => {
    if (!category.name) {
      throw new Error('Category name is required')
    }

    const result = await CategoryService.createCategory({
      restaurant_id: restaurantId,
      name: category.name,
      description: category.description ?? null,
      sort_order: category.sortIndex ?? 0,
      is_active: category.isActive ?? true,
    })

    if (!result.success || !result.data) {
      throw new Error(result.error ?? 'Failed to create category')
    }

    return mapCategoryRowToCategory(result.data)
  }
)

export const updateCategory = createAsyncThunk<Category, { restaurantId: string; categoryId: string; updates: Partial<Category> }>(
  'categories/updateCategory',
  async ({ restaurantId, categoryId, updates }) => {
    const updatePayload: UpdateCategoryData = {}

    if (updates.name !== undefined) {
      updatePayload.name = updates.name
    }

    if (updates.description !== undefined) {
      updatePayload.description = updates.description
    }

    if (updates.sortIndex !== undefined) {
      updatePayload.sort_order = updates.sortIndex
    }

    if (updates.isActive !== undefined) {
      updatePayload.is_active = updates.isActive
    }

    const result = await CategoryService.updateCategory(restaurantId, categoryId, updatePayload)

    if (!result.success || !result.data) {
      throw new Error(result.error ?? 'Failed to update category')
    }

    return mapCategoryRowToCategory(result.data)
  }
)

export const deleteCategory = createAsyncThunk<string, { restaurantId: string; categoryId: string }>(
  'categories/deleteCategory',
  async ({ restaurantId, categoryId }) => {
    const result = await CategoryService.deleteCategory(restaurantId, categoryId)

    if (!result.success) {
      throw new Error(result.error ?? 'Failed to delete category')
    }

    return categoryId
  }
)

export const reorderCategories = createAsyncThunk<Category[], { restaurantId: string; categoryIds: string[] }>(
  'categories/reorderCategories',
  async ({ restaurantId, categoryIds }) => {
    const result = await CategoryService.reorderCategories({
      restaurant_id: restaurantId,
      categoryIds,
    })

    if (!result.success || !result.data) {
      throw new Error(result.error ?? 'Failed to reorder categories')
    }

    return result.data.map(mapCategoryRowToCategory)
  }
)

// Category slice
export const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    // Selection management
    selectCategory: (state, action: PayloadAction<string>) => {
      if (!state.selectedCategories.includes(action.payload)) {
        state.selectedCategories.push(action.payload)
      }
    },
    deselectCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategories = state.selectedCategories.filter(id => id !== action.payload)
    },
    clearCategorySelection: (state) => {
      state.selectedCategories = []
    },
    
    // Reorder mode
    enableReorderMode: (state) => {
      state.reorderMode = true
    },
    disableReorderMode: (state) => {
      state.reorderMode = false
    },
    
    // Local reordering (optimistic update)
    reorderCategoriesLocally: (state, action: PayloadAction<string[]>) => {
      state.categories.allIds = action.payload
      // Update sortIndex for each category
      action.payload.forEach((categoryId, index) => {
        if (state.categories.byId[categoryId]) {
          state.categories.byId[categoryId].sortIndex = index
        }
      })
    },
    
    // Local updates
    updateCategoryLocally: (state, action: PayloadAction<{ id: string; updates: Partial<Category> }>) => {
      const { id, updates } = action.payload
      if (state.categories.byId[id]) {
        state.categories.byId[id] = { ...state.categories.byId[id], ...updates }
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch categories
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.categories.loading = true
        state.categories.error = null
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories.loading = false
        state.categories.byId = {}
        state.categories.allIds = []
        
        // Sort categories by sortIndex
        const sortedCategories = action.payload.sort((a: Category, b: Category) => a.sortIndex - b.sortIndex)
        
        sortedCategories.forEach((category: Category) => {
          state.categories.byId[category.id] = category
          state.categories.allIds.push(category.id)
        })
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.categories.loading = false
        state.categories.error = action.error.message || 'Failed to fetch categories'
      })
    
    // Create category
    builder
      .addCase(createCategory.fulfilled, (state, action) => {
        const category = action.payload
        state.categories.byId[category.id] = category
        
        // Insert in correct position based on sortIndex
        const insertIndex = state.categories.allIds.findIndex(id => 
          state.categories.byId[id].sortIndex > category.sortIndex
        )
        
        if (insertIndex === -1) {
          state.categories.allIds.push(category.id)
        } else {
          state.categories.allIds.splice(insertIndex, 0, category.id)
        }
      })
    
    // Update category
    builder
      .addCase(updateCategory.fulfilled, (state, action) => {
        const category = action.payload
        state.categories.byId[category.id] = category
      })
    
    // Delete category
    builder
      .addCase(deleteCategory.fulfilled, (state, action) => {
        const categoryId = action.payload
        delete state.categories.byId[categoryId]
        state.categories.allIds = state.categories.allIds.filter(id => id !== categoryId)
        state.selectedCategories = state.selectedCategories.filter(id => id !== categoryId)
      })
    
    // Reorder categories
    builder
      .addCase(reorderCategories.fulfilled, (state, action) => {
        // Update with server response
        action.payload.forEach((category: Category) => {
          state.categories.byId[category.id] = category
        })
        
        // Update order
        state.categories.allIds = action.payload
          .sort((a: Category, b: Category) => a.sortIndex - b.sortIndex)
          .map((category: Category) => category.id)
        
        state.reorderMode = false
      })
  },
})

export const {
  selectCategory,
  deselectCategory,
  clearCategorySelection,
  enableReorderMode,
  disableReorderMode,
  reorderCategoriesLocally,
  updateCategoryLocally,
} = categorySlice.actions

// Selectors
export const selectAllCategories = (state: { categories: CategoryState }) => 
  state.categories.categories.allIds.map(id => state.categories.categories.byId[id])

export const selectCategoryById = (state: { categories: CategoryState }, categoryId: string) => 
  state.categories.categories.byId[categoryId]

export const selectActiveCategories = (state: { categories: CategoryState }) => 
  selectAllCategories(state).filter(category => category.isActive)

export const selectCategoriesForChannel = (state: { categories: CategoryState }, channel: 'web' | 'mobile' | 'qr') => 
  selectActiveCategories(state).filter(category => category.channelVisibility.includes(channel))

export const selectSelectedCategories = (state: { categories: CategoryState }) => 
  state.categories.selectedCategories.map(id => state.categories.categories.byId[id]).filter(Boolean)

export const selectCategoryStats = (state: { categories: CategoryState }) => {
  const categories = selectAllCategories(state)
  return {
    total: categories.length,
    active: categories.filter(c => c.isActive).length,
    inactive: categories.filter(c => !c.isActive).length,
    webVisible: categories.filter(c => c.channelVisibility.includes('web')).length,
    mobileVisible: categories.filter(c => c.channelVisibility.includes('mobile')).length,
    qrVisible: categories.filter(c => c.channelVisibility.includes('qr')).length,
  }
}