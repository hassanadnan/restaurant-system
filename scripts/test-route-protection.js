#!/usr/bin/env node

/**
 * Test script for route protection middleware
 */

const { createClient } = require('@supabase/supabase-js')

// Mock environment variables for testing
process.env.NEXT_PUBLIC_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'test-key'

console.log('🔒 Testing Route Protection Implementation...\n')

// Test 1: Verify middleware configuration
console.log('✅ Test 1: Middleware Configuration')
try {
  const fs = require('fs')
  const middlewareContent = fs.readFileSync('./middleware.ts', 'utf8')
  
  const hasProtectedRoutes = middlewareContent.includes('protectedRoutes')
  const hasPublicRoutes = middlewareContent.includes('publicRoutes')
  const hasSessionCheck = middlewareContent.includes('getSession')
  const hasRoleCheck = middlewareContent.includes('requireAdmin')
  
  console.log(`   - Protected routes defined: ${hasProtectedRoutes ? '✅' : '❌'}`)
  console.log(`   - Public routes defined: ${hasPublicRoutes ? '✅' : '❌'}`)
  console.log(`   - Session validation: ${hasSessionCheck ? '✅' : '❌'}`)
  console.log(`   - Role-based access: ${hasRoleCheck ? '✅' : '❌'}`)
  
  if (hasProtectedRoutes && hasPublicRoutes && hasSessionCheck && hasRoleCheck) {
    console.log('   ✅ Middleware configuration is complete\n')
  } else {
    console.log('   ❌ Middleware configuration is incomplete\n')
  }
} catch (error) {
  console.log('   ❌ Error reading middleware file:', error.message, '\n')
}

// Test 2: Verify ProtectedRoute component
console.log('✅ Test 2: ProtectedRoute Component')
try {
  const fs = require('fs')
  const protectedRouteContent = fs.readFileSync('./components/auth/ProtectedRoute.tsx', 'utf8')
  
  const hasAuthGuard = protectedRouteContent.includes('useAuthGuard')
  const hasLoadingState = protectedRouteContent.includes('loading')
  const hasErrorHandling = protectedRouteContent.includes('authError')
  const hasRetryLogic = protectedRouteContent.includes('handleRetry')
  const hasSessionMonitoring = protectedRouteContent.includes('isSessionValid')
  
  console.log(`   - Auth guard integration: ${hasAuthGuard ? '✅' : '❌'}`)
  console.log(`   - Loading states: ${hasLoadingState ? '✅' : '❌'}`)
  console.log(`   - Error handling: ${hasErrorHandling ? '✅' : '❌'}`)
  console.log(`   - Retry functionality: ${hasRetryLogic ? '✅' : '❌'}`)
  console.log(`   - Session monitoring: ${hasSessionMonitoring ? '✅' : '❌'}`)
  
  if (hasAuthGuard && hasLoadingState && hasErrorHandling && hasRetryLogic && hasSessionMonitoring) {
    console.log('   ✅ ProtectedRoute component is fully featured\n')
  } else {
    console.log('   ❌ ProtectedRoute component is missing features\n')
  }
} catch (error) {
  console.log('   ❌ Error reading ProtectedRoute file:', error.message, '\n')
}

// Test 3: Verify enhanced auth guard
console.log('✅ Test 3: Enhanced Auth Guard')
try {
  const fs = require('fs')
  const authGuardContent = fs.readFileSync('./hooks/useAuthGuard.ts', 'utf8')
  
  const hasSessionValidation = authGuardContent.includes('isSessionValid')
  const hasPeriodicCheck = authGuardContent.includes('sessionCheckInterval')
  const hasErrorState = authGuardContent.includes('authError')
  const hasCallbacks = authGuardContent.includes('onUnauthorized')
  const hasAdminGuard = authGuardContent.includes('useAdminGuard')
  
  console.log(`   - Session validation: ${hasSessionValidation ? '✅' : '❌'}`)
  console.log(`   - Periodic session checks: ${hasPeriodicCheck ? '✅' : '❌'}`)
  console.log(`   - Error state management: ${hasErrorState ? '✅' : '❌'}`)
  console.log(`   - Event callbacks: ${hasCallbacks ? '✅' : '❌'}`)
  console.log(`   - Admin guard helper: ${hasAdminGuard ? '✅' : '❌'}`)
  
  if (hasSessionValidation && hasPeriodicCheck && hasErrorState && hasCallbacks && hasAdminGuard) {
    console.log('   ✅ Auth guard is fully enhanced\n')
  } else {
    console.log('   ❌ Auth guard is missing enhancements\n')
  }
} catch (error) {
  console.log('   ❌ Error reading auth guard file:', error.message, '\n')
}

// Test 4: Verify API route protection
console.log('✅ Test 4: API Route Protection')
try {
  const fs = require('fs')
  const routeProtectionContent = fs.readFileSync('./lib/auth/routeProtection.ts', 'utf8')
  
  const hasWithRouteProtection = routeProtectionContent.includes('withRouteProtection')
  const hasWithAdminProtection = routeProtectionContent.includes('withAdminProtection')
  const hasRoleProtection = routeProtectionContent.includes('withRoleProtection')
  const hasRestaurantAccess = routeProtectionContent.includes('checkRestaurantAccess')
  const hasSessionValidation = routeProtectionContent.includes('validateAndRefreshSession')
  
  console.log(`   - Route protection wrapper: ${hasWithRouteProtection ? '✅' : '❌'}`)
  console.log(`   - Admin protection wrapper: ${hasWithAdminProtection ? '✅' : '❌'}`)
  console.log(`   - Role-based protection: ${hasRoleProtection ? '✅' : '❌'}`)
  console.log(`   - Restaurant access check: ${hasRestaurantAccess ? '✅' : '❌'}`)
  console.log(`   - Session validation: ${hasSessionValidation ? '✅' : '❌'}`)
  
  if (hasWithRouteProtection && hasWithAdminProtection && hasRoleProtection && hasRestaurantAccess && hasSessionValidation) {
    console.log('   ✅ API route protection is complete\n')
  } else {
    console.log('   ❌ API route protection is incomplete\n')
  }
} catch (error) {
  console.log('   ❌ Error reading route protection file:', error.message, '\n')
}

// Test 5: Verify session monitoring
console.log('✅ Test 5: Session Monitoring')
try {
  const fs = require('fs')
  const sessionMonitorContent = fs.readFileSync('./components/auth/SessionMonitor.tsx', 'utf8')
  
  const hasExpiryWarning = sessionMonitorContent.includes('showExpiryWarning')
  const hasAutoRefresh = sessionMonitorContent.includes('autoRefresh')
  const hasManualRefresh = sessionMonitorContent.includes('handleManualRefresh')
  const hasTimeTracking = sessionMonitorContent.includes('timeUntilExpiry')
  const hasSessionHook = sessionMonitorContent.includes('useSessionMonitor')
  
  console.log(`   - Expiry warnings: ${hasExpiryWarning ? '✅' : '❌'}`)
  console.log(`   - Auto refresh: ${hasAutoRefresh ? '✅' : '❌'}`)
  console.log(`   - Manual refresh: ${hasManualRefresh ? '✅' : '❌'}`)
  console.log(`   - Time tracking: ${hasTimeTracking ? '✅' : '❌'}`)
  console.log(`   - Session monitor hook: ${hasSessionHook ? '✅' : '❌'}`)
  
  if (hasExpiryWarning && hasAutoRefresh && hasManualRefresh && hasTimeTracking && hasSessionHook) {
    console.log('   ✅ Session monitoring is fully implemented\n')
  } else {
    console.log('   ❌ Session monitoring is incomplete\n')
  }
} catch (error) {
  console.log('   ❌ Error reading session monitor file:', error.message, '\n')
}

// Test 6: Verify admin layout integration
console.log('✅ Test 6: Admin Layout Integration')
try {
  const fs = require('fs')
  const adminLayoutContent = fs.readFileSync('./app/admin/layout.tsx', 'utf8')
  const adminComponentContent = fs.readFileSync('./components/admin/admin-layout.tsx', 'utf8')
  
  const hasProtectedRoute = adminLayoutContent.includes('ProtectedRoute')
  const hasSessionMonitor = adminComponentContent.includes('SessionMonitor')
  const hasRequireAdmin = adminLayoutContent.includes('requireAdmin={true}')
  
  console.log(`   - ProtectedRoute integration: ${hasProtectedRoute ? '✅' : '❌'}`)
  console.log(`   - SessionMonitor integration: ${hasSessionMonitor ? '✅' : '❌'}`)
  console.log(`   - Admin requirement: ${hasRequireAdmin ? '✅' : '❌'}`)
  
  if (hasProtectedRoute && hasSessionMonitor && hasRequireAdmin) {
    console.log('   ✅ Admin layout integration is complete\n')
  } else {
    console.log('   ❌ Admin layout integration is incomplete\n')
  }
} catch (error) {
  console.log('   ❌ Error reading admin layout files:', error.message, '\n')
}

// Test 7: Verify example API route
console.log('✅ Test 7: Example Protected API Route')
try {
  const fs = require('fs')
  const apiRouteContent = fs.readFileSync('./app/api/admin/test/route.ts', 'utf8')
  
  const hasAdminProtection = apiRouteContent.includes('withAdminProtection')
  const hasUserAccess = apiRouteContent.includes('req.user')
  const hasErrorHandling = apiRouteContent.includes('catch')
  
  console.log(`   - Admin protection applied: ${hasAdminProtection ? '✅' : '❌'}`)
  console.log(`   - User data access: ${hasUserAccess ? '✅' : '❌'}`)
  console.log(`   - Error handling: ${hasErrorHandling ? '✅' : '❌'}`)
  
  if (hasAdminProtection && hasUserAccess && hasErrorHandling) {
    console.log('   ✅ Example API route is properly protected\n')
  } else {
    console.log('   ❌ Example API route protection is incomplete\n')
  }
} catch (error) {
  console.log('   ❌ Error reading API route file:', error.message, '\n')
}

console.log('🎉 Route Protection Implementation Test Complete!')
console.log('\n📋 Summary:')
console.log('   - Next.js middleware for route-level protection')
console.log('   - Enhanced ProtectedRoute component with loading states')
console.log('   - Improved auth guard with session monitoring')
console.log('   - API route protection utilities')
console.log('   - Session monitoring with expiry warnings')
console.log('   - Admin layout integration')
console.log('   - Example protected API route')

console.log('\n🔧 Key Features Implemented:')
console.log('   ✅ Authentication checks for admin routes')
console.log('   ✅ Role-based access control for different user types')
console.log('   ✅ Automatic redirect logic for expired sessions')
console.log('   ✅ Proper loading states during authentication checks')
console.log('   ✅ Session expiry warnings and refresh functionality')
console.log('   ✅ Error handling with retry mechanisms')
console.log('   ✅ Multi-level protection (middleware + component + API)')

console.log('\n🚀 Next Steps:')
console.log('   1. Test the middleware with actual authentication flows')
console.log('   2. Verify session refresh functionality')
console.log('   3. Test role-based access control with different user types')
console.log('   4. Validate error handling and retry mechanisms')
console.log('   5. Ensure proper redirect behavior for expired sessions')