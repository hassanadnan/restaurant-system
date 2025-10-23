/**
 * Menu Integrity Validation
 * Validates relationships and consistency across menu entities
 */

import { Dish, Ingredient, Category, IngredientCategory } from '../types/menu'

export interface MenuIntegrityResult {
  isValid: boolean
  errors: string[]
  warnings: string[]
  stats: {
    totalDishes: number
    totalIngredients: number
    totalCategories: number
    orphanedDishes: number
    emptyCategories: number
    duplicateDishNumbers: number
    missingIngredients: number
  }
}

/**
 * Validates the integrity of a complete menu structure
 */
export const validateMenuIntegrity = (
  dishes: Dish[],
  ingredients: Ingredient[],
  categories: Category[],
  ingredientCategories: IngredientCategory[]
): MenuIntegrityResult => {
  const errors: string[] = []
  const warnings: string[] = []
  
  // Create lookup sets for efficient validation
  const categoryIds = new Set(categories.map(c => c.id))
  const ingredientCategoryIds = new Set(ingredientCategories.map(ic => ic.id))
  const ingredientIds = new Set(ingredients.map(i => i.id))
  
  // Validate dish-category relationships
  const orphanedDishes = dishes.filter(dish => !categoryIds.has(dish.categoryId))
  if (orphanedDishes.length > 0) {
    errors.push(`${orphanedDishes.length} rätter har ogiltiga kategorier: ${orphanedDishes.map(d => d.name).join(', ')}`)
  }
  
  // Validate ingredient-category relationships
  const orphanedIngredients = ingredients.filter(ingredient => !ingredientCategoryIds.has(ingredient.categoryId))
  if (orphanedIngredients.length > 0) {
    errors.push(`${orphanedIngredients.length} ingredienser har ogiltiga kategorier: ${orphanedIngredients.map(i => i.name).join(', ')}`)
  }
  
  // Check for duplicate dish numbers within the same branch
  const dishNumberMap = new Map<string, Dish[]>()
  dishes.forEach(dish => {
    const key = `${dish.branchId}-${dish.number}`
    if (!dishNumberMap.has(key)) {
      dishNumberMap.set(key, [])
    }
    dishNumberMap.get(key)!.push(dish)
  })
  
  const duplicateDishNumbers = Array.from(dishNumberMap.entries())
    .filter(([_, dishList]) => dishList.length > 1)
  
  if (duplicateDishNumbers.length > 0) {
    duplicateDishNumbers.forEach(([key, dishList]) => {
      const [branchId, number] = key.split('-')
      errors.push(`Duplicerat rättnummer "${number}" i branch ${branchId}: ${dishList.map(d => d.name).join(', ')}`)
    })
  }
  
  // Check for missing ingredients in dish recipes
  const missingIngredients: string[] = []
  dishes.forEach(dish => {
    if (dish.ingredients) {
      dish.ingredients.forEach(usage => {
        if (!ingredientIds.has(usage.ingredientId)) {
          missingIngredients.push(`Rätt "${dish.name}" refererar till saknad ingrediens: ${usage.ingredientId}`)
        }
      })
    }
  })
  
  if (missingIngredients.length > 0) {
    errors.push(...missingIngredients)
  }
  
  // Check for empty categories
  const usedCategoryIds = new Set(dishes.map(d => d.categoryId))
  const emptyCategories = categories.filter(c => c.isActive && !usedCategoryIds.has(c.id))
  if (emptyCategories.length > 0) {
    warnings.push(`${emptyCategories.length} aktiva kategorier har inga rätter: ${emptyCategories.map(c => c.name).join(', ')}`)
  }
  
  // Check for inactive dishes in active categories
  const activeCategoryIds = new Set(categories.filter(c => c.isActive).map(c => c.id))
  const inactiveDishesInActiveCategories = dishes.filter(d => 
    !d.isActive && activeCategoryIds.has(d.categoryId)
  )
  if (inactiveDishesInActiveCategories.length > 0) {
    warnings.push(`${inactiveDishesInActiveCategories.length} inaktiva rätter finns i aktiva kategorier`)
  }
  
  // Check for unused ingredients
  const usedIngredientIds = new Set<string>()
  dishes.forEach(dish => {
    if (dish.ingredients) {
      dish.ingredients.forEach(usage => {
        usedIngredientIds.add(usage.ingredientId)
      })
    }
  })
  
  const unusedIngredients = ingredients.filter(i => i.isActive && !usedIngredientIds.has(i.id))
  if (unusedIngredients.length > 0) {
    warnings.push(`${unusedIngredients.length} aktiva ingredienser används inte i några rätter`)
  }
  
  // Check for price consistency
  const expensiveDishes = dishes.filter(d => d.basePrice > 1000) // Over 1000 SEK
  if (expensiveDishes.length > 0) {
    warnings.push(`${expensiveDishes.length} rätter har höga priser (över 1000 SEK): ${expensiveDishes.map(d => `${d.name} (${d.basePrice} SEK)`).join(', ')}`)
  }
  
  // Check for VAT consistency
  const vatInconsistencies: string[] = []
  dishes.forEach(dish => {
    const expectedVatRates: Record<string, number> = {
      '0%': 0.0,
      '12%': 0.12,
      '25%': 0.25
    }
    
    const expectedRate = expectedVatRates[dish.vatCode]
    if (Math.abs(dish.vatRate - expectedRate) > 0.001) {
      vatInconsistencies.push(`Rätt "${dish.name}" har inkonsistent moms: ${dish.vatCode} vs ${dish.vatRate}`)
    }
  })
  
  ingredients.forEach(ingredient => {
    const expectedVatRates: Record<string, number> = {
      '0%': 0.0,
      '12%': 0.12,
      '25%': 0.25
    }
    
    const expectedRate = expectedVatRates[ingredient.vatCode]
    if (Math.abs(ingredient.vatRate - expectedRate) > 0.001) {
      vatInconsistencies.push(`Ingrediens "${ingredient.name}" har inkonsistent moms: ${ingredient.vatCode} vs ${ingredient.vatRate}`)
    }
  })
  
  if (vatInconsistencies.length > 0) {
    errors.push(...vatInconsistencies)
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalDishes: dishes.length,
      totalIngredients: ingredients.length,
      totalCategories: categories.length,
      orphanedDishes: orphanedDishes.length,
      emptyCategories: emptyCategories.length,
      duplicateDishNumbers: duplicateDishNumbers.length,
      missingIngredients: missingIngredients.length,
    }
  }
}

/**
 * Validates catalog copy operation between branches
 */
export const validateCatalogCopy = (
  sourceDishes: Dish[],
  sourceIngredients: Ingredient[],
  sourceCategories: Category[],
  targetBranchId: string
): { isValid: boolean; errors: string[]; warnings: string[] } => {
  const errors: string[] = []
  const warnings: string[] = []
  
  // Validate source data integrity first
  const integrityResult = validateMenuIntegrity(sourceDishes, sourceIngredients, sourceCategories, [])
  if (!integrityResult.isValid) {
    errors.push('Källdata har integritetsproblem som måste åtgärdas först')
    errors.push(...integrityResult.errors)
  }
  
  // Check for branch ID consistency
  const sourceBranchIds = new Set([
    ...sourceDishes.map(d => d.branchId),
    ...sourceIngredients.map(i => i.branchId),
    ...sourceCategories.map(c => c.branchId)
  ])
  
  if (sourceBranchIds.size > 1) {
    warnings.push(`Källdata kommer från flera branches: ${Array.from(sourceBranchIds).join(', ')}`)
  }
  
  // Validate target branch ID
  if (!targetBranchId || targetBranchId.trim().length === 0) {
    errors.push('Mål-branch ID krävs')
  }
  
  // Check for potential conflicts
  if (sourceDishes.length === 0 && sourceIngredients.length === 0 && sourceCategories.length === 0) {
    warnings.push('Ingen data att kopiera')
  }
  
  // Check for large copy operations
  if (sourceDishes.length > 100) {
    warnings.push(`Stor kopiering: ${sourceDishes.length} rätter kommer att kopieras`)
  }
  
  if (sourceIngredients.length > 200) {
    warnings.push(`Stor kopiering: ${sourceIngredients.length} ingredienser kommer att kopieras`)
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}

/**
 * Validates menu data before saving
 */
export const validateMenuBeforeSave = (
  dishes: Dish[],
  ingredients: Ingredient[],
  categories: Category[]
): { canSave: boolean; errors: string[]; warnings: string[] } => {
  const errors: string[] = []
  const warnings: string[] = []
  
  // Check for required data
  if (categories.length === 0) {
    errors.push('Minst en kategori krävs')
  }
  
  // Check for active content
  const activeCategories = categories.filter(c => c.isActive)
  const activeDishes = dishes.filter(d => d.isActive)
  
  if (activeCategories.length === 0) {
    warnings.push('Inga aktiva kategorier finns')
  }
  
  if (activeDishes.length === 0) {
    warnings.push('Inga aktiva rätter finns')
  }
  
  // Check for proper category distribution
  const dishesPerCategory = new Map<string, number>()
  dishes.forEach(dish => {
    const count = dishesPerCategory.get(dish.categoryId) || 0
    dishesPerCategory.set(dish.categoryId, count + 1)
  })
  
  const categoriesWithManyDishes = Array.from(dishesPerCategory.entries())
    .filter(([_, count]) => count > 50)
  
  if (categoriesWithManyDishes.length > 0) {
    warnings.push(`Vissa kategorier har många rätter (>50): detta kan påverka prestanda`)
  }
  
  return {
    canSave: errors.length === 0,
    errors,
    warnings
  }
}