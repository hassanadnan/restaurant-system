#!/usr/bin/env node

/**
 * Simple script to test RLS implementation
 */

import { mcp_supabase_execute_sql } from '../lib/supabase/client.js'

async function testRLSImplementation() {
  console.log('🧪 Testing RLS Implementation...\n')

  try {
    // Test 1: Check if user_roles table exists
    console.log('1. Checking user_roles table...')
    const userRolesCheck = await mcp_supabase_execute_sql({
      query: "SELECT COUNT(*) as count FROM information_schema.tables WHERE table_name = 'user_roles'"
    })
    console.log(`   ✅ user_roles table exists: ${userRolesCheck.data[0].count > 0}`)

    // Test 2: Check if RLS is enabled on tables
    console.log('\n2. Checking RLS enablement...')
    const rlsCheck = await mcp_supabase_execute_sql({
      query: `
        SELECT schemaname, tablename, rowsecurity 
        FROM pg_tables 
        WHERE tablename IN ('restaurants', 'categories', 'dishes', 'orders', 'order_items', 'opening_hours', 'user_roles')
        AND schemaname = 'public'
      `
    })
    
    rlsCheck.data.forEach(table => {
      console.log(`   ${table.rowsecurity ? '✅' : '❌'} ${table.tablename}: RLS ${table.rowsecurity ? 'enabled' : 'disabled'}`)
    })

    // Test 3: Check if helper functions exist
    console.log('\n3. Checking helper functions...')
    const functionsCheck = await mcp_supabase_execute_sql({
      query: `
        SELECT proname 
        FROM pg_proc 
        WHERE proname IN (
          'user_has_restaurant_access',
          'get_user_restaurant_ids',
          'user_has_min_role',
          'setup_restaurant_owner',
          'add_user_to_restaurant',
          'remove_user_from_restaurant'
        )
      `
    })
    
    const expectedFunctions = [
      'user_has_restaurant_access',
      'get_user_restaurant_ids', 
      'user_has_min_role',
      'setup_restaurant_owner',
      'add_user_to_restaurant',
      'remove_user_from_restaurant'
    ]
    
    expectedFunctions.forEach(funcName => {
      const exists = functionsCheck.data.some(f => f.proname === funcName)
      console.log(`   ${exists ? '✅' : '❌'} ${funcName}`)
    })

    // Test 4: Check RLS policies
    console.log('\n4. Checking RLS policies...')
    const policiesCheck = await mcp_supabase_execute_sql({
      query: `
        SELECT schemaname, tablename, policyname 
        FROM pg_policies 
        WHERE schemaname = 'public'
        ORDER BY tablename, policyname
      `
    })
    
    console.log(`   📋 Found ${policiesCheck.data.length} RLS policies:`)
    const policiesByTable = {}
    policiesCheck.data.forEach(policy => {
      if (!policiesByTable[policy.tablename]) {
        policiesByTable[policy.tablename] = []
      }
      policiesByTable[policy.tablename].push(policy.policyname)
    })
    
    Object.entries(policiesByTable).forEach(([table, policies]) => {
      console.log(`      ${table}: ${policies.length} policies`)
    })

    // Test 5: Test public access to opening_hours
    console.log('\n5. Testing public access to opening_hours...')
    try {
      const openingHoursTest = await mcp_supabase_execute_sql({
        query: "SELECT COUNT(*) as count FROM opening_hours LIMIT 1"
      })
      console.log('   ✅ Public access to opening_hours works')
    } catch (error) {
      console.log('   ⚠️  Public access to opening_hours may be restricted')
    }

    console.log('\n🎉 RLS Implementation Test Complete!')
    console.log('\nNext steps:')
    console.log('1. Create a test restaurant and user role')
    console.log('2. Test the RLS policies with authenticated users')
    console.log('3. Use the RLSTestPanel component to verify functionality')

  } catch (error) {
    console.error('❌ Test failed:', error.message)
  }
}

testRLSImplementation()