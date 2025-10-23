/**
 * Menu Utility Functions
 * Helper functions for menu management operations
 */

import { Dish, Ingredient, Category, IngredientCategory } from '../types/menu'

/**
 * Generate unique dish number
 */
export const generateDishNumber = (existingNumbers: string[], prefix: string = ''): string => {
  let number = 1
  let dishNumber: string
  
  do {
    dishNumber = prefix + number.toString().padStart(3, '0')
    number++
  } while (existingNumbers.includes(dishNumber))
  
  return dishNumber
}

/**
 * Sort dishes by category and sort index
 */
export const sortDishesByCategory = (dishes: Dish[], categories: Category[]): Dish[] => {
  const categoryOrder = new Map(categories.map((cat, index) => [cat.id, index]))
  
  return [...dishes].sort((a, b) => {
    const categoryOrderA = categoryOrder.get(a.categoryId) ?? 999
    const categoryOrderB = categoryOrder.get(b.categoryId) ?? 999
    
    if (categoryOrderA !== categoryOrderB) {
      return categoryOrderA - categoryOrderB
    }
    
    return a.sortIndex - b.sortIndex
  })
}

/**
 * Sort ingredients by category and sort index
 */
export const sortIngredientsByCategory = (
  ingredients: Ingredient[], 
  categories: IngredientCategory[]
): Ingredient[] => {
  const categoryOrder = new Map(categories.map((cat, index) => [cat.id, index]))
  
  return [...ingredients].sort((a, b) => {
    const categoryOrderA = categoryOrder.get(a.categoryId) ?? 999
    const categoryOrderB = categoryOrder.get(b.categoryId) ?? 999
    
    if (categoryOrderA !== categoryOrderB) {
      return categoryOrderA - categoryOrderB
    }
    
    return a.sortIndex - b.sortIndex
  })
}

/**
 * Filter dishes by search query
 */
export const filterDishesBySearch = (dishes: Dish[], searchQuery: string): Dish[] => {
  if (!searchQuery || searchQuery.trim().length === 0) {
    return dishes
  }
  
  const query = searchQuery.toLowerCase().trim()
  
  return dishes.filter(dish => 
    dish.name.toLowerCase().includes(query) ||
    dish.description?.toLowerCase().includes(query) ||
    dish.number.toLowerCase().includes(query)
  )
}

/**
 * Filter ingredients by search query
 */
export const filterIngredientsBySearch = (ingredients: Ingredient[], searchQuery: string): Ingredient[] => {
  if (!searchQuery || searchQuery.trim().length === 0) {
    return ingredients
  }
  
  const query = searchQuery.toLowerCase().trim()
  
  return ingredients.filter(ingredient => 
    ingredient.name.toLowerCase().includes(query) ||
    ingredient.description?.toLowerCase().includes(query)
  )
}

/**
 * Group dishes by category
 */
export const groupDishesByCategory = (
  dishes: Dish[], 
  categories: Category[]
): Record<string, { category: Category; dishes: Dish[] }> => {
  const categoryMap = new Map(categories.map(cat => [cat.id, cat]))
  const grouped: Record<string, { category: Category; dishes: Dish[] }> = {}
  
  dishes.forEach(dish => {
    const category = categoryMap.get(dish.categoryId)
    if (category) {
      if (!grouped[category.id]) {
        grouped[category.id] = { category, dishes: [] }
      }
      grouped[category.id].dishes.push(dish)
    }
  })
  
  return grouped
}

/**
 * Group ingredients by category
 */
export const groupIngredientsByCategory = (
  ingredients: Ingredient[], 
  categories: IngredientCategory[]
): Record<string, { category: IngredientCategory; ingredients: Ingredient[] }> => {
  const categoryMap = new Map(categories.map(cat => [cat.id, cat]))
  const grouped: Record<string, { category: IngredientCategory; ingredients: Ingredient[] }> = {}
  
  ingredients.forEach(ingredient => {
    const category = categoryMap.get(ingredient.categoryId)
    if (category) {
      if (!grouped[category.id]) {
        grouped[category.id] = { category, ingredients: [] }
      }
      grouped[category.id].ingredients.push(ingredient)
    }
  })
  
  return grouped
}

/**
 * Calculate dish statistics
 */
export const calculateDishStats = (dishes: Dish[]) => {
  const total = dishes.length
  const active = dishes.filter(d => d.isActive).length
  const available = dishes.filter(d => d.stockStatus === 'available').length
  const unavailable = dishes.filter(d => d.stockStatus === 'unavailable').length
  
  const priceStats = dishes.reduce((acc, dish) => {
    acc.total += dish.basePrice
    acc.min = Math.min(acc.min, dish.basePrice)
    acc.max = Math.max(acc.max, dish.basePrice)
    return acc
  }, { total: 0, min: Infinity, max: -Infinity })
  
  const averagePrice = total > 0 ? priceStats.total / total : 0
  
  return {
    total,
    active,
    inactive: total - active,
    available,
    unavailable,
    averagePrice: Math.round(averagePrice * 100) / 100,
    minPrice: priceStats.min === Infinity ? 0 : priceStats.min,
    maxPrice: priceStats.max === -Infinity ? 0 : priceStats.max
  }
}

/**
 * Calculate ingredient statistics
 */
export const calculateIngredientStats = (ingredients: Ingredient[]) => {
  const total = ingredients.length
  const active = ingredients.filter(i => i.isActive).length
  const available = ingredients.filter(i => i.stockStatus === 'available').length
  const standard = ingredients.filter(i => i.flags.isStandardIngredient).length
  const premium = ingredients.filter(i => !i.flags.isStandardIngredient).length
  
  const usageStats = ingredients.reduce((acc, ingredient) => {
    acc.total += ingredient.usageCount
    acc.max = Math.max(acc.max, ingredient.usageCount)
    return acc
  }, { total: 0, max: 0 })
  
  return {
    total,
    active,
    inactive: total - active,
    available,
    unavailable: total - available,
    standard,
    premium,
    totalUsage: usageStats.total,
    maxUsage: usageStats.max
  }
}

/**
 * Find dishes using a specific ingredient
 */
export const findDishesUsingIngredient = (dishes: Dish[], ingredientId: string): Dish[] => {
  return dishes.filter(dish => 
    dish.ingredients?.some(usage => usage.ingredientId === ingredientId)
  )
}

/**
 * Get most used ingredients
 */
export const getMostUsedIngredients = (ingredients: Ingredient[], limit: number = 10): Ingredient[] => {
  return [...ingredients]
    .sort((a, b) => b.usageCount - a.usageCount)
    .slice(0, limit)
}

/**
 * Get dishes by price range
 */
export const getDishesByPriceRange = (
  dishes: Dish[], 
  minPrice: number, 
  maxPrice: number
): Dish[] => {
  return dishes.filter(dish => 
    dish.basePrice >= minPrice && dish.basePrice <= maxPrice
  )
}

/**
 * Validate dish number uniqueness
 */
export const validateDishNumberUniqueness = (
  dishes: Dish[], 
  newNumber: string, 
  excludeDishId?: string
): { isUnique: boolean; conflictingDish?: Dish } => {
  const conflictingDish = dishes.find(dish => 
    dish.number === newNumber && dish.id !== excludeDishId
  )
  
  return {
    isUnique: !conflictingDish,
    conflictingDish
  }
}

/**
 * Generate next sort index for category
 */
export const getNextSortIndex = (items: { sortIndex: number }[]): number => {
  if (items.length === 0) return 0
  
  const maxIndex = Math.max(...items.map(item => item.sortIndex))
  return maxIndex + 1
}

/**
 * Reorder items by moving one item to a new position
 */
export const reorderItems = <T extends { id: string; sortIndex: number }>(
  items: T[], 
  itemId: string, 
  newIndex: number
): T[] => {
  const itemIndex = items.findIndex(item => item.id === itemId)
  if (itemIndex === -1) return items
  
  const reorderedItems = [...items]
  const [movedItem] = reorderedItems.splice(itemIndex, 1)
  reorderedItems.splice(newIndex, 0, movedItem)
  
  // Update sort indices
  return reorderedItems.map((item, index) => ({
    ...item,
    sortIndex: index
  }))
}

/**
 * Create a copy of a dish with new ID and number
 */
export const copyDish = (
  originalDish: Dish, 
  newId: string, 
  newNumber: string, 
  targetBranchId?: string
): Dish => {
  return {
    ...originalDish,
    id: newId,
    number: newNumber,
    branchId: targetBranchId || originalDish.branchId,
    name: `${originalDish.name} (Kopia)`,
    createdAt: new Date(),
    updatedAt: new Date()
  }
}

/**
 * Create a copy of an ingredient with new ID
 */
export const copyIngredient = (
  originalIngredient: Ingredient, 
  newId: string, 
  targetBranchId?: string
): Ingredient => {
  return {
    ...originalIngredient,
    id: newId,
    branchId: targetBranchId || originalIngredient.branchId,
    name: `${originalIngredient.name} (Kopia)`,
    usageCount: 0, // Reset usage count for copy
    createdAt: new Date(),
    updatedAt: new Date()
  }
}

/**
 * Create a copy of a category with new ID
 */
export const copyCategory = (
  originalCategory: Category, 
  newId: string, 
  targetBranchId?: string
): Category => {
  return {
    ...originalCategory,
    id: newId,
    branchId: targetBranchId || originalCategory.branchId,
    name: `${originalCategory.name} (Kopia)`,
    createdAt: new Date(),
    updatedAt: new Date()
  }
}

/**
 * Calculate total price for dish including ingredients
 */
export const calculateDishTotalPrice = (
  dish: Dish, 
  ingredients: Ingredient[]
): number => {
  let totalPrice = dish.basePrice
  
  if (dish.ingredients) {
    const ingredientMap = new Map(ingredients.map(ing => [ing.id, ing]))
    
    dish.ingredients.forEach(usage => {
      const ingredient = ingredientMap.get(usage.ingredientId)
      if (ingredient && !ingredient.flags.isStandardIngredient) {
        totalPrice += usage.additionalPrice || ingredient.basePrice
      }
    })
  }
  
  return Math.round(totalPrice * 100) / 100
}

/**
 * Get Swedish ingredient category names
 */
export const getSwedishIngredientCategoryNames = (): Record<string, string> => {
  return {
    'dessert': 'Dessert',
    'drycker': 'Drycker',
    'glass': 'Glass',
    'gronsaker': 'Grönsaker',
    'kryddor': 'Kryddor',
    'kott': 'Kött',
    'saser': 'Såser',
    'tillbehor': 'Tillbehör',
    'ovrigt': 'Övrigt'
  }
}

/**
 * Get Swedish dish category names
 */
export const getSwedishDishCategoryNames = (): Record<string, string> => {
  return {
    'dagens-lunch': 'Dagens Lunch',
    'dagens-pizza': 'Dagens Pizza',
    'bygg-din-egna-pizza': 'Bygg din egna pizza',
    'vara-pizzor': 'Våra Pizzor',
    'pizzor-nattmeny': 'Pizzor (Nattmeny)'
  }
}