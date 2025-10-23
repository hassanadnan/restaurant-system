/**
 * DishService Usage Examples
 * Demonstrates how to use the DishService to replace mock data
 */

import { DishService } from '../dishService'
import type { Dish } from '@/lib/types'

// Example restaurant ID (in real usage, this would come from auth context)
const RESTAURANT_ID = 'your-restaurant-id'

/**
 * Example: Fetching all dishes (replaces mockDishes)
 */
export async function getAllDishes(): Promise<Dish[]> {
  try {
    const dishes = await DishService.getDishes(RESTAURANT_ID)
    console.log(`Fetched ${dishes.length} dishes from database`)
    return dishes
  } catch (error) {
    console.error('Failed to fetch dishes:', error)
    throw error
  }
}

/**
 * Example: Creating a new dish
 */
export async function createNewDish(): Promise<Dish> {
  const newDish: Partial<Dish> = {
    number: '004',
    name: 'Pasta Carbonara',
    description: 'Klassisk italiensk pasta med bacon, ägg och parmesan',
    categoryId: 'cat-2', // Main courses
    price: 195,
    choose_drink_flag: true,
    stock_status: 'in_stock',
    imageIds: ['/pasta-carbonara.png']
  }

  try {
    const createdDish = await DishService.createDish(newDish, RESTAURANT_ID)
    console.log('Created new dish:', createdDish.name)
    return createdDish
  } catch (error) {
    console.error('Failed to create dish:', error)
    throw error
  }
}

/**
 * Example: Updating dish information
 */
export async function updateDishPrice(dishId: string, newPrice: number): Promise<Dish> {
  try {
    const updatedDish = await DishService.updateDish(
      dishId, 
      { price: newPrice }, 
      RESTAURANT_ID
    )
    console.log(`Updated dish price to ${newPrice} SEK`)
    return updatedDish
  } catch (error) {
    console.error('Failed to update dish price:', error)
    throw error
  }
}

/**
 * Example: Managing stock status
 */
export async function markDishOutOfStock(dishId: string): Promise<void> {
  try {
    await DishService.updateDishStock(dishId, 'unavailable', RESTAURANT_ID)
    console.log('Dish marked as out of stock')
  } catch (error) {
    console.error('Failed to update stock status:', error)
    throw error
  }
}

/**
 * Example: Searching dishes
 */
export async function searchForDishes(searchTerm: string): Promise<Dish[]> {
  try {
    const results = await DishService.searchDishes(searchTerm, RESTAURANT_ID)
    console.log(`Found ${results.length} dishes matching "${searchTerm}"`)
    return results
  } catch (error) {
    console.error('Failed to search dishes:', error)
    throw error
  }
}

/**
 * Example: Getting dishes by category
 */
export async function getMainCourses(): Promise<Dish[]> {
  try {
    const mainCourses = await DishService.getDishesByCategory('cat-2', RESTAURANT_ID)
    console.log(`Found ${mainCourses.length} main courses`)
    return mainCourses
  } catch (error) {
    console.error('Failed to fetch main courses:', error)
    throw error
  }
}

/**
 * Example: Bulk operations
 */
export async function bulkUpdatePrices(dishIds: string[], priceIncrease: number): Promise<Dish[]> {
  try {
    // First get current dishes to calculate new prices
    const currentDishes = await Promise.all(
      dishIds.map(id => DishService.getDishById(id, RESTAURANT_ID))
    )
    
    // Update each dish with increased price
    const updatedDishes = await Promise.all(
      currentDishes.map(async (dish) => {
        if (dish) {
          const newPrice = dish.price + priceIncrease
          return DishService.updateDish(dish.id, { price: newPrice }, RESTAURANT_ID)
        }
        throw new Error('Dish not found')
      })
    )
    
    console.log(`Bulk updated ${updatedDishes.length} dish prices`)
    return updatedDishes
  } catch (error) {
    console.error('Failed to bulk update prices:', error)
    throw error
  }
}

/**
 * Example: Integration with React components
 */
export const useDishService = () => {
  return {
    // Replace mock data calls with real service calls
    getDishes: () => DishService.getDishes(RESTAURANT_ID),
    createDish: (dish: Partial<Dish>) => DishService.createDish(dish, RESTAURANT_ID),
    updateDish: (id: string, updates: Partial<Dish>) => DishService.updateDish(id, updates, RESTAURANT_ID),
    deleteDish: (id: string) => DishService.deleteDish(id, RESTAURANT_ID),
    searchDishes: (query: string) => DishService.searchDishes(query, RESTAURANT_ID),
    getDishesByCategory: (categoryId: string) => DishService.getDishesByCategory(categoryId, RESTAURANT_ID),
  }
}

/**
 * Migration helper: Replace mock data with database data
 */
export async function migrateMockDataToDishes(): Promise<void> {
  // This would be used to migrate existing mock dishes to the database
  const mockDishes = [
    {
      number: '001',
      name: 'Klassisk Caesar Sallad',
      description: 'Fräsch romansallad med krutonger, parmesan och vår hemlagade caesardressing',
      categoryId: 'cat-1',
      price: 145,
      choose_drink_flag: false,
      stock_status: 'in_stock' as const,
      imageIds: ['/caesar-salad.png']
    },
    {
      number: '002',
      name: 'Grillad Lax',
      description: 'Färsk lax grillad till perfektion, serverad med rostad potatis och säsongens grönsaker',
      categoryId: 'cat-2',
      price: 285,
      choose_drink_flag: true,
      stock_status: 'in_stock' as const,
      imageIds: ['/grilled-salmon-plate.png']
    },
    {
      number: '003',
      name: 'Chokladfondant',
      description: 'Varm chokladkaka med flytande kärna, serverad med vaniljglass',
      categoryId: 'cat-3',
      price: 95,
      choose_drink_flag: false,
      stock_status: 'in_stock' as const,
      imageIds: ['/chocolate-fondant.png']
    }
  ]

  try {
    console.log('Migrating mock dishes to database...')
    
    for (const mockDish of mockDishes) {
      await DishService.createDish(mockDish, RESTAURANT_ID)
      console.log(`Migrated: ${mockDish.name}`)
    }
    
    console.log('✅ Mock data migration completed!')
  } catch (error) {
    console.error('❌ Migration failed:', error)
    throw error
  }
}