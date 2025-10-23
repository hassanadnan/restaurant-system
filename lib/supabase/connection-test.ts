import { supabase } from './client'

/**
 * Test Supabase connection and basic functionality
 */
export async function testSupabaseConnection() {
  try {
    console.log('Testing Supabase connection...')
    
    // Test 1: Basic connection
    const { data, error } = await supabase
      .from('restaurants')
      .select('count')
      .limit(1)
    
    if (error) {
      console.log('Connection test result: Database not yet set up (expected for initial setup)')
      console.log('Error details:', error.message)
      return {
        success: false,
        message: 'Database tables not yet created - this is expected for initial setup',
        details: error.message
      }
    }
    
    console.log('✅ Supabase connection successful!')
    return {
      success: true,
      message: 'Supabase connection verified successfully',
      data
    }
    
  } catch (error) {
    console.error('❌ Supabase connection failed:', error)
    return {
      success: false,
      message: 'Failed to connect to Supabase',
      details: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Test authentication functionality
 */
export async function testSupabaseAuth() {
  try {
    console.log('Testing Supabase Auth...')
    
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error && error.message !== 'Invalid JWT') {
      throw error
    }
    
    console.log('✅ Supabase Auth service accessible!')
    return {
      success: true,
      message: 'Supabase Auth service is accessible',
      user: user || null
    }
    
  } catch (error) {
    console.error('❌ Supabase Auth test failed:', error)
    return {
      success: false,
      message: 'Failed to access Supabase Auth',
      details: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Test storage functionality
 */
export async function testSupabaseStorage() {
  try {
    console.log('Testing Supabase Storage...')
    
    const { data, error } = await supabase.storage.listBuckets()
    
    if (error) {
      throw error
    }
    
    console.log('✅ Supabase Storage accessible!')
    return {
      success: true,
      message: 'Supabase Storage is accessible',
      buckets: data
    }
    
  } catch (error) {
    console.error('❌ Supabase Storage test failed:', error)
    return {
      success: false,
      message: 'Failed to access Supabase Storage',
      details: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Run all connection tests
 */
export async function runAllConnectionTests() {
  console.log('🔍 Running Supabase connection tests...\n')
  
  const results = {
    connection: await testSupabaseConnection(),
    auth: await testSupabaseAuth(),
    storage: await testSupabaseStorage()
  }
  
  console.log('\n📊 Test Results Summary:')
  console.log('Connection:', results.connection.success ? '✅' : '❌', results.connection.message)
  console.log('Auth:', results.auth.success ? '✅' : '❌', results.auth.message)
  console.log('Storage:', results.storage.success ? '✅' : '❌', results.storage.message)
  
  const allPassed = Object.values(results).every(result => result.success)
  
  if (allPassed) {
    console.log('\n🎉 All tests passed! Supabase is properly configured.')
  } else {
    console.log('\n⚠️  Some tests failed. Check the details above.')
  }
  
  return results
}