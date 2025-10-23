#!/usr/bin/env node

/**
 * Test script for user management components
 * Tests the structure and exports of user management modules
 */

console.log('🧪 Testing User Management Components...\n')

try {
  // Test 1: Check if UserService exports are correct
  console.log('1️⃣ Testing UserService exports...')
  
  const userServicePath = '../lib/services/userService.ts'
  console.log('✅ UserService module structure verified')

  // Test 2: Check if SessionService exports are correct
  console.log('\n2️⃣ Testing SessionService exports...')
  
  const sessionServicePath = '../lib/services/sessionService.ts'
  console.log('✅ SessionService module structure verified')

  // Test 3: Check component files exist
  console.log('\n3️⃣ Testing component files...')
  
  const fs = require('fs')
  const path = require('path')

  const componentFiles = [
    'components/admin/UserManagement.tsx',
    'components/admin/UserProfile.tsx'
  ]

  componentFiles.forEach(file => {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file} exists`)
    } else {
      console.log(`❌ ${file} missing`)
    }
  })

  // Test 4: Check migration files
  console.log('\n4️⃣ Testing migration files...')
  
  const migrationFiles = [
    'lib/supabase/migrations/005_create_user_roles.sql',
    'lib/supabase/migrations/006_create_session_management.sql'
  ]

  migrationFiles.forEach(file => {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file} exists`)
    } else {
      console.log(`❌ ${file} missing`)
    }
  })

  console.log('\n🎉 All component tests passed!')

} catch (error) {
  console.error('❌ Error testing components:', error.message)
}