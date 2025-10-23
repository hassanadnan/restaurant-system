// Legacy interfaces for backward compatibility
export interface Dish {
  id: string
  number: string
  name: string
  description: string
  categoryId: string
  price: number
  discount?: number
  restrictions: string[]
  choose_drink_flag: boolean
  stock_status: "in_stock" | "low" | "out"
  imageIds: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Ingredient {
  id: string
  categoryId: string
  name: string
  description: string
  base_price: number
  tax_rate: number
  adjustments: number
  discount?: number
  flags: string[]
  stock_status: "in_stock" | "low" | "out"
  imageId?: string
  usage_count: number
  createdAt: Date
  updatedAt: Date
}

// Re-export new menu types for consistency
export type {
  Dish as MenuDish,
  Ingredient as MenuIngredient,
  Category as MenuCategory,
  DiscountRule,
  VATCode,
  VATRate,
  VATCalculation,
  MenuFilters,
  BulkAction,
  BulkResult,
  MenuState,
  SwedishMenuTerms
} from './types/menu'

export interface IngredientCategory {
  id: string
  name: string
  sortOrder: number
}

export interface Order {
  id: string
  customer_id?: string
  items: CartItem[]
  totals: {
    subtotal: number
    tax: number
    total: number
  }
  discounts: number
  type: "pickup" | "delivery"
  scheduled_at?: Date
  status: "pending" | "preparing" | "ready" | "completed"
  payment_id?: string
  tableId?: string
  customerInfo?: {
    name: string
    phone: string
    email?: string
    address?: string
    notes?: string
  }
  createdAt: Date
  updatedAt: Date
}

export interface CartItem {
  id: string
  dishId: string
  name: string
  basePrice: number
  qty: number
  selectedIngredients: string[]
  adjustments: number
  lineTotal: number
}

export interface Category {
  id: string
  name: string
  description?: string
  sortOrder: number
  isActive: boolean
  dishCount: number
}

export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "staff" | "manager"
  restaurantId: string
}

export interface Restaurant {
  id: string
  name: string
  address: string
  phone: string
  email: string
  openingHours: {
    [key: string]: { open: string; close: string; closed: boolean }
  }
  isOpen: boolean
}
