#!/usr/bin/env node

/**
 * Test script for user management system
 * Tests user creation, profile management, role assignment, and session management
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase configuration')
  console.error('Please ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

async function testUserManagement() {
  console.log('🧪 Testing User Management System...\n')

  let testUserId = null
  let testRestaurantId = null

  try {
    // 1. Get or create a test restaurant
    console.log('1️⃣ Setting up test restaurant...')
    
    let { data: restaurants, error: restaurantError } = await supabase
      .from('restaurants')
      .select('id')
      .limit(1)

    if (restaurantError) {
      console.error('❌ Error fetching restaurants:', restaurantError.message)
      return
    }

    if (!restaurants || restaurants.length === 0) {
      // Create a test restaurant
      const { data: newRestaurant, error: createError } = await supabase
        .from('restaurants')
        .insert({
          name: 'Test Restaurant',
          address: 'Test Address 123',
          phone: '+46701234567',
          email: 'test@restaurant.com'
        })
        .select()
        .single()

      if (createError) {
        console.error('❌ Error creating test restaurant:', createError.message)
        return
      }

      testRestaurantId = newRestaurant.id
    } else {
      testRestaurantId = restaurants[0].id
    }

    console.log('✅ Test restaurant ready:', testRestaurantId)

    // 2. Test user creation
    console.log('\n2️⃣ Testing user creation...')
    
    const testEmail = `test-user-${Date.now()}@example.com`
    const testPassword = 'ExamplePass!23'

    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      user_metadata: {
        firstName: 'Test',
        lastName: 'User'
      },
      email_confirm: true
    })

    if (authError) {
      console.error('❌ Error creating auth user:', authError.message)
      return
    }

    testUserId = authUser.user.id
    console.log('✅ Auth user created:', testUserId)

    // 3. Create restaurant_users record
    console.log('\n3️⃣ Testing restaurant user association...')
    
    const { data: restaurantUser, error: restaurantUserError } = await supabase
      .from('restaurant_users')
      .insert({
        user_id: testUserId,
        restaurant_id: testRestaurantId,
        role: 'admin',
        is_active: true
      })
      .select()
      .single()

    if (restaurantUserError) {
      console.error('❌ Error creating restaurant user:', restaurantUserError.message)
      return
    }

    console.log('✅ Restaurant user association created')

    // 4. Test user profile retrieval
    console.log('\n4️⃣ Testing user profile retrieval...')
    
    const { data: userProfile, error: profileError } = await supabase
      .from('restaurant_users')
      .select(`
        id,
        role,
        is_active,
        created_at,
        updated_at,
        restaurant_id,
        user_id,
        auth_users:user_id (
          id,
          email,
          phone,
          raw_user_meta_data
        )
      `)
      .eq('user_id', testUserId)
      .single()

    if (profileError) {
      console.error('❌ Error fetching user profile:', profileError.message)
      return
    }

    console.log('✅ User profile retrieved:')
    console.log('   - Email:', userProfile.auth_users?.email)
    console.log('   - Role:', userProfile.role)
    console.log('   - Active:', userProfile.is_active)
    console.log('   - First Name:', userProfile.auth_users?.raw_user_meta_data?.firstName)
    console.log('   - Last Name:', userProfile.auth_users?.raw_user_meta_data?.lastName)

    // 5. Test role update
    console.log('\n5️⃣ Testing role update...')
    
    const { error: updateError } = await supabase
      .from('restaurant_users')
      .update({ role: 'manager' })
      .eq('user_id', testUserId)

    if (updateError) {
      console.error('❌ Error updating user role:', updateError.message)
      return
    }

    console.log('✅ User role updated to manager')

    // 6. Test user metadata update
    console.log('\n6️⃣ Testing user metadata update...')
    
    const { error: metadataError } = await supabase.auth.admin.updateUserById(testUserId, {
      user_metadata: {
        firstName: 'Updated',
        lastName: 'Name'
      }
    })

    if (metadataError) {
      console.error('❌ Error updating user metadata:', metadataError.message)
      return
    }

    console.log('✅ User metadata updated')

    // 7. Test session creation (simulate)
    console.log('\n7️⃣ Testing session management...')
    
    const sessionId = `test-session-${Date.now()}`
    const { data: session, error: sessionError } = await supabase
      .from('user_sessions')
      .insert({
        user_id: testUserId,
        session_id: sessionId,
        ip_address: '127.0.0.1',
        user_agent: 'Test User Agent',
        last_activity: new Date().toISOString(),
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        is_active: true
      })
      .select()
      .single()

    if (sessionError) {
      console.error('❌ Error creating session:', sessionError.message)
      return
    }

    console.log('✅ Session created:', session.session_id)

    // 8. Test session activity logging
    console.log('\n8️⃣ Testing session activity logging...')
    
    const { error: activityError } = await supabase
      .from('session_activities')
      .insert({
        session_id: sessionId,
        action: 'test_login',
        timestamp: new Date().toISOString(),
        ip_address: '127.0.0.1',
        user_agent: 'Test User Agent',
        metadata: { test: true }
      })

    if (activityError) {
      console.error('❌ Error logging session activity:', activityError.message)
      return
    }

    console.log('✅ Session activity logged')

    // 9. Test permission checking function
    console.log('\n9️⃣ Testing permission functions...')
    
    const { data: roleCheck, error: roleError } = await supabase
      .rpc('get_user_role', {
        user_uuid: testUserId,
        restaurant_uuid: testRestaurantId
      })

    if (roleError) {
      console.error('❌ Error checking user role:', roleError.message)
    } else {
      console.log('✅ User role function result:', roleCheck)
    }

    const { data: adminCheck, error: adminError } = await supabase
      .rpc('is_admin', {
        user_uuid: testUserId
      })

    if (adminError) {
      console.error('❌ Error checking admin status:', adminError.message)
    } else {
      console.log('✅ Admin check function result:', adminCheck)
    }

    // 10. Test user deactivation
    console.log('\n🔟 Testing user deactivation...')
    
    const { error: deactivateError } = await supabase
      .from('restaurant_users')
      .update({ is_active: false })
      .eq('user_id', testUserId)

    if (deactivateError) {
      console.error('❌ Error deactivating user:', deactivateError.message)
      return
    }

    console.log('✅ User deactivated')

    // 11. Test session cleanup
    console.log('\n1️⃣1️⃣ Testing session cleanup...')
    
    const { error: sessionCleanupError } = await supabase
      .from('user_sessions')
      .update({
        is_active: false,
        ended_at: new Date().toISOString()
      })
      .eq('session_id', sessionId)

    if (sessionCleanupError) {
      console.error('❌ Error cleaning up session:', sessionCleanupError.message)
      return
    }

    console.log('✅ Session cleaned up')

    console.log('\n🎉 All user management tests passed!')

  } catch (error) {
    console.error('❌ Unexpected error:', error.message)
  } finally {
    // Cleanup: Delete test user
    if (testUserId) {
      console.log('\n🧹 Cleaning up test data...')
      
      try {
        // Delete session activities
        await supabase
          .from('session_activities')
          .delete()
          .in('session_id', [`test-session-${testUserId}`])

        // Delete sessions
        await supabase
          .from('user_sessions')
          .delete()
          .eq('user_id', testUserId)

        // Delete restaurant user association
        await supabase
          .from('restaurant_users')
          .delete()
          .eq('user_id', testUserId)

        // Delete auth user
        await supabase.auth.admin.deleteUser(testUserId)

        console.log('✅ Test data cleaned up')
      } catch (cleanupError) {
        console.error('⚠️ Error during cleanup:', cleanupError.message)
      }
    }
  }
}

// Run the test
testUserManagement().catch(console.error)