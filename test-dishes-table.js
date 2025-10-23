/**
 * Simple test runner for DishesTable component
 * Validates basic functionality without full test framework
 */

const { DISH_CATEGORIES } = require('./components/admin/menu-management/DishesTable')

// Test data validation
function testDishCategories() {
  console.log('Testing DISH_CATEGORIES...')
  
  // Check that all required categories are present
  const requiredCategories = [
    'dagens-lunch',
    'dagens-pizza', 
    'bygg-din-egna-pizza',
    'vara-pizzor',
    'pizzor-nattmeny'
  ]
  
  const categoryIds = DISH_CATEGORIES.map(cat => cat.id)
  
  for (const required of requiredCategories) {
    if (!categoryIds.includes(required)) {
      throw new Error(`Missing required category: ${required}`)
    }
  }
  
  // Check that categories have proper Swedish names
  const expectedNames = {
    'dagens-lunch': 'Dagens Lunch',
    'dagens-pizza': 'Dagens Pizza',
    'bygg-din-egna-pizza': 'Bygg din egna pizza',
    'vara-pizzor': 'Våra Pizzor',
    'pizzor-nattmeny': 'Pizzor (Nattmeny)'
  }
  
  for (const category of DISH_CATEGORIES) {
    if (expectedNames[category.id] !== category.name) {
      throw new Error(`Category name mismatch for ${category.id}: expected ${expectedNames[category.id]}, got ${category.name}`)
    }
  }
  
  // Check sort indices are sequential
  const sortIndices = DISH_CATEGORIES.map(cat => cat.sortIndex).sort((a, b) => a - b)
  for (let i = 0; i < sortIndices.length; i++) {
    if (sortIndices[i] !== i + 1) {
      throw new Error(`Sort indices should be sequential starting from 1, found gap at ${i + 1}`)
    }
  }
  
  console.log('✓ DISH_CATEGORIES validation passed')
}

// Test component structure
function testComponentStructure() {
  console.log('Testing component structure...')
  
  // Check that the component file exists and can be imported
  try {
    const DishesTableModule = require('./components/admin/menu-management/DishesTable')
    
    if (!DishesTableModule.DishesTable) {
      throw new Error('DishesTable component not exported')
    }
    
    if (!DishesTableModule.DISH_CATEGORIES) {
      throw new Error('DISH_CATEGORIES not exported')
    }
    
    console.log('✓ Component structure validation passed')
  } catch (error) {
    throw new Error(`Component structure validation failed: ${error.message}`)
  }
}

// Test Swedish compliance
function testSwedishCompliance() {
  console.log('Testing Swedish compliance...')
  
  // Check that all category names are in Swedish
  const swedishTerms = [
    'Dagens Lunch',
    'Dagens Pizza', 
    'Bygg din egna pizza',
    'Våra Pizzor',
    'Pizzor (Nattmeny)'
  ]
  
  for (const category of DISH_CATEGORIES) {
    if (!swedishTerms.includes(category.name)) {
      throw new Error(`Category name "${category.name}" is not in expected Swedish terms`)
    }
  }
  
  console.log('✓ Swedish compliance validation passed')
}

// Run all tests
function runTests() {
  console.log('Running DishesTable component tests...\n')
  
  try {
    testDishCategories()
    testComponentStructure()
    testSwedishCompliance()
    
    console.log('\n✅ All tests passed!')
    console.log('DishesTable component is ready for integration')
  } catch (error) {
    console.error('\n❌ Test failed:', error.message)
    process.exit(1)
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests()
}

module.exports = { runTests }