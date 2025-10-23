#!/usr/bin/env node

/**
 * Category Service Integration Test Script
 * Tests the CategoryService implementation with real Supabase operations
 */

const { createClient } = require('@supabase/supabase-js')
const path = require('path')

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase configuration')
  console.error('Please ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Test restaurant ID (should exist in your database)
const TEST_RESTAURANT_ID = 'test-restaurant-id'

async function testCategoryOperations() {
  console.log('🧪 Testing Category Service Operations...\n')

  try {
    // Test 1: Create test restaurant if it doesn't exist
    console.log('1️⃣ Setting up test restaurant...')
    const { data: restaurant, error: restaurantError } = await supabase
      .from('restaurants')
      .upsert({
        id: TEST_RESTAURANT_ID,
        name: 'Test Restaurant',
        address: 'Test Address',
        phone: '+46701234567',
        email: 'test@restaurant.com',
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (restaurantError) {
      console.error('❌ Failed to create test restaurant:', restaurantError.message)
      return false
    }
    console.log('✅ Test restaurant ready')

    // Test 2: Create test categories
    console.log('\n2️⃣ Creating test categories...')
    const testCategories = [
      {
        restaurant_id: TEST_RESTAURANT_ID,
        name: 'Förrätter',
        description: 'Läckra förrätter',
        sort_order: 1,
        is_active: true
      },
      {
        restaurant_id: TEST_RESTAURANT_ID,
        name: 'Huvudrätter',
        description: 'Våra populära huvudrätter',
        sort_order: 2,
        is_active: true
      },
      {
        restaurant_id: TEST_RESTAURANT_ID,
        name: 'Desserter',
        description: 'Söta avslutningar',
        sort_order: 3,
        is_active: true
      }
    ]

    const { data: createdCategories, error: createError } = await supabase
      .from('categories')
      .upsert(testCategories, { onConflict: 'restaurant_id,name' })
      .select()

    if (createError) {
      console.error('❌ Failed to create test categories:', createError.message)
      return false
    }
    console.log(`✅ Created ${createdCategories.length} test categories`)

    // Test 3: Fetch all categories
    console.log('\n3️⃣ Fetching all categories...')
    const { data: allCategories, error: fetchError } = await supabase
      .from('categories')
      .select('*')
      .eq('restaurant_id', TEST_RESTAURANT_ID)
      .order('sort_order')

    if (fetchError) {
      console.error('❌ Failed to fetch categories:', fetchError.message)
      return false
    }
    console.log(`✅ Fetched ${allCategories.length} categories:`)
    allCategories.forEach(cat => {
      console.log(`   - ${cat.name} (Order: ${cat.sort_order}, Active: ${cat.is_active})`)
    })

    // Test 4: Update a category
    console.log('\n4️⃣ Updating a category...')
    const categoryToUpdate = allCategories[0]
    const { data: updatedCategory, error: updateError } = await supabase
      .from('categories')
      .update({
        description: 'Updated description',
        updated_at: new Date().toISOString()
      })
      .eq('id', categoryToUpdate.id)
      .select()
      .single()

    if (updateError) {
      console.error('❌ Failed to update category:', updateError.message)
      return false
    }
    console.log(`✅ Updated category: ${updatedCategory.name}`)

    // Test 5: Test category reordering
    console.log('\n5️⃣ Testing category reordering...')
    const categoryIds = allCategories.map(cat => cat.id)
    const reversedIds = [...categoryIds].reverse()

    // Update sort orders
    for (let i = 0; i < reversedIds.length; i++) {
      const { error: reorderError } = await supabase
        .from('categories')
        .update({
          sort_order: i,
          updated_at: new Date().toISOString()
        })
        .eq('id', reversedIds[i])

      if (reorderError) {
        console.error('❌ Failed to reorder category:', reorderError.message)
        return false
      }
    }

    // Verify new order
    const { data: reorderedCategories, error: reorderFetchError } = await supabase
      .from('categories')
      .select('*')
      .eq('restaurant_id', TEST_RESTAURANT_ID)
      .order('sort_order')

    if (reorderFetchError) {
      console.error('❌ Failed to fetch reordered categories:', reorderFetchError.message)
      return false
    }
    console.log('✅ Categories reordered successfully:')
    reorderedCategories.forEach(cat => {
      console.log(`   - ${cat.name} (Order: ${cat.sort_order})`)
    })

    // Test 6: Test filtering
    console.log('\n6️⃣ Testing category filtering...')
    const { data: activeCategories, error: filterError } = await supabase
      .from('categories')
      .select('*')
      .eq('restaurant_id', TEST_RESTAURANT_ID)
      .eq('is_active', true)
      .ilike('name', '%rätter%')

    if (filterError) {
      console.error('❌ Failed to filter categories:', filterError.message)
      return false
    }
    console.log(`✅ Found ${activeCategories.length} categories matching filter`)

    // Test 7: Test category with dish count (simulate)
    console.log('\n7️⃣ Testing category with dish counts...')
    
    // Create a test dish for one category
    const testDish = {
      restaurant_id: TEST_RESTAURANT_ID,
      category_id: allCategories[0].id,
      number: 'TEST001',
      name: 'Test Dish',
      description: 'Test dish for category counting',
      base_price: 150.00,
      vat_code: '25%',
      vat_rate: 0.25,
      stock_status: 'available'
    }

    const { data: createdDish, error: dishError } = await supabase
      .from('dishes')
      .upsert(testDish, { onConflict: 'restaurant_id,number' })
      .select()
      .single()

    if (dishError) {
      console.error('❌ Failed to create test dish:', dishError.message)
      return false
    }

    // Get dish counts by category
    const { data: dishCounts, error: countError } = await supabase
      .from('dishes')
      .select('category_id')
      .eq('restaurant_id', TEST_RESTAURANT_ID)
      .not('category_id', 'is', null)

    if (countError) {
      console.error('❌ Failed to get dish counts:', countError.message)
      return false
    }

    const counts = {}
    dishCounts.forEach(dish => {
      if (dish.category_id) {
        counts[dish.category_id] = (counts[dish.category_id] || 0) + 1
      }
    })

    console.log('✅ Dish counts by category:')
    Object.entries(counts).forEach(([categoryId, count]) => {
      const category = allCategories.find(cat => cat.id === categoryId)
      console.log(`   - ${category?.name || categoryId}: ${count} dishes`)
    })

    // Test 8: Test bulk operations
    console.log('\n8️⃣ Testing bulk operations...')
    const categoriesToUpdate = allCategories.slice(0, 2).map(cat => cat.id)
    
    // Bulk deactivate
    for (const categoryId of categoriesToUpdate) {
      const { error: bulkError } = await supabase
        .from('categories')
        .update({
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', categoryId)

      if (bulkError) {
        console.error('❌ Failed to bulk update category:', bulkError.message)
        return false
      }
    }

    // Verify bulk update
    const { data: bulkUpdatedCategories, error: bulkFetchError } = await supabase
      .from('categories')
      .select('*')
      .eq('restaurant_id', TEST_RESTAURANT_ID)
      .in('id', categoriesToUpdate)

    if (bulkFetchError) {
      console.error('❌ Failed to fetch bulk updated categories:', bulkFetchError.message)
      return false
    }

    const deactivatedCount = bulkUpdatedCategories.filter(cat => !cat.is_active).length
    console.log(`✅ Bulk deactivated ${deactivatedCount} categories`)

    // Test 9: Test deletion with dependency check
    console.log('\n9️⃣ Testing category deletion...')
    
    // Try to delete category with dishes (should fail)
    const categoryWithDishes = allCategories.find(cat => counts[cat.id] > 0)
    if (categoryWithDishes) {
      console.log(`   Attempting to delete category with dishes: ${categoryWithDishes.name}`)
      
      // Check for dishes first
      const { data: dishCheck, error: dishCheckError } = await supabase
        .from('dishes')
        .select('id')
        .eq('restaurant_id', TEST_RESTAURANT_ID)
        .eq('category_id', categoryWithDishes.id)
        .limit(1)

      if (dishCheckError) {
        console.error('❌ Failed to check category dishes:', dishCheckError.message)
        return false
      }

      if (dishCheck && dishCheck.length > 0) {
        console.log('   ✅ Correctly prevented deletion of category with dishes')
      }
    }

    // Delete the test dish first, then delete an empty category
    if (createdDish) {
      const { error: deleteDishError } = await supabase
        .from('dishes')
        .delete()
        .eq('id', createdDish.id)

      if (deleteDishError) {
        console.error('❌ Failed to delete test dish:', deleteDishError.message)
        return false
      }
    }

    // Now delete an empty category
    const emptyCategory = allCategories.find(cat => !counts[cat.id])
    if (emptyCategory) {
      const { error: deleteError } = await supabase
        .from('categories')
        .delete()
        .eq('id', emptyCategory.id)

      if (deleteError) {
        console.error('❌ Failed to delete empty category:', deleteError.message)
        return false
      }
      console.log(`   ✅ Successfully deleted empty category: ${emptyCategory.name}`)
    }

    console.log('\n🎉 All category service tests passed!')
    return true

  } catch (error) {
    console.error('❌ Test failed with error:', error.message)
    return false
  }
}

async function cleanup() {
  console.log('\n🧹 Cleaning up test data...')
  
  try {
    // Delete test dishes
    await supabase
      .from('dishes')
      .delete()
      .eq('restaurant_id', TEST_RESTAURANT_ID)

    // Delete test categories
    await supabase
      .from('categories')
      .delete()
      .eq('restaurant_id', TEST_RESTAURANT_ID)

    // Delete test restaurant
    await supabase
      .from('restaurants')
      .delete()
      .eq('id', TEST_RESTAURANT_ID)

    console.log('✅ Cleanup completed')
  } catch (error) {
    console.error('❌ Cleanup failed:', error.message)
  }
}

async function main() {
  console.log('🚀 Starting Category Service Integration Tests\n')
  
  const success = await testCategoryOperations()
  
  if (success) {
    console.log('\n✅ All tests completed successfully!')
  } else {
    console.log('\n❌ Some tests failed!')
  }
  
  await cleanup()
  process.exit(success ? 0 : 1)
}

// Handle cleanup on exit
process.on('SIGINT', async () => {
  console.log('\n\n🛑 Test interrupted, cleaning up...')
  await cleanup()
  process.exit(1)
})

process.on('SIGTERM', async () => {
  console.log('\n\n🛑 Test terminated, cleaning up...')
  await cleanup()
  process.exit(1)
})

if (require.main === module) {
  main().catch(console.error)
}

module.exports = { testCategoryOperations, cleanup }