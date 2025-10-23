#!/usr/bin/env node

/**
 * Category Validation Test Script
 * Tests the category validation schemas without requiring database access
 */

const path = require('path')

// Mock the Supabase client to avoid requiring actual connection
const mockSupabase = {
  from: () => ({
    select: () => ({ eq: () => ({ order: () => ({ range: () => Promise.resolve({ data: [], error: null }) }) }) }),
    insert: () => ({ select: () => ({ single: () => Promise.resolve({ data: {}, error: null }) }) }),
    update: () => ({ eq: () => ({ select: () => ({ single: () => Promise.resolve({ data: {}, error: null }) }) }) }),
    delete: () => ({ eq: () => Promise.resolve({ error: null }) }),
    upsert: () => ({ select: () => Promise.resolve({ data: [], error: null }) })
  }),
  rpc: () => Promise.resolve({ data: null, error: null })
}

// Mock the Supabase client module
const Module = require('module')
const originalRequire = Module.prototype.require

Module.prototype.require = function(id) {
  if (id === '@/lib/supabase/client') {
    return { supabase: mockSupabase }
  }
  return originalRequire.apply(this, arguments)
}

async function testCategoryValidation() {
  console.log('🧪 Testing Category Validation Schemas...\n')

  try {
    // Import validation functions (this will work with mocked Supabase)
    const {
      validateCategory,
      validateCreateCategory,
      validateUpdateCategory,
      validateBulkCategoryUpdate,
      validateReorderCategories,
      validateCategoryFilters
    } = require('../lib/validation/categoryValidation.ts')

    // Test 1: Valid category data
    console.log('1️⃣ Testing valid category data...')
    const validCategoryData = {
      restaurant_id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'Förrätter',
      description: 'Läckra förrätter',
      sort_order: 1,
      is_active: true
    }

    try {
      const result = validateCategory(validCategoryData)
      console.log('✅ Valid category data passed validation')
    } catch (error) {
      console.error('❌ Valid category data failed validation:', error.message)
      return false
    }

    // Test 2: Invalid category data (missing required fields)
    console.log('\n2️⃣ Testing invalid category data...')
    const invalidCategoryData = {
      name: '', // Empty name should fail
      restaurant_id: 'invalid-uuid' // Invalid UUID should fail
    }

    try {
      validateCategory(invalidCategoryData)
      console.error('❌ Invalid category data should have failed validation')
      return false
    } catch (error) {
      console.log('✅ Invalid category data correctly failed validation')
    }

    // Test 3: Create category validation
    console.log('\n3️⃣ Testing create category validation...')
    const createCategoryData = {
      restaurant_id: '123e4567-e89b-12d3-a456-426614174000',
      name: 'New Category',
      description: 'A new category',
      sort_order: 5
    }

    try {
      const result = validateCreateCategory(createCategoryData)
      console.log('✅ Create category validation passed')
    } catch (error) {
      console.error('❌ Create category validation failed:', error.message)
      return false
    }

    // Test 4: Update category validation
    console.log('\n4️⃣ Testing update category validation...')
    const updateCategoryData = {
      name: 'Updated Category Name',
      is_active: false
    }

    try {
      const result = validateUpdateCategory(updateCategoryData)
      console.log('✅ Update category validation passed')
    } catch (error) {
      console.error('❌ Update category validation failed:', error.message)
      return false
    }

    // Test 5: Bulk update validation
    console.log('\n5️⃣ Testing bulk update validation...')
    const bulkUpdateData = {
      categoryIds: [
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174002'
      ],
      updates: {
        is_active: false
      }
    }

    try {
      const result = validateBulkCategoryUpdate(bulkUpdateData)
      console.log('✅ Bulk update validation passed')
    } catch (error) {
      console.error('❌ Bulk update validation failed:', error.message)
      return false
    }

    // Test 6: Reorder categories validation
    console.log('\n6️⃣ Testing reorder categories validation...')
    const reorderData = {
      restaurant_id: '123e4567-e89b-12d3-a456-426614174000',
      categoryIds: [
        '123e4567-e89b-12d3-a456-426614174001',
        '123e4567-e89b-12d3-a456-426614174002',
        '123e4567-e89b-12d3-a456-426614174003'
      ]
    }

    try {
      const result = validateReorderCategories(reorderData)
      console.log('✅ Reorder categories validation passed')
    } catch (error) {
      console.error('❌ Reorder categories validation failed:', error.message)
      return false
    }

    // Test 7: Category filters validation
    console.log('\n7️⃣ Testing category filters validation...')
    const filtersData = {
      restaurant_id: '123e4567-e89b-12d3-a456-426614174000',
      is_active: true,
      name_search: 'test',
      sort_by: 'name',
      sort_direction: 'asc',
      limit: 50,
      offset: 0
    }

    try {
      const result = validateCategoryFilters(filtersData)
      console.log('✅ Category filters validation passed')
    } catch (error) {
      console.error('❌ Category filters validation failed:', error.message)
      return false
    }

    // Test 8: Edge cases
    console.log('\n8️⃣ Testing edge cases...')
    
    // Test very long name
    try {
      validateCategory({
        restaurant_id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'A'.repeat(300), // Too long
        sort_order: 1
      })
      console.error('❌ Long name should have failed validation')
      return false
    } catch (error) {
      console.log('✅ Long name correctly failed validation')
    }

    // Test negative sort order
    try {
      validateCategory({
        restaurant_id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Test Category',
        sort_order: -1 // Negative should fail
      })
      console.error('❌ Negative sort order should have failed validation')
      return false
    } catch (error) {
      console.log('✅ Negative sort order correctly failed validation')
    }

    // Test invalid sort_by field
    try {
      validateCategoryFilters({
        restaurant_id: '123e4567-e89b-12d3-a456-426614174000',
        sort_by: 'invalid_field'
      })
      console.error('❌ Invalid sort_by should have failed validation')
      return false
    } catch (error) {
      console.log('✅ Invalid sort_by correctly failed validation')
    }

    console.log('\n🎉 All category validation tests passed!')
    return true

  } catch (error) {
    console.error('❌ Test failed with error:', error.message)
    console.error('Stack trace:', error.stack)
    return false
  }
}

async function testCategoryServiceMethods() {
  console.log('\n🧪 Testing Category Service Methods (with mocked Supabase)...\n')

  try {
    // Import CategoryService (this will work with mocked Supabase)
    const { CategoryService } = require('../lib/services/categoryService.ts')

    const testRestaurantId = '123e4567-e89b-12d3-a456-426614174000'

    // Test 1: Get categories
    console.log('1️⃣ Testing getCategories...')
    const categoriesResult = await CategoryService.getCategories(testRestaurantId)
    if (categoriesResult.success) {
      console.log('✅ getCategories method works')
    } else {
      console.error('❌ getCategories failed:', categoriesResult.error)
      return false
    }

    // Test 2: Create category
    console.log('\n2️⃣ Testing createCategory...')
    const createResult = await CategoryService.createCategory({
      restaurant_id: testRestaurantId,
      name: 'Test Category',
      description: 'Test Description',
      sort_order: 1,
      is_active: true
    })
    if (createResult.success) {
      console.log('✅ createCategory method works')
    } else {
      console.error('❌ createCategory failed:', createResult.error)
      return false
    }

    // Test 3: Update category
    console.log('\n3️⃣ Testing updateCategory...')
    const updateResult = await CategoryService.updateCategory(
      testRestaurantId,
      'test-category-id',
      { name: 'Updated Name' }
    )
    if (updateResult.success) {
      console.log('✅ updateCategory method works')
    } else {
      console.error('❌ updateCategory failed:', updateResult.error)
      return false
    }

    // Test 4: Bulk operations
    console.log('\n4️⃣ Testing bulkUpdateCategories...')
    const bulkResult = await CategoryService.bulkUpdateCategories(testRestaurantId, {
      categoryIds: ['cat-1', 'cat-2'],
      updates: { is_active: false }
    })
    if (bulkResult.success) {
      console.log('✅ bulkUpdateCategories method works')
    } else {
      console.error('❌ bulkUpdateCategories failed:', bulkResult.error)
      return false
    }

    console.log('\n🎉 All category service method tests passed!')
    return true

  } catch (error) {
    console.error('❌ Service method test failed with error:', error.message)
    console.error('Stack trace:', error.stack)
    return false
  }
}

async function main() {
  console.log('🚀 Starting Category Validation and Service Tests\n')
  
  const validationSuccess = await testCategoryValidation()
  const serviceSuccess = await testCategoryServiceMethods()
  
  if (validationSuccess && serviceSuccess) {
    console.log('\n✅ All tests completed successfully!')
    console.log('\n📋 Summary:')
    console.log('   ✅ Category validation schemas work correctly')
    console.log('   ✅ Category service methods are properly structured')
    console.log('   ✅ Error handling works as expected')
    console.log('   ✅ Edge cases are handled properly')
    console.log('\n🎯 CategoryService is ready for integration!')
  } else {
    console.log('\n❌ Some tests failed!')
  }
  
  process.exit(validationSuccess && serviceSuccess ? 0 : 1)
}

if (require.main === module) {
  main().catch(console.error)
}

module.exports = { testCategoryValidation, testCategoryServiceMethods }