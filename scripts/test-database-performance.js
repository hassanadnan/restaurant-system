#!/usr/bin/env node

/**
 * Database Performance Testing Script
 * 
 * This script tests the performance impact of the database optimizations
 * by running common queries and measuring execution times.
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
 * Performance test queries that should benefit from indexes
 */
const performanceTests = [
  {
    name: 'Get active dishes by restaurant and category',
    sql: `
      SELECT d.*, c.name as category_name 
      FROM dishes d 
      LEFT JOIN categories c ON d.category_id = c.id 
      WHERE d.restaurant_id = $1 
      AND d.is_active = true 
      AND d.stock_status = 'available'
      ORDER BY d.sort_index;
    `,
    params: ['00000000-0000-0000-0000-000000000000'],
    expectedIndex: 'idx_dishes_active_available'
  },
  {
    name: 'Get recent orders by restaurant',
    sql: `
      SELECT o.*, COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.restaurant_id = $1
      AND o.created_at >= NOW() - INTERVAL '7 days'
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT 50;
    `,
    params: ['00000000-0000-0000-0000-000000000000'],
    expectedIndex: 'idx_orders_restaurant_created'
  },
  {
    name: 'Get active orders for admin dashboard',
    sql: `
      SELECT o.*, COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.restaurant_id = $1
      AND o.status IN ('pending', 'preparing', 'ready')
      GROUP BY o.id
      ORDER BY o.created_at DESC;
    `,
    params: ['00000000-0000-0000-0000-000000000000'],
    expectedIndex: 'idx_orders_active'
  },
  {
    name: 'Get order details with items',
    sql: `
      SELECT o.*, 
             json_agg(
               json_build_object(
                 'id', oi.id,
                 'dish_name', oi.dish_name,
                 'quantity', oi.quantity,
                 'line_total', oi.line_total
               )
             ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.restaurant_id = $1
      AND o.order_number = $2
      GROUP BY o.id;
    `,
    params: ['00000000-0000-0000-0000-000000000000', 'ORD-001'],
    expectedIndex: 'idx_orders_order_number'
  },
  {
    name: 'Get opening hours for customer display',
    sql: `
      SELECT day_of_week, service_type, open_time, close_time, is_closed
      FROM opening_hours
      WHERE restaurant_id = $1
      ORDER BY day_of_week, service_type;
    `,
    params: ['00000000-0000-0000-0000-000000000000'],
    expectedIndex: 'idx_opening_hours_restaurant_day'
  }
];

/**
 * Execute a query and measure performance
 */
async function measureQueryPerformance(test) {
  const startTime = process.hrtime.bigint();
  
  try {
    // Use EXPLAIN ANALYZE to get query execution plan
    const explainSql = `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${test.sql}`;
    
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: explainSql.replace(/\$\d+/g, (match, offset) => {
        const paramIndex = parseInt(match.substring(1)) - 1;
        return `'${test.params[paramIndex]}'`;
      })
    });
    
    if (error) throw error;
    
    const endTime = process.hrtime.bigint();
    const executionTimeMs = Number(endTime - startTime) / 1000000;
    
    const plan = data[0]['QUERY PLAN'][0];
    const actualTime = plan['Execution Time'];
    const planningTime = plan['Planning Time'];
    
    return {
      success: true,
      executionTime: executionTimeMs,
      actualTime,
      planningTime,
      plan: plan['Plan']
    };
  } catch (error) {
    const endTime = process.hrtime.bigint();
    const executionTimeMs = Number(endTime - startTime) / 1000000;
    
    return {
      success: false,
      executionTime: executionTimeMs,
      error: error.message
    };
  }
}

/**
 * Check if query is using expected index
 */
function isUsingExpectedIndex(plan, expectedIndex) {
  function searchPlan(node) {
    if (node['Index Name'] === expectedIndex) {
      return true;
    }
    
    if (node['Plans']) {
      return node['Plans'].some(childPlan => searchPlan(childPlan));
    }
    
    return false;
  }
  
  return searchPlan(plan);
}

/**
 * Create sample data for testing
 */
async function createSampleData() {
  console.log('📝 Creating sample data for performance testing...');
  
  const sampleRestaurantId = '00000000-0000-0000-0000-000000000000';
  
  try {
    // Create sample restaurant
    await supabase.rpc('exec_sql', {
      sql_query: `
        INSERT INTO restaurants (id, name, address, phone, email) 
        VALUES ('${sampleRestaurantId}', 'Test Restaurant', 'Test Address', '+46701234567', 'test@restaurant.com')
        ON CONFLICT (id) DO NOTHING;
      `
    });
    
    // Create sample categories
    await supabase.rpc('exec_sql', {
      sql_query: `
        INSERT INTO categories (id, restaurant_id, name, sort_order) 
        VALUES 
          ('11111111-1111-1111-1111-111111111111', '${sampleRestaurantId}', 'Appetizers', 1),
          ('22222222-2222-2222-2222-222222222222', '${sampleRestaurantId}', 'Main Courses', 2)
        ON CONFLICT (id) DO NOTHING;
      `
    });
    
    // Create sample dishes
    for (let i = 1; i <= 20; i++) {
      await supabase.rpc('exec_sql', {
        sql_query: `
          INSERT INTO dishes (restaurant_id, category_id, number, name, base_price, vat_code, vat_rate, stock_status, sort_index) 
          VALUES (
            '${sampleRestaurantId}', 
            '${i <= 10 ? '11111111-1111-1111-1111-111111111111' : '22222222-2222-2222-2222-222222222222'}',
            'DISH${i.toString().padStart(3, '0')}',
            'Test Dish ${i}',
            ${(Math.random() * 200 + 50).toFixed(2)},
            '25%',
            0.25,
            '${Math.random() > 0.1 ? 'available' : 'unavailable'}',
            ${i}
          )
          ON CONFLICT (restaurant_id, number) DO NOTHING;
        `
      });
    }
    
    // Create sample orders
    for (let i = 1; i <= 10; i++) {
      const orderId = `order-${i.toString().padStart(3, '0')}`;
      const orderNumber = `ORD-${i.toString().padStart(3, '0')}`;
      
      await supabase.rpc('exec_sql', {
        sql_query: `
          INSERT INTO orders (id, restaurant_id, order_number, customer_name, customer_phone, order_type, status, subtotal, tax_amount, total_amount) 
          VALUES (
            '${orderId}',
            '${sampleRestaurantId}',
            '${orderNumber}',
            'Test Customer ${i}',
            '+4670123456${i}',
            '${Math.random() > 0.5 ? 'pickup' : 'delivery'}',
            '${['pending', 'preparing', 'ready', 'completed'][Math.floor(Math.random() * 4)]}',
            ${(Math.random() * 300 + 100).toFixed(2)},
            ${(Math.random() * 75 + 25).toFixed(2)},
            ${(Math.random() * 375 + 125).toFixed(2)}
          )
          ON CONFLICT (restaurant_id, order_number) DO NOTHING;
        `
      });
    }
    
    // Create sample opening hours
    for (let day = 0; day < 7; day++) {
      for (const serviceType of ['pickup', 'delivery']) {
        await supabase.rpc('exec_sql', {
          sql_query: `
            INSERT INTO opening_hours (restaurant_id, day_of_week, service_type, open_time, close_time) 
            VALUES ('${sampleRestaurantId}', ${day}, '${serviceType}', '10:00', '22:00')
            ON CONFLICT (restaurant_id, day_of_week, service_type) DO NOTHING;
          `
        });
      }
    }
    
    console.log('✅ Sample data created successfully');
  } catch (error) {
    console.error('❌ Failed to create sample data:', error.message);
    throw error;
  }
}

/**
 * Run performance tests
 */
async function runPerformanceTests() {
  console.log('🚀 Starting database performance tests...\n');
  
  // Create sample data first
  await createSampleData();
  
  console.log('⚡ Running performance tests...\n');
  
  const results = [];
  
  for (const test of performanceTests) {
    console.log(`🔍 Testing: ${test.name}`);
    
    const result = await measureQueryPerformance(test);
    
    if (result.success) {
      const usingExpectedIndex = test.expectedIndex ? 
        isUsingExpectedIndex(result.plan, test.expectedIndex) : true;
      
      console.log(`   ⏱️  Execution time: ${result.actualTime.toFixed(2)}ms`);
      console.log(`   📊 Planning time: ${result.planningTime.toFixed(2)}ms`);
      
      if (test.expectedIndex) {
        console.log(`   📇 Expected index: ${test.expectedIndex}`);
        console.log(`   ${usingExpectedIndex ? '✅' : '❌'} Index usage: ${usingExpectedIndex ? 'USED' : 'NOT USED'}`);
      }
      
      results.push({
        name: test.name,
        success: true,
        executionTime: result.actualTime,
        planningTime: result.planningTime,
        indexUsed: usingExpectedIndex,
        expectedIndex: test.expectedIndex
      });
    } else {
      console.log(`   ❌ Query failed: ${result.error}`);
      results.push({
        name: test.name,
        success: false,
        error: result.error
      });
    }
    
    console.log('');
  }
  
  // Summary
  console.log('📋 Performance Test Summary:');
  console.log('============================');
  
  const successfulTests = results.filter(r => r.success);
  const averageExecutionTime = successfulTests.reduce((sum, r) => sum + r.executionTime, 0) / successfulTests.length;
  const indexUsageCount = successfulTests.filter(r => r.indexUsed).length;
  
  console.log(`Total tests: ${results.length}`);
  console.log(`Successful: ${successfulTests.length}`);
  console.log(`Failed: ${results.length - successfulTests.length}`);
  console.log(`Average execution time: ${averageExecutionTime.toFixed(2)}ms`);
  console.log(`Index usage: ${indexUsageCount}/${successfulTests.filter(r => r.expectedIndex).length} expected indexes used`);
  
  const allTestsPassed = results.every(r => r.success);
  const goodIndexUsage = indexUsageCount >= successfulTests.filter(r => r.expectedIndex).length * 0.8;
  
  if (allTestsPassed && goodIndexUsage) {
    console.log('\n🎉 All performance tests passed with good index usage!');
  } else if (allTestsPassed) {
    console.log('\n⚠️  All tests passed but some indexes may not be used optimally.');
  } else {
    console.log('\n❌ Some performance tests failed.');
  }
  
  return allTestsPassed && goodIndexUsage;
}

// Run performance tests
runPerformanceTests()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('❌ Performance testing failed:', error.message);
    process.exit(1);
  });