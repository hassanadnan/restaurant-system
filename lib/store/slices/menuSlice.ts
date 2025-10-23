/**
 * Menu Slice - Redux state management for dishes
 * Implements normalized state structure with Swedish compliance
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { Dish, MenuFilters, BulkAction, BulkResult, VATCode, VATRate } from '../../types/menu'
import { DishService } from '@/lib/services/dishService'
import type { DishUpdateInput } from '@/lib/validation/dishValidation'

const VAT_RATE_MAP: Record<VATCode, VATRate> = {
  '0%': 0.0,
  '12%': 0.12,
  '25%': 0.25,
}

// Normalized state structure
interface MenuState {
  dishes: {
    byId: Record<string, Dish>
    allIds: string[]
    loading: boolean
    error: string | null
  }
  filters: MenuFilters
  selectedItems: string[]
  bulkOperation: {
    type: BulkAction['type'] | null
    progress: number
    isActive: boolean
  }
  syncStatus: 'synced' | 'syncing' | 'error'
  lastSyncTime: Date | null
}

const initialState: MenuState = {
  dishes: {
    byId: {},
    allIds: [],
    loading: false,
    error: null,
  },
  filters: {},
  selectedItems: [],
  bulkOperation: {
    type: null,
    progress: 0,
    isActive: false,
  },
  syncStatus: 'synced',
  lastSyncTime: null,
}

// Async thunks for API operations
export const fetchDishes = createAsyncThunk<Dish[], string>(
  'menu/fetchDishes',
  async (restaurantId: string) => {
    return DishService.getDishes(restaurantId)
  }
)

export const createDish = createAsyncThunk<Dish, { restaurantId: string; dish: Partial<Dish> }>(
  'menu/createDish',
  async ({ restaurantId, dish }) => {
    return DishService.createDish(dish, restaurantId)
  }
)

export const updateDish = createAsyncThunk<Dish, { restaurantId: string; dishId: string; updates: Partial<Dish> }>(
  'menu/updateDish',
  async ({ restaurantId, dishId, updates }) => {
    return DishService.updateDish(dishId, updates, restaurantId)
  }
)

export const deleteDish = createAsyncThunk<string, { restaurantId: string; dishId: string }>(
  'menu/deleteDish',
  async ({ restaurantId, dishId }) => {
    await DishService.deleteDish(dishId, restaurantId)
    return dishId
  }
)

export const bulkUpdateDishes = createAsyncThunk<BulkResult, { restaurantId: string; action: BulkAction }>(
  'menu/bulkUpdateDishes',
  async ({ restaurantId, action }) => {
    if (action.previewMode) {
      return {
        success: false,
        processedCount: 0,
        errors: ['Preview mode is not supported yet'],
        warnings: [],
      }
    }

    if (!Array.isArray(action.targetIds) || action.targetIds.length === 0) {
      return {
        success: false,
        processedCount: 0,
        errors: ['No dishes selected for bulk update'],
        warnings: [],
      }
    }

    switch (action.type) {
      case 'stock_update': {
        const stockStatus = action.config?.stockStatus as 'available' | 'unavailable'

        if (!stockStatus) {
          return {
            success: false,
            processedCount: 0,
            errors: ['Missing stock status for bulk update'],
            warnings: [],
          }
        }

        await DishService.bulkUpdateDishes(
          action.targetIds,
          { stock_status: stockStatus },
          restaurantId
        )

        return {
          success: true,
          processedCount: action.targetIds.length,
          errors: [],
          warnings: [],
        }
      }

      case 'price_update': {
        const updates: Partial<DishUpdateInput> = {}

        if (action.config?.basePrice !== undefined) {
          updates.base_price = action.config.basePrice
        }

        if (action.config?.vatCode) {
          const vatCode = action.config.vatCode as VATCode
          updates.vat_code = vatCode
          updates.vat_rate = VAT_RATE_MAP[vatCode]
        }

        if (Object.keys(updates).length === 0) {
          return {
            success: false,
            processedCount: 0,
            errors: ['No price updates provided'],
            warnings: [],
          }
        }

        await DishService.bulkUpdateDishes(action.targetIds, updates, restaurantId)

        return {
          success: true,
          processedCount: action.targetIds.length,
          errors: [],
          warnings: [],
        }
      }

      default:
        return {
          success: false,
          processedCount: 0,
          errors: [`Bulk action "${action.type}" is not supported yet`],
          warnings: [],
        }
    }
  }
)

// Menu slice
export const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    // Filter management
    setFilters: (state, action: PayloadAction<MenuFilters>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearFilters: (state) => {
      state.filters = {}
    },
    
    // Selection management
    selectDish: (state, action: PayloadAction<string>) => {
      if (!state.selectedItems.includes(action.payload)) {
        state.selectedItems.push(action.payload)
      }
    },
    deselectDish: (state, action: PayloadAction<string>) => {
      state.selectedItems = state.selectedItems.filter(id => id !== action.payload)
    },
    selectAllDishes: (state) => {
      state.selectedItems = state.dishes.allIds
    },
    clearSelection: (state) => {
      state.selectedItems = []
    },
    
    // Bulk operations
    startBulkOperation: (state, action: PayloadAction<BulkAction['type']>) => {
      state.bulkOperation = {
        type: action.payload,
        progress: 0,
        isActive: true,
      }
    },
    updateBulkProgress: (state, action: PayloadAction<number>) => {
      state.bulkOperation.progress = action.payload
    },
    completeBulkOperation: (state) => {
      state.bulkOperation = {
        type: null,
        progress: 0,
        isActive: false,
      }
    },
    
    // Sync status
    setSyncStatus: (state, action: PayloadAction<'synced' | 'syncing' | 'error'>) => {
      state.syncStatus = action.payload
      if (action.payload === 'synced') {
        state.lastSyncTime = new Date()
      }
    },
    
    // Local dish updates (optimistic updates)
    updateDishLocally: (state, action: PayloadAction<{ id: string; updates: Partial<Dish> }>) => {
      const { id, updates } = action.payload
      if (state.dishes.byId[id]) {
        state.dishes.byId[id] = { ...state.dishes.byId[id], ...updates }
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch dishes
    builder
      .addCase(fetchDishes.pending, (state) => {
        state.dishes.loading = true
        state.dishes.error = null
      })
      .addCase(fetchDishes.fulfilled, (state, action) => {
        state.dishes.loading = false
        state.dishes.byId = {}
        state.dishes.allIds = []
        
        action.payload.forEach((dish: Dish) => {
          state.dishes.byId[dish.id] = dish
          state.dishes.allIds.push(dish.id)
        })
        
        state.syncStatus = 'synced'
        state.lastSyncTime = new Date()
      })
      .addCase(fetchDishes.rejected, (state, action) => {
        state.dishes.loading = false
        state.dishes.error = action.error.message || 'Failed to fetch dishes'
        state.syncStatus = 'error'
      })
    
    // Create dish
    builder
      .addCase(createDish.fulfilled, (state, action) => {
        const dish = action.payload
        state.dishes.byId[dish.id] = dish
        state.dishes.allIds.push(dish.id)
      })
    
    // Update dish
    builder
      .addCase(updateDish.fulfilled, (state, action) => {
        const dish = action.payload
        state.dishes.byId[dish.id] = dish
      })
    
    // Delete dish
    builder
      .addCase(deleteDish.fulfilled, (state, action) => {
        const dishId = action.payload
        delete state.dishes.byId[dishId]
        state.dishes.allIds = state.dishes.allIds.filter(id => id !== dishId)
        state.selectedItems = state.selectedItems.filter(id => id !== dishId)
      })
    
    // Bulk operations
    builder
      .addCase(bulkUpdateDishes.pending, (state) => {
        state.bulkOperation.isActive = true
      })
      .addCase(bulkUpdateDishes.fulfilled, (state, action) => {
        state.bulkOperation.isActive = false
        state.bulkOperation.progress = 100
        
        // Update affected dishes
        const result = action.payload
        if (result.success) {
          // Refresh dishes after bulk operation
          state.syncStatus = 'syncing'
        }
      })
      .addCase(bulkUpdateDishes.rejected, (state) => {
        state.bulkOperation.isActive = false
        state.bulkOperation.progress = 0
      })
  },
})

export const {
  setFilters,
  clearFilters,
  selectDish,
  deselectDish,
  selectAllDishes,
  clearSelection,
  startBulkOperation,
  updateBulkProgress,
  completeBulkOperation,
  setSyncStatus,
  updateDishLocally,
} = menuSlice.actions

// Selectors
export const selectAllDishesFromMenu = (state: { menu: MenuState }) => 
  state.menu.dishes.allIds.map(id => state.menu.dishes.byId[id])

export const selectDishById = (state: { menu: MenuState }, dishId: string) => 
  state.menu.dishes.byId[dishId]

export const selectFilteredDishes = (state: { menu: MenuState }) => {
  const dishes = selectAllDishesFromMenu(state)
  const filters = state.menu.filters
  
  return dishes.filter(dish => {
    if (filters.categoryId && dish.categoryId !== filters.categoryId) return false
    if (filters.stockStatus && dish.stockStatus !== filters.stockStatus) return false
    if (filters.vatCode && dish.vatCode !== filters.vatCode) return false
    if (filters.isActive !== undefined && dish.isActive !== filters.isActive) return false
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase()
      return dish.name.toLowerCase().includes(query) || 
             dish.description?.toLowerCase().includes(query) ||
             dish.number.toLowerCase().includes(query)
    }
    return true
  })
}

export const selectSelectedDishes = (state: { menu: MenuState }) => 
  state.menu.selectedItems.map(id => state.menu.dishes.byId[id]).filter(Boolean)

export const selectMenuStats = (state: { menu: MenuState }) => {
  const dishes = selectAllDishesFromMenu(state)
  return {
    total: dishes.length,
    active: dishes.filter(d => d.isActive).length,
    inactive: dishes.filter(d => !d.isActive).length,
    available: dishes.filter(d => d.stockStatus === 'available').length,
    unavailable: dishes.filter(d => d.stockStatus === 'unavailable').length,
  }
}