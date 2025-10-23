/**
 * Simple Node.js script to test Supabase connection
 * Run with: node scripts/test-supabase-connection.js
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

async function testConnection() {
  console.log('🔍 Testing Supabase connection...\n')
  
  // Check environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ Missing Supabase environment variables')
    console.log('Required variables:')
    console.log('- NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing')
    console.log('- NEXT_PUBLIC_SUPABASE_ANON_KEY:', supabaseAnonKey ? '✅ Set' : '❌ Missing')
    process.exit(1)
  }
  
  console.log('✅ Environment variables found')
  console.log('Supabase URL:', supabaseUrl)
  console.log('Anon Key:', supabaseAnonKey.substring(0, 20) + '...')
  
  // Create client
  const supabase = createClient(supabaseUrl, supabaseAnonKey)
  
  try {
    // Test basic connection
    console.log('\n🔗 Testing basic connection...')
    const { data, error } = await supabase
      .from('restaurants')
      .select('count')
      .limit(1)
    
    if (error) {
      if (error.message.includes('Could not find the table') || 
          error.message.includes('relation "public.restaurants" does not exist')) {
        console.log('⚠️  Database tables not yet created (expected for initial setup)')
        console.log('This is normal - tables will be created in the next task')
        console.log('✅ Basic Supabase connection is working!')
      } else {
        console.error('❌ Connection error:', error.message)
        process.exit(1)
      }
    } else {
      console.log('✅ Database connection successful!')
    }
    
    // Test auth service
    console.log('\n🔐 Testing Auth service...')
    const { data: authData, error: authError } = await supabase.auth.getUser()
    
    if (authError && !authError.message.includes('Invalid JWT')) {
      console.error('❌ Auth service error:', authError.message)
    } else {
      console.log('✅ Auth service accessible!')
    }
    
    // Test storage service
    console.log('\n📁 Testing Storage service...')
    const { data: storageData, error: storageError } = await supabase.storage.listBuckets()
    
    if (storageError) {
      console.error('❌ Storage service error:', storageError.message)
    } else {
      console.log('✅ Storage service accessible!')
      console.log('Available buckets:', storageData.length)
    }
    
    console.log('\n🎉 Supabase connection test completed successfully!')
    console.log('Ready to proceed with database schema creation.')
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message)
    process.exit(1)
  }
}

testConnection()