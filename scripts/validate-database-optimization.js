#!/usr/bin/env node

/**
 * Database Optimization Validation Script
 * 
 * This script validates that all indexes, constraints, and performance optimizations
 * have been properly applied to the database.
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * Expected indexes that should exist after migration
 */
const expectedIndexes = [
  'idx_dishes_restaurant_category',
  'idx_dishes_restaurant_active',
  'idx_dishes_sort_index',
  'idx_dishes_number',
  'idx_dishes_available',
  'idx_dishes_active_available',
  'idx_orders_restaurant_status',
  'idx_orders_restaurant_created',
  'idx_orders_created_at',
  'idx_orders_order_number',
  'idx_orders_customer_phone',
  'idx_orders_scheduled_at',
  'idx_orders_active',
  'idx_orders_pending',
  'idx_order_items_order_id',
  'idx_order_items_dish_id',
  'idx_order_items_order_dish',
  'idx_categories_restaurant_sort',
  'idx_categories_restaurant_active',
  'idx_categories_active_sort',
  'idx_opening_hours_restaurant_day',
  'idx_opening_hours_service_type',
  'idx_restaurants_active',
  'idx_restaurants_email'
];

/**
 * Expected constraints that should exist after migration
 */
const expectedConstraints = [
  'chk_dishes_base_price_positive',
  'chk_dishes_vat_rate_valid',
  'chk_dishes_sort_index_non_negative',
  'chk_orders_amounts_positive',
  'chk_orders_total_calculation',
  'chk_order_items_quantity_positive',
  'chk_order_items_base_price_positive',
  'chk_order_items_line_total_calculation',
  'chk_categories_sort_order_non_negative',
  'chk_opening_hours_day_valid',
  'chk_opening_hours_times_valid',
  'uq_dishes_restaurant_number',
  'uq_orders_restaurant_number',
  'uq_opening_hours_restaurant_day_service'
];

/**
 * Expected triggers that should exist after migration
 */
const expectedTriggers = [
  'update_restaurants_updated_at',
  'update_categories_updated_at',
  'update_dishes_updated_at',
  'update_orders_updated_at',
  'update_opening_hours_updated_at'
];

/**
 * Check if all expected indexes exist
 */
async function validateIndexes() {
  console.log('🔍 Validating database indexes...');
  
  try {
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: `
        SELECT indexname 
        FROM pg_indexes 
        WHERE schemaname = 'public' 
        AND indexname LIKE 'idx_%'
        ORDER BY indexname;
      `
    });
    
    if (error) throw error;
    
    const existingIndexes = data.map(row => row.indexname);
    const missingIndexes = expectedIndexes.filter(idx => !existingIndexes.includes(idx));
    const extraIndexes = existingIndexes.filter(idx => !expectedIndexes.includes(idx));
    
    console.log(`📊 Found ${existingIndexes.length} indexes`);
    
    if (missingIndexes.length === 0) {
      console.log('✅ All expected indexes are present');
    } else {
      console.log(`❌ Missing indexes: ${missingIndexes.join(', ')}`);
    }
    
    if (extraIndexes.length > 0) {
      console.log(`ℹ️  Extra indexes found: ${extraIndexes.join(', ')}`);
    }
    
    return missingIndexes.length === 0;
  } catch (error) {
    console.error('❌ Failed to validate indexes:', error.message);
    return false;
  }
}

/**
 * Check if all expected constraints exist
 */
async function validateConstraints() {
  console.log('\n🔒 Validating database constraints...');
  
  try {
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: `
        SELECT conname as constraint_name, contype as constraint_type
        FROM pg_constraint 
        WHERE connamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
        AND conname LIKE 'chk_%' OR conname LIKE 'uq_%'
        ORDER BY conname;
      `
    });
    
    if (error) throw error;
    
    const existingConstraints = data.map(row => row.constraint_name);
    const missingConstraints = expectedConstraints.filter(con => !existingConstraints.includes(con));
    
    console.log(`📊 Found ${existingConstraints.length} custom constraints`);
    
    if (missingConstraints.length === 0) {
      console.log('✅ All expected constraints are present');
    } else {
      console.log(`❌ Missing constraints: ${missingConstraints.join(', ')}`);
    }
    
    return missingConstraints.length === 0;
  } catch (error) {
    console.error('❌ Failed to validate constraints:', error.message);
    return false;
  }
}

/**
 * Check if all expected triggers exist
 */
async function validateTriggers() {
  console.log('\n⚡ Validating database triggers...');
  
  try {
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: `
        SELECT trigger_name, event_object_table
        FROM information_schema.triggers 
        WHERE trigger_schema = 'public'
        AND trigger_name LIKE 'update_%_updated_at'
        ORDER BY trigger_name;
      `
    });
    
    if (error) throw error;
    
    const existingTriggers = data.map(row => row.trigger_name);
    const missingTriggers = expectedTriggers.filter(trig => !existingTriggers.includes(trig));
    
    console.log(`📊 Found ${existingTriggers.length} update triggers`);
    
    if (missingTriggers.length === 0) {
      console.log('✅ All expected triggers are present');
    } else {
      console.log(`❌ Missing triggers: ${missingTriggers.join(', ')}`);
    }
    
    return missingTriggers.length === 0;
  } catch (error) {
    console.error('❌ Failed to validate triggers:', error.message);
    return false;
  }
}

/**
 * Test constraint validation with sample data
 */
async function testConstraints() {
  console.log('\n🧪 Testing constraint validation...');
  
  const tests = [
    {
      name: 'Negative dish price',
      sql: `INSERT INTO dishes (restaurant_id, name, base_price, vat_code, vat_rate, stock_status, number) 
            VALUES ('00000000-0000-0000-0000-000000000000', 'Test Dish', -10.00, '25%', 0.25, 'available', 'TEST001')`,
      shouldFail: true
    },
    {
      name: 'Invalid VAT rate',
      sql: `INSERT INTO dishes (restaurant_id, name, base_price, vat_code, vat_rate, stock_status, number) 
            VALUES ('00000000-0000-0000-0000-000000000000', 'Test Dish', 10.00, '25%', 1.5, 'available', 'TEST002')`,
      shouldFail: true
    },
    {
      name: 'Invalid day of week',
      sql: `INSERT INTO opening_hours (restaurant_id, day_of_week, service_type) 
            VALUES ('00000000-0000-0000-0000-000000000000', 8, 'pickup')`,
      shouldFail: true
    }
  ];
  
  let passedTests = 0;
  
  for (const test of tests) {
    try {
      const { error } = await supabase.rpc('exec_sql', { sql_query: test.sql });
      
      if (test.shouldFail && error) {
        console.log(`✅ ${test.name}: Correctly rejected`);
        passedTests++;
      } else if (!test.shouldFail && !error) {
        console.log(`✅ ${test.name}: Correctly accepted`);
        passedTests++;
      } else if (test.shouldFail && !error) {
        console.log(`❌ ${test.name}: Should have been rejected but was accepted`);
      } else {
        console.log(`❌ ${test.name}: Should have been accepted but was rejected`);
      }
    } catch (error) {
      if (test.shouldFail) {
        console.log(`✅ ${test.name}: Correctly rejected (${error.message})`);
        passedTests++;
      } else {
        console.log(`❌ ${test.name}: Unexpected error - ${error.message}`);
      }
    }
  }
  
  console.log(`📊 Constraint tests: ${passedTests}/${tests.length} passed`);
  return passedTests === tests.length;
}

/**
 * Check performance functions
 */
async function validateFunctions() {
  console.log('\n🔧 Validating performance functions...');
  
  const expectedFunctions = [
    'get_restaurant_stats',
    'get_popular_dishes',
    'update_updated_at_column'
  ];
  
  try {
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: `
        SELECT routine_name 
        FROM information_schema.routines 
        WHERE routine_schema = 'public' 
        AND routine_type = 'FUNCTION'
        AND routine_name IN ('${expectedFunctions.join("', '")}')
        ORDER BY routine_name;
      `
    });
    
    if (error) throw error;
    
    const existingFunctions = data.map(row => row.routine_name);
    const missingFunctions = expectedFunctions.filter(func => !existingFunctions.includes(func));
    
    console.log(`📊 Found ${existingFunctions.length}/${expectedFunctions.length} expected functions`);
    
    if (missingFunctions.length === 0) {
      console.log('✅ All expected functions are present');
    } else {
      console.log(`❌ Missing functions: ${missingFunctions.join(', ')}`);
    }
    
    return missingFunctions.length === 0;
  } catch (error) {
    console.error('❌ Failed to validate functions:', error.message);
    return false;
  }
}

/**
 * Main validation function
 */
async function runValidation() {
  console.log('🚀 Starting database optimization validation...\n');
  
  const results = {
    indexes: await validateIndexes(),
    constraints: await validateConstraints(),
    triggers: await validateTriggers(),
    constraintTests: await testConstraints(),
    functions: await validateFunctions()
  };
  
  const allPassed = Object.values(results).every(result => result === true);
  
  console.log('\n📋 Validation Summary:');
  console.log('======================');
  console.log(`Indexes:          ${results.indexes ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Constraints:      ${results.constraints ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Triggers:         ${results.triggers ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Constraint Tests: ${results.constraintTests ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Functions:        ${results.functions ? '✅ PASS' : '❌ FAIL'}`);
  console.log('======================');
  
  if (allPassed) {
    console.log('🎉 All database optimizations are properly configured!');
  } else {
    console.log('❌ Some database optimizations are missing or not working correctly.');
    console.log('💡 Run the migration script to apply missing optimizations.');
  }
  
  return allPassed;
}

// Run validation
runValidation()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('❌ Validation failed:', error.message);
    process.exit(1);
  });