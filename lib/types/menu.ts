/**
 * Menu Management Data Models
 * Implements Swedish VAT compliance and multi-tenant branch support
 */

// Base entity interface
export interface BaseEntity {
  id: string
  createdAt: Date
  updatedAt: Date
}

// VAT-related types for Swedish compliance
export type VATCode = '0%' | '12%' | '25%'
export type VATRate = 0.0 | 0.12 | 0.25

export interface VATCalculation {
  nettoAmount: number
  vatAmount: number
  bruttoAmount: number
  vatCode: VATCode
  vatRate: VATRate
}

// Discount and pricing types
export interface DiscountRule extends BaseEntity {
  type: 'percentage' | 'fixed_amount'
  value: number
  scope: {
    channels: ('pickup' | 'delivery' | 'dine_in')[]
    timeWindows?: TimeWindow[]
    constraints?: ConstraintRule[]
  }
  precedence: number
  validFrom: Date
  validTo: Date
  isActive: boolean
}

export interface TimeWindow {
  startTime: string // HH:MM format
  endTime: string   // HH:MM format
  weekdays: number[] // 0 = Sunday, 1 = Monday, etc.
}

export interface ConstraintRule {
  type: 'item_level' | 'category_level' | 'order_minimum'
  value: any
  operator: 'equals' | 'greater_than' | 'less_than' | 'in'
}

// Menu category types
export interface Category extends BaseEntity {
  branchId: string
  name: string
  description?: string
  sortIndex: number
  channelVisibility: ('web' | 'mobile' | 'qr')[]
  imageId?: string
  isActive: boolean
}

// Dish-related types
export interface Dish extends BaseEntity {
  branchId: string
  categoryId: string
  number: string // Display number (e.g., "001", "A1")
  name: string
  description?: string
  basePrice: number // In SEK, stored as decimal
  vatCode: VATCode
  vatRate: VATRate
  discountRules?: DiscountRule[]
  stockStatus: 'available' | 'unavailable'
  showChooseDrink: boolean
  imageIds: string[]
  sortIndex: number
  isActive: boolean
  ingredients?: IngredientUsage[]
}

export interface IngredientUsage {
  ingredientId: string
  quantity: number
  isRequired: boolean
  isDefault: boolean
  additionalPrice: number
  restrictions?: ConstraintRule[]
}

// Ingredient-related types
export interface Ingredient extends BaseEntity {
  categoryId: string
  branchId: string
  name: string
  description?: string
  basePrice: number
  vatCode: VATCode
  vatRate: VATRate
  priceAdjustments: {
    dineIn: number
    takeAway: number
  }
  discountRules?: DiscountRule[]
  flags: {
    deliveryAvailable: boolean
    pickupAvailable: boolean
    upsellItem: boolean
    isStandardIngredient: boolean // No extra charge when added
  }
  stockStatus: 'available' | 'unavailable'
  imageId?: string
  usageCount: number // Calculated field
  sortIndex: number
  isActive: boolean
}

export interface IngredientCategory extends BaseEntity {
  name: string
  sortIndex: number
  isActive: boolean
}

// Menu management specific types
export interface MenuFilters {
  categoryId?: string
  searchQuery?: string
  stockStatus?: 'available' | 'unavailable'
  vatCode?: VATCode
  isActive?: boolean
}

export interface BulkAction {
  type: 'copy' | 'reorder' | 'renumber' | 'price_update' | 'stock_update'
  targetIds: string[]
  config: any
  previewMode: boolean
}

export interface BulkResult {
  success: boolean
  processedCount: number
  errors: string[]
  warnings: string[]
}

// Import/Export types
export interface ImportData {
  source: 'file' | 'template' | 'external'
  data: (Dish | Ingredient)[]
  validationResults: ValidationResult[]
  rollbackId?: string
}

export interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
  warnings: ValidationWarning[]
}

export interface ValidationError {
  field: string
  message: string
  code: string
  value?: any
}

export interface ValidationWarning {
  field: string
  message: string
  suggestion?: string
}

// API response types
export interface MenuAPIResponse<T> {
  data: T
  meta: {
    branchId: string
    timestamp: string
    version: string
  }
  errors?: APIError[]
}

export interface APIError {
  code: string
  message: string
  field?: string
  branchContext?: string
}

// State management types
export interface MenuState {
  dishes: {
    byId: Record<string, Dish>
    allIds: string[]
    loading: boolean
    error: string | null
  }
  ingredients: {
    byId: Record<string, Ingredient>
    allIds: string[]
    loading: boolean
    error: string | null
  }
  categories: {
    byId: Record<string, Category>
    allIds: string[]
    loading: boolean
    error: string | null
  }
  ingredientCategories: {
    byId: Record<string, IngredientCategory>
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

// Combined state for the entire menu management system
export interface MenuManagementState {
  menu: MenuState
  ingredients: {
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
  categories: {
    categories: {
      byId: Record<string, Category>
      allIds: string[]
      loading: boolean
      error: string | null
    }
    selectedCategories: string[]
    reorderMode: boolean
  }
}

// Swedish localization types
export interface SwedishMenuTerms {
  // Categories
  categories: {
    'dagens-lunch': 'Dagens Lunch'
    'dagens-pizza': 'Dagens Pizza'
    'bygg-din-egna-pizza': 'Bygg din egna pizza'
    'vara-pizzor': 'Våra Pizzor'
    'pizzor-nattmeny': 'Pizzor (Nattmeny)'
  }
  
  // Ingredient categories
  ingredientCategories: {
    'dessert': 'Dessert'
    'drycker': 'Drycker'
    'glass': 'Glass'
    'gronsaker': 'Grönsaker'
    'kryddor': 'Kryddor'
    'kott': 'Kött'
    'saser': 'Såser'
    'tillbehor': 'Tillbehör'
    'ovrigt': 'Övrigt'
  }
  
  // Status terms
  status: {
    'available': 'I lager'
    'unavailable': 'Slut'
    'active': 'Aktiv'
    'inactive': 'Inaktiv'
  }
  
  // Actions
  actions: {
    'add': 'Lägg till'
    'edit': 'Redigera'
    'delete': 'Radera'
    'copy': 'Kopiera'
    'save': 'Spara'
    'cancel': 'Avbryt'
  }
}