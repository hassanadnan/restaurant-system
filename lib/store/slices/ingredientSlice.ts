/**
 * Ingredient Slice - Redux state management for ingredients
 * Implements normalized state structure with Swedish compliance
 */

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { Ingredient, IngredientCategory, VATCode, VATRate } from '../../types/menu'
import { IngredientService } from '@/lib/services/ingredientService'
import type {
  Ingredient as ServiceIngredient,
  IngredientCategory as ServiceIngredientCategory,
  CreateIngredientInput,
  UpdateIngredientInput,
  CreateIngredientCategoryInput,
} from '@/lib/validation/ingredientValidation'

const DEFAULT_PRICE_ADJUSTMENTS = { dineIn: 0, takeAway: 0 }
const DEFAULT_FLAGS = {
  deliveryAvailable: true,
  pickupAvailable: true,
  upsellItem: false,
  isStandardIngredient: false,
}

const VAT_RATE_MAP: Record<VATCode, VATRate> = {
  '0%': 0.0,
  '12%': 0.12,
  '25%': 0.25,
}

const toDate = (value?: string | Date | null): Date => {
  if (!value) {
    return new Date()
  }

  return value instanceof Date ? value : new Date(value)
}

const mapServiceIngredientToMenu = (ingredient: ServiceIngredient): Ingredient => {
  const vatCode = (ingredient.vat_code ?? '25%') as VATCode
  const vatRate = (ingredient.vat_rate ?? VAT_RATE_MAP[vatCode]) as VATRate

  return {
    id: ingredient.id ?? '',
    branchId: ingredient.restaurant_id,
    categoryId: ingredient.category_id ?? '',
    name: ingredient.name,
    description: ingredient.description ?? '',
    basePrice: ingredient.base_price,
    vatCode,
    vatRate,
    priceAdjustments: {
      dineIn: ingredient.price_adjustments?.dineIn ?? DEFAULT_PRICE_ADJUSTMENTS.dineIn,
      takeAway: ingredient.price_adjustments?.takeAway ?? DEFAULT_PRICE_ADJUSTMENTS.takeAway,
    },
    discountRules: undefined,
    flags: {
      deliveryAvailable: ingredient.flags?.deliveryAvailable ?? DEFAULT_FLAGS.deliveryAvailable,
      pickupAvailable: ingredient.flags?.pickupAvailable ?? DEFAULT_FLAGS.pickupAvailable,
      upsellItem: ingredient.flags?.upsellItem ?? DEFAULT_FLAGS.upsellItem,
      isStandardIngredient: ingredient.flags?.isStandardIngredient ?? DEFAULT_FLAGS.isStandardIngredient,
    },
    stockStatus: ingredient.stock_status,
    imageId: ingredient.image_id ?? undefined,
    usageCount: ingredient.usage_count ?? 0,
    sortIndex: ingredient.sort_index ?? 0,
    isActive: ingredient.is_active ?? true,
    createdAt: toDate(ingredient.created_at),
    updatedAt: toDate(ingredient.updated_at),
  }
}

const mapServiceCategoryToMenu = (category: ServiceIngredientCategory): IngredientCategory => ({
  id: category.id ?? '',
  name: category.name,
  sortIndex: category.sort_order ?? 0,
  isActive: category.is_active ?? true,
  createdAt: toDate(category.created_at),
  updatedAt: toDate(category.updated_at),
})

const buildCreateIngredientInput = (restaurantId: string, ingredient: Partial<Ingredient>): CreateIngredientInput => {
  if (!ingredient.name) {
    throw new Error('Ingredient name is required')
  }

  const vatCode = (ingredient.vatCode ?? '25%') as VATCode

  return {
    restaurant_id: restaurantId,
    category_id: ingredient.categoryId,
    name: ingredient.name,
    description: ingredient.description,
    base_price: ingredient.basePrice ?? 0,
    vat_code: vatCode,
    vat_rate: VAT_RATE_MAP[vatCode],
    price_adjustments: {
      dineIn: ingredient.priceAdjustments?.dineIn ?? DEFAULT_PRICE_ADJUSTMENTS.dineIn,
      takeAway: ingredient.priceAdjustments?.takeAway ?? DEFAULT_PRICE_ADJUSTMENTS.takeAway,
    },
    flags: {
      deliveryAvailable: ingredient.flags?.deliveryAvailable ?? DEFAULT_FLAGS.deliveryAvailable,
      pickupAvailable: ingredient.flags?.pickupAvailable ?? DEFAULT_FLAGS.pickupAvailable,
      upsellItem: ingredient.flags?.upsellItem ?? DEFAULT_FLAGS.upsellItem,
      isStandardIngredient: ingredient.flags?.isStandardIngredient ?? DEFAULT_FLAGS.isStandardIngredient,
    },
    stock_status: ingredient.stockStatus ?? 'available',
    image_id: ingredient.imageId,
    sort_index: ingredient.sortIndex ?? 0,
    is_active: ingredient.isActive ?? true,
  }
}

const buildUpdateIngredientInput = (updates: Partial<Ingredient>): UpdateIngredientInput => {
  const payload: UpdateIngredientInput = {}

  if (updates.categoryId !== undefined) {
    payload.category_id = updates.categoryId
  }

  if (updates.name !== undefined) {
    payload.name = updates.name
  }

  if (updates.description !== undefined) {
    payload.description = updates.description
  }

  if (updates.basePrice !== undefined) {
    payload.base_price = updates.basePrice
  }

  if (updates.vatCode !== undefined) {
    payload.vat_code = updates.vatCode
    payload.vat_rate = VAT_RATE_MAP[updates.vatCode]
  }

  if (updates.priceAdjustments !== undefined) {
    payload.price_adjustments = {
      dineIn: updates.priceAdjustments.dineIn ?? DEFAULT_PRICE_ADJUSTMENTS.dineIn,
      takeAway: updates.priceAdjustments.takeAway ?? DEFAULT_PRICE_ADJUSTMENTS.takeAway,
    }
  }

  if (updates.flags !== undefined) {
    payload.flags = {
      deliveryAvailable: updates.flags.deliveryAvailable ?? DEFAULT_FLAGS.deliveryAvailable,
      pickupAvailable: updates.flags.pickupAvailable ?? DEFAULT_FLAGS.pickupAvailable,
      upsellItem: updates.flags.upsellItem ?? DEFAULT_FLAGS.upsellItem,
      isStandardIngredient: updates.flags.isStandardIngredient ?? DEFAULT_FLAGS.isStandardIngredient,
    }
  }

  if (updates.stockStatus !== undefined) {
    payload.stock_status = updates.stockStatus
  }

  if (updates.imageId !== undefined) {
    payload.image_id = updates.imageId
  }

  if (updates.sortIndex !== undefined) {
    payload.sort_index = updates.sortIndex
  }

  if (updates.isActive !== undefined) {
    payload.is_active = updates.isActive
  }

  return payload
}

const buildCreateIngredientCategoryInput = (
  restaurantId: string,
  category: Partial<IngredientCategory>
): CreateIngredientCategoryInput => {
  if (!category.name) {
    throw new Error('Ingredient category name is required')
  }

  return {
    restaurant_id: restaurantId,
    name: category.name,
    sort_order: category.sortIndex ?? 0,
    is_active: category.isActive ?? true,
  }
}

interface IngredientState {
  ingredients: {
    byId: Record<string, Ingredient>
    allIds: string[]
    loading: boolean
    error: string | null
  }
  categories: {
    byId: Record<string, IngredientCategory>
    allIds: string[]
    loading: boolean
    error: string | null
  }
  selectedIngredients: string[]
  filters: {
    categoryId?: string
    searchQuery?: string
    stockStatus?: 'available' | 'unavailable'
    isStandardIngredient?: boolean
  }
}

const initialState: IngredientState = {
  ingredients: {
    byId: {},
    allIds: [],
    loading: false,
    error: null,
  },
  categories: {
    byId: {},
    allIds: [],
    loading: false,
    error: null,
  },
  selectedIngredients: [],
  filters: {},
}

// Async thunks for ingredients
export const fetchIngredients = createAsyncThunk<Ingredient[], string>(
  'ingredients/fetchIngredients',
  async (restaurantId: string) => {
    const ingredients = await IngredientService.getIngredients(restaurantId)
    return ingredients.map(mapServiceIngredientToMenu)
  }
)

export const createIngredient = createAsyncThunk<Ingredient, { restaurantId: string; ingredient: Partial<Ingredient> }>(
  'ingredients/createIngredient',
  async ({ restaurantId, ingredient }) => {
    const payload: CreateIngredientInput = buildCreateIngredientInput(restaurantId, ingredient)
    const created = await IngredientService.createIngredient(payload)
    return mapServiceIngredientToMenu(created)
  }
)

export const updateIngredient = createAsyncThunk<Ingredient, { ingredientId: string; updates: Partial<Ingredient> }>(
  'ingredients/updateIngredient',
  async ({ ingredientId, updates }) => {
    const payload: UpdateIngredientInput = buildUpdateIngredientInput(updates)
    const updated = await IngredientService.updateIngredient(ingredientId, payload)
    return mapServiceIngredientToMenu(updated)
  }
)

export const deleteIngredient = createAsyncThunk<string, { ingredientId: string }>(
  'ingredients/deleteIngredient',
  async ({ ingredientId }) => {
    await IngredientService.deleteIngredient(ingredientId)
    return ingredientId
  }
)

// Async thunks for ingredient categories
export const fetchIngredientCategories = createAsyncThunk<IngredientCategory[], string>(
  'ingredients/fetchCategories',
  async (restaurantId: string) => {
    const categories = await IngredientService.getIngredientCategories(restaurantId)
    return categories.map(mapServiceCategoryToMenu)
  }
)

export const createIngredientCategory = createAsyncThunk<IngredientCategory, { restaurantId: string; category: Partial<IngredientCategory> }>(
  'ingredients/createCategory',
  async ({ restaurantId, category }) => {
    const payload: CreateIngredientCategoryInput = buildCreateIngredientCategoryInput(restaurantId, category)
    const created = await IngredientService.createIngredientCategory(payload)
    return mapServiceCategoryToMenu(created)
  }
)

// Ingredient slice
export const ingredientSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {
    // Filter management
    setIngredientFilters: (state, action: PayloadAction<IngredientState['filters']>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    clearIngredientFilters: (state) => {
      state.filters = {}
    },
    
    // Selection management
    selectIngredient: (state, action: PayloadAction<string>) => {
      if (!state.selectedIngredients.includes(action.payload)) {
        state.selectedIngredients.push(action.payload)
      }
    },
    deselectIngredient: (state, action: PayloadAction<string>) => {
      state.selectedIngredients = state.selectedIngredients.filter(id => id !== action.payload)
    },
    clearIngredientSelection: (state) => {
      state.selectedIngredients = []
    },
    
    // Local updates
    updateIngredientLocally: (state, action: PayloadAction<{ id: string; updates: Partial<Ingredient> }>) => {
      const { id, updates } = action.payload
      if (state.ingredients.byId[id]) {
        state.ingredients.byId[id] = { ...state.ingredients.byId[id], ...updates }
      }
    },
    
    // Usage count updates (for analytics)
    incrementIngredientUsage: (state, action: PayloadAction<string>) => {
      const ingredient = state.ingredients.byId[action.payload]
      if (ingredient) {
        ingredient.usageCount += 1
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch ingredients
    builder
      .addCase(fetchIngredients.pending, (state) => {
        state.ingredients.loading = true
        state.ingredients.error = null
      })
      .addCase(fetchIngredients.fulfilled, (state, action) => {
        state.ingredients.loading = false
        state.ingredients.byId = {}
        state.ingredients.allIds = []
        
        action.payload.forEach((ingredient: Ingredient) => {
          state.ingredients.byId[ingredient.id] = ingredient
          state.ingredients.allIds.push(ingredient.id)
        })
      })
      .addCase(fetchIngredients.rejected, (state, action) => {
        state.ingredients.loading = false
        state.ingredients.error = action.error.message || 'Failed to fetch ingredients'
      })
    
    // Create ingredient
    builder
      .addCase(createIngredient.fulfilled, (state, action) => {
        const ingredient = action.payload
        state.ingredients.byId[ingredient.id] = ingredient
        state.ingredients.allIds.push(ingredient.id)
      })
    
    // Update ingredient
    builder
      .addCase(updateIngredient.fulfilled, (state, action) => {
        const ingredient = action.payload
        state.ingredients.byId[ingredient.id] = ingredient
      })
    
    // Delete ingredient
    builder
      .addCase(deleteIngredient.fulfilled, (state, action) => {
        const ingredientId = action.payload
        delete state.ingredients.byId[ingredientId]
        state.ingredients.allIds = state.ingredients.allIds.filter(id => id !== ingredientId)
        state.selectedIngredients = state.selectedIngredients.filter(id => id !== ingredientId)
      })
    
    // Fetch ingredient categories
    builder
      .addCase(fetchIngredientCategories.pending, (state) => {
        state.categories.loading = true
        state.categories.error = null
      })
      .addCase(fetchIngredientCategories.fulfilled, (state, action) => {
        state.categories.loading = false
        state.categories.byId = {}
        state.categories.allIds = []
        
        action.payload.forEach((category: IngredientCategory) => {
          state.categories.byId[category.id] = category
          state.categories.allIds.push(category.id)
        })
      })
      .addCase(fetchIngredientCategories.rejected, (state, action) => {
        state.categories.loading = false
        state.categories.error = action.error.message || 'Failed to fetch ingredient categories'
      })
    
    // Create ingredient category
    builder
      .addCase(createIngredientCategory.fulfilled, (state, action) => {
        const category = action.payload
        state.categories.byId[category.id] = category
        state.categories.allIds.push(category.id)
      })
  },
})

export const {
  setIngredientFilters,
  clearIngredientFilters,
  selectIngredient,
  deselectIngredient,
  clearIngredientSelection,
  updateIngredientLocally,
  incrementIngredientUsage,
} = ingredientSlice.actions

// Selectors
export const selectAllIngredients = (state: { ingredients: IngredientState }) => 
  state.ingredients.ingredients.allIds.map(id => state.ingredients.ingredients.byId[id])

export const selectIngredientById = (state: { ingredients: IngredientState }, ingredientId: string) => 
  state.ingredients.ingredients.byId[ingredientId]

export const selectAllIngredientCategories = (state: { ingredients: IngredientState }) => 
  state.ingredients.categories.allIds.map(id => state.ingredients.categories.byId[id])

export const selectIngredientsByCategory = (state: { ingredients: IngredientState }, categoryId: string) => 
  selectAllIngredients(state).filter(ingredient => ingredient.categoryId === categoryId)

export const selectFilteredIngredients = (state: { ingredients: IngredientState }) => {
  const ingredients = selectAllIngredients(state)
  const filters = state.ingredients.filters
  
  return ingredients.filter(ingredient => {
    if (filters.categoryId && ingredient.categoryId !== filters.categoryId) return false
    if (filters.stockStatus && ingredient.stockStatus !== filters.stockStatus) return false
    if (filters.isStandardIngredient !== undefined && 
        ingredient.flags.isStandardIngredient !== filters.isStandardIngredient) return false
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase()
      return ingredient.name.toLowerCase().includes(query) || 
             ingredient.description?.toLowerCase().includes(query)
    }
    return true
  })
}

export const selectMostUsedIngredients = (state: { ingredients: IngredientState }, limit = 10) => 
  selectAllIngredients(state)
    .sort((a, b) => b.usageCount - a.usageCount)
    .slice(0, limit)

export const selectIngredientStats = (state: { ingredients: IngredientState }) => {
  const ingredients = selectAllIngredients(state)
  return {
    total: ingredients.length,
    available: ingredients.filter(i => i.stockStatus === 'available').length,
    unavailable: ingredients.filter(i => i.stockStatus === 'unavailable').length,
    standard: ingredients.filter(i => i.flags.isStandardIngredient).length,
    premium: ingredients.filter(i => !i.flags.isStandardIngredient).length,
  }
}