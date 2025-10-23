/**
 * Menu Management Test
 * Tests the core functionality of the menu management system
 */

import { store } from '../store'
import { validateDish, validateIngredient, validateCategory } from '../validation/menuValidation'
import { calculateVAT, formatSwedishCurrency } from '../utils/vatCalculations'
import { generateDishNumber, sortDishesByCategory } from '../utils/menuUtils'
import { Dish, Ingredient, Category, VATCode } from '../types/menu'

// Test data
const testBranchId = 'test-branch-001'

const testCategory: Partial<Category> = {
  id: 'cat-001',
  branchId: testBranchId,
  name: 'Pizzor',
  description: 'Våra läckra pizzor',
  sortIndex: 0,
  channelVisibility: ['web', 'mobile'],
  isActive: true
}

const testDish: Partial<Dish> = {
  id: 'dish-001',
  branchId: testBranchId,
  categoryId: 'cat-001',
  number: '001',
  name: 'Margherita',
  description: 'Klassisk pizza med tomat och mozzarella',
  basePrice: 89.00,
  vatCode: '12%' as VATCode,
  vatRate: 0.12,
  stockStatus: 'available',
  showChooseDrink: false,
  imageIds: [],
  sortIndex: 0,
  isActive: true
}

const testIngredient: Partial<Ingredient> = {
  id: 'ing-001',
  categoryId: 'ing-cat-001',
  branchId: testBranchId,
  name: 'Mozzarella',
  description: 'Färsk mozzarella',
  basePrice: 15.00,
  vatCode: '12%' as VATCode,
  vatRate: 0.12,
  priceAdjustments: {
    dineIn: 0,
    takeAway: 0
  },
  flags: {
    deliveryAvailable: true,
    pickupAvailable: true,
    upsellItem: false,
    isStandardIngredient: false
  },
  stockStatus: 'available',
  usageCount: 0,
  sortIndex: 0,
  isActive: true
}

/**
 * Test validation functions
 */
export const testValidation = () => {
  console.log('Testing validation functions...')
  
  // Test dish validation
  const dishValidation = validateDish(testDish)
  console.log('Dish validation:', dishValidation.isValid ? 'PASS' : 'FAIL', dishValidation.errors)
  
  // Test ingredient validation
  const ingredientValidation = validateIngredient(testIngredient)
  console.log('Ingredient validation:', ingredientValidation.isValid ? 'PASS' : 'FAIL', ingredientValidation.errors)
  
  // Test category validation
  const categoryValidation = validateCategory(testCategory)
  console.log('Category validation:', categoryValidation.isValid ? 'PASS' : 'FAIL', categoryValidation.errors)
  
  return {
    dish: dishValidation.isValid,
    ingredient: ingredientValidation.isValid,
    category: categoryValidation.isValid
  }
}

/**
 * Test VAT calculations
 */
export const testVATCalculations = () => {
  console.log('Testing VAT calculations...')
  
  // Test 12% VAT calculation
  const vatCalc12 = calculateVAT(100, '12%')
  console.log('12% VAT calculation:', vatCalc12)
  
  // Test 25% VAT calculation
  const vatCalc25 = calculateVAT(100, '25%')
  console.log('25% VAT calculation:', vatCalc25)
  
  // Test 0% VAT calculation
  const vatCalc0 = calculateVAT(100, '0%')
  console.log('0% VAT calculation:', vatCalc0)
  
  // Test currency formatting
  const formatted = formatSwedishCurrency(123.45)
  console.log('Currency formatting:', formatted)
  
  return {
    vat12: vatCalc12.vatAmount === 12 && vatCalc12.bruttoAmount === 112,
    vat25: vatCalc25.vatAmount === 25 && vatCalc25.bruttoAmount === 125,
    vat0: vatCalc0.vatAmount === 0 && vatCalc0.bruttoAmount === 100,
    formatting: formatted.includes('123,45')
  }
}

/**
 * Test utility functions
 */
export const testUtilities = () => {
  console.log('Testing utility functions...')
  
  // Test dish number generation
  const existingNumbers = ['001', '002', '005']
  const newNumber = generateDishNumber(existingNumbers)
  console.log('Generated dish number:', newNumber)
  
  // Test sorting
  const dishes = [
    { ...testDish, id: 'dish-1', sortIndex: 2, categoryId: 'cat-1' },
    { ...testDish, id: 'dish-2', sortIndex: 1, categoryId: 'cat-1' },
    { ...testDish, id: 'dish-3', sortIndex: 0, categoryId: 'cat-2' }
  ] as Dish[]
  
  const categories = [
    { ...testCategory, id: 'cat-2', sortIndex: 0 },
    { ...testCategory, id: 'cat-1', sortIndex: 1 }
  ] as Category[]
  
  const sortedDishes = sortDishesByCategory(dishes, categories)
  console.log('Sorted dishes:', sortedDishes.map(d => ({ id: d.id, categoryId: d.categoryId, sortIndex: d.sortIndex })))
  
  return {
    numberGeneration: newNumber === '003',
    sorting: sortedDishes[0].categoryId === 'cat-2' && sortedDishes[1].categoryId === 'cat-1'
  }
}

/**
 * Test Redux store
 */
export const testReduxStore = () => {
  console.log('Testing Redux store...')
  
  try {
    const state = store.getState()
    console.log('Initial state:', {
      menuLoading: state.menu.dishes.loading,
      ingredientsLoading: state.ingredients.ingredients.loading,
      categoriesLoading: state.categories.categories.loading
    })
    
    return {
      storeInitialized: true,
      hasMenuState: !!state.menu,
      hasIngredientsState: !!state.ingredients,
      hasCategoriesState: !!state.categories
    }
  } catch (error) {
    console.error('Redux store test failed:', error)
    return {
      storeInitialized: false,
      hasMenuState: false,
      hasIngredientsState: false,
      hasCategoriesState: false
    }
  }
}

/**
 * Run all tests
 */
export const runAllTests = () => {
  console.log('=== Menu Management System Tests ===')
  
  const validationResults = testValidation()
  const vatResults = testVATCalculations()
  const utilityResults = testUtilities()
  const storeResults = testReduxStore()
  
  const allResults = {
    validation: validationResults,
    vat: vatResults,
    utilities: utilityResults,
    store: storeResults
  }
  
  console.log('\n=== Test Results Summary ===')
  console.log('Validation tests:', Object.values(validationResults).every(Boolean) ? 'PASS' : 'FAIL')
  console.log('VAT calculation tests:', Object.values(vatResults).every(Boolean) ? 'PASS' : 'FAIL')
  console.log('Utility function tests:', Object.values(utilityResults).every(Boolean) ? 'PASS' : 'FAIL')
  console.log('Redux store tests:', Object.values(storeResults).every(Boolean) ? 'PASS' : 'FAIL')
  
  const overallSuccess = Object.values(allResults).every(category => 
    Object.values(category).every(Boolean)
  )
  
  console.log('\nOverall result:', overallSuccess ? 'ALL TESTS PASS' : 'SOME TESTS FAILED')
  
  return {
    success: overallSuccess,
    results: allResults
  }
}

// Export for use in other files
export default {
  testValidation,
  testVATCalculations,
  testUtilities,
  testReduxStore,
  runAllTests
}