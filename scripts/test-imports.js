/**
 * Test that Supabase client can be imported without errors
 */

console.log('Testing Supabase imports...')

try {
  // Test CommonJS import
  const { createClient } = require('@supabase/supabase-js')
  console.log('✅ @supabase/supabase-js imported successfully')
  
  // Test that we can create a client
  const client = createClient('https://test.supabase.co', 'test-key')
  console.log('✅ Supabase client created successfully')
  
  console.log('🎉 All imports working correctly!')
  
} catch (error) {
  console.error('❌ Import error:', error.message)
  process.exit(1)
}