/**
 * CategoryService Usage Examples
 * Demonstrates how to use the CategoryService for menu category management
 */

import { CategoryService } from '../categoryService'

// Example restaurant ID (in real usage, this would come from authentication context)
const RESTAURANT_ID = 'your-restaurant-id'

/**
 * Example 1: Fetch all categories for a restaurant
 */
export async function fetchAllCategories() {
  console.log('Fetching all categories...')
  
  const result = await CategoryService.getCategories(RESTAURANT_ID)
  
  if (result.success && result.data) {
    console.log(`Found ${result.data.length} categories:`)
    result.data.forEach(category => {
      console.log(`- ${category.name} (Order: ${category.sort_order}, Active: ${category.is_active})`)
    })
  } else {
    console.error('Failed to fetch categories:', result.error)
  }
  
  return result
}

/**
 * Example 2: Fetch categories with filters
 */
export async function fetchActiveCategories() {
  console.log('Fetching active categories only...')
  
  const result = await CategoryService.getCategories(RESTAURANT_ID, {
    is_active: true,
    sort_by: 'sort_order',
    sort_direction: 'asc'
  })
  
  if (result.success && result.data) {
    console.log(`Found ${result.data.length} active categories`)
  }
  
  return result
}

/**
 * Example 3: Search categories by name
 */
export async function searchCategories(searchTerm: string) {
  console.log(`Searching categories for: "${searchTerm}"`)
  
  const result = await CategoryService.getCategories(RESTAURANT_ID, {
    name_search: searchTerm,
    is_active: true
  })
  
  if (result.success && result.data) {
    console.log(`Found ${result.data.length} matching categories`)
  }
  
  return result
}

/**
 * Example 4: Get categories with dish counts
 */
export async function fetchCategoriesWithCounts() {
  console.log('Fetching categories with dish counts...')
  
  const result = await CategoryService.getCategoriesWithDishCounts(RESTAURANT_ID)
  
  if (result.success && result.data) {
    console.log('Categories with dish counts:')
    result.data.forEach(category => {
      console.log(`- ${category.name}: ${category.dishCount} dishes`)
    })
  } else {
    console.error('Failed to fetch categories with counts:', result.error)
  }
  
  return result
}

/**
 * Example 5: Create a new category
 */
export async function createNewCategory() {
  console.log('Creating new category...')
  
  const newCategory = {
    restaurant_id: RESTAURANT_ID,
    name: 'Seasonal Specials',
    description: 'Limited time seasonal menu items',
    sort_order: 10,
    is_active: true
  }
  
  const result = await CategoryService.createCategory(newCategory)
  
  if (result.success && result.data) {
    console.log(`Created category: ${result.data.name} (ID: ${result.data.id})`)
  } else {
    console.error('Failed to create category:', result.error)
  }
  
  return result
}

/**
 * Example 6: Update an existing category
 */
export async function updateCategory(categoryId: string) {
  console.log(`Updating category ${categoryId}...`)
  
  const updates = {
    name: 'Updated Category Name',
    description: 'Updated description',
    is_active: true
  }
  
  const result = await CategoryService.updateCategory(RESTAURANT_ID, categoryId, updates)
  
  if (result.success && result.data) {
    console.log(`Updated category: ${result.data.name}`)
  } else {
    console.error('Failed to update category:', result.error)
  }
  
  return result
}

/**
 * Example 7: Reorder categories
 */
export async function reorderCategories(categoryIds: string[]) {
  console.log('Reordering categories...')
  
  const reorderData = {
    restaurant_id: RESTAURANT_ID,
    categoryIds: categoryIds // Array of category IDs in desired order
  }
  
  const result = await CategoryService.reorderCategories(reorderData)
  
  if (result.success && result.data) {
    console.log(`Reordered ${result.data.length} categories`)
  } else {
    console.error('Failed to reorder categories:', result.error)
  }
  
  return result
}

/**
 * Example 8: Move category up in order
 */
export async function moveCategoryUp(categoryId: string) {
  console.log(`Moving category ${categoryId} up...`)
  
  const result = await CategoryService.moveCategoryUp(RESTAURANT_ID, categoryId)
  
  if (result.success) {
    console.log('Category moved up successfully')
  } else {
    console.error('Failed to move category up:', result.error)
  }
  
  return result
}

/**
 * Example 9: Move category down in order
 */
export async function moveCategoryDown(categoryId: string) {
  console.log(`Moving category ${categoryId} down...`)
  
  const result = await CategoryService.moveCategoryDown(RESTAURANT_ID, categoryId)
  
  if (result.success) {
    console.log('Category moved down successfully')
  } else {
    console.error('Failed to move category down:', result.error)
  }
  
  return result
}

/**
 * Example 10: Bulk update categories
 */
export async function bulkUpdateCategories(categoryIds: string[]) {
  console.log(`Bulk updating ${categoryIds.length} categories...`)
  
  const bulkData = {
    categoryIds,
    updates: {
      is_active: false // Deactivate all selected categories
    }
  }
  
  const result = await CategoryService.bulkUpdateCategories(RESTAURANT_ID, bulkData)
  
  if (result.success && result.data) {
    console.log(`Processed ${result.data.processedCount} categories`)
    if (result.data.errors.length > 0) {
      console.log('Errors:', result.data.errors)
    }
  } else {
    console.error('Failed to bulk update categories:', result.error)
  }
  
  return result
}

/**
 * Example 11: Bulk toggle active status
 */
export async function bulkToggleActive(categoryIds: string[], isActive: boolean) {
  console.log(`Bulk ${isActive ? 'activating' : 'deactivating'} categories...`)
  
  const result = await CategoryService.bulkToggleActive(RESTAURANT_ID, categoryIds, isActive)
  
  if (result.success && result.data) {
    console.log(`${isActive ? 'Activated' : 'Deactivated'} ${result.data.processedCount} categories`)
  } else {
    console.error('Failed to toggle categories:', result.error)
  }
  
  return result
}

/**
 * Example 12: Get dish counts by category
 */
export async function getDishCounts() {
  console.log('Getting dish counts by category...')
  
  const result = await CategoryService.getDishCountByCategory(RESTAURANT_ID)
  
  if (result.success && result.data) {
    console.log('Dish counts by category:')
    Object.entries(result.data).forEach(([categoryId, count]) => {
      console.log(`- Category ${categoryId}: ${count} dishes`)
    })
  } else {
    console.error('Failed to get dish counts:', result.error)
  }
  
  return result
}

/**
 * Example 13: Delete a category (with safety check)
 */
export async function deleteCategory(categoryId: string) {
  console.log(`Attempting to delete category ${categoryId}...`)
  
  // First check if category has dishes
  const dishCounts = await CategoryService.getDishCountByCategory(RESTAURANT_ID)
  
  if (dishCounts.success && dishCounts.data && dishCounts.data[categoryId] > 0) {
    console.warn(`Category has ${dishCounts.data[categoryId]} dishes. Cannot delete.`)
    return {
      success: false,
      error: 'Category contains dishes and cannot be deleted',
      data: null
    }
  }
  
  const result = await CategoryService.deleteCategory(RESTAURANT_ID, categoryId)
  
  if (result.success) {
    console.log('Category deleted successfully')
  } else {
    console.error('Failed to delete category:', result.error)
  }
  
  return result
}

/**
 * Example 14: Complete category management workflow
 */
export async function categoryManagementWorkflow() {
  console.log('Starting category management workflow...')
  
  try {
    // 1. Fetch existing categories
    const categories = await fetchAllCategories()
    if (!categories.success) return
    
    // 2. Create a new category
    const newCategory = await createNewCategory()
    if (!newCategory.success) return
    
    // 3. Update the new category
    if (newCategory.data) {
      await updateCategory(newCategory.data.id)
    }
    
    // 4. Get categories with dish counts
    await fetchCategoriesWithCounts()
    
    // 5. Reorder categories if we have multiple
    if (categories.data && categories.data.length > 1) {
      const categoryIds = categories.data.map(cat => cat.id)
      await reorderCategories(categoryIds.reverse()) // Reverse order
    }
    
    console.log('Category management workflow completed successfully')
  } catch (error) {
    console.error('Category management workflow failed:', error)
  }
}

/**
 * Example 15: Error handling patterns
 */
export async function demonstrateErrorHandling() {
  console.log('Demonstrating error handling patterns...')
  
  // Pattern 1: Simple success/error check
  const result1 = await CategoryService.getCategories(RESTAURANT_ID)
  if (!result1.success) {
    console.error('Operation failed:', result1.error)
    return
  }
  
  // Pattern 2: Detailed error handling
  const result2 = await CategoryService.createCategory({
    restaurant_id: RESTAURANT_ID,
    name: '' // Invalid: empty name
  })
  
  if (!result2.success) {
    if (result2.error?.includes('validation')) {
      console.error('Validation error:', result2.error)
      // Handle validation errors
    } else if (result2.error?.includes('duplicate')) {
      console.error('Duplicate error:', result2.error)
      // Handle duplicate errors
    } else {
      console.error('Unknown error:', result2.error)
      // Handle other errors
    }
  }
  
  // Pattern 3: Bulk operation error handling
  const bulkResult = await CategoryService.bulkUpdateCategories(RESTAURANT_ID, {
    categoryIds: ['invalid-id-1', 'invalid-id-2'],
    updates: { is_active: false }
  })
  
  if (bulkResult.success && bulkResult.data) {
    console.log(`Bulk operation completed: ${bulkResult.data.processedCount} processed`)
    if (bulkResult.data.errors.length > 0) {
      console.log('Some operations failed:')
      bulkResult.data.errors.forEach(error => console.log(`- ${error}`))
    }
  }
}