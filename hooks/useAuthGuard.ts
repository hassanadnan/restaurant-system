'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { SessionManager } from '@/lib/auth/sessionManager'

interface UseAuthGuardOptions {
  requireAuth?: boolean
  requireAdmin?: boolean
  redirectTo?: string
  onUnauthorized?: () => void
  onSessionExpired?: () => void
}

interface AuthGuardState {
  user: any
  loading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  canAccess: boolean
  isSessionValid: boolean
  authError: string | null
}

/**
 * Enhanced hook to guard routes with authentication requirements
 */
export function useAuthGuard(options: UseAuthGuardOptions = {}): AuthGuardState {
  const {
    requireAuth = true,
    requireAdmin = false,
    redirectTo = '/admin/login',
    onUnauthorized,
    onSessionExpired
  } = options

  const { user, loading, isAuthenticated, isAdmin, refreshSession } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isSessionValid, setIsSessionValid] = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)
  const [isCheckingSession, setIsCheckingSession] = useState(false)

  // Check session validity periodically
  useEffect(() => {
    let sessionCheckInterval: NodeJS.Timeout

    const checkSession = async () => {
      if (!isAuthenticated || isCheckingSession) return

      setIsCheckingSession(true)
      try {
        const isValid = await SessionManager.checkAndRefreshSession()
        setIsSessionValid(isValid)
        
        if (!isValid) {
          setAuthError('Session expired')
          onSessionExpired?.()
          
          // Add redirect URL to login
          const redirectUrl = new URL(redirectTo, window.location.origin)
          redirectUrl.searchParams.set('redirectTo', pathname)
          router.push(redirectUrl.toString())
        }
      } catch (error) {
        console.error('Session check failed:', error)
        setIsSessionValid(false)
        setAuthError('Session validation failed')
      } finally {
        setIsCheckingSession(false)
      }
    }

    if (isAuthenticated && requireAuth) {
      // Check session immediately
      checkSession()
      
      // Set up periodic session checks (every 5 minutes)
      sessionCheckInterval = setInterval(checkSession, 5 * 60 * 1000)
    }

    return () => {
      if (sessionCheckInterval) {
        clearInterval(sessionCheckInterval)
      }
    }
  }, [isAuthenticated, requireAuth, pathname, router, redirectTo, onSessionExpired, isCheckingSession])

  // Handle authentication and authorization
  useEffect(() => {
    if (!loading && !isCheckingSession) {
      // Clear previous errors
      setAuthError(null)

      // Check authentication requirement
      if (requireAuth && !isAuthenticated) {
        setAuthError('Authentication required')
        onUnauthorized?.()
        
        // Add redirect URL to login
        const redirectUrl = new URL(redirectTo, window.location.origin)
        redirectUrl.searchParams.set('redirectTo', pathname)
        router.push(redirectUrl.toString())
        return
      }

      // Check admin requirement
      if (requireAdmin && isAuthenticated && !isAdmin) {
        setAuthError('Admin access required')
        onUnauthorized?.()
        router.push('/admin/unauthorized')
        return
      }
    }
  }, [
    loading, 
    isAuthenticated, 
    isAdmin, 
    requireAuth, 
    requireAdmin, 
    router, 
    redirectTo, 
    pathname, 
    onUnauthorized,
    isCheckingSession
  ])

  const canAccess = !loading && 
    !isCheckingSession &&
    (!requireAuth || (isAuthenticated && isSessionValid)) && 
    (!requireAdmin || isAdmin) &&
    !authError

  return {
    user,
    loading: loading || isCheckingSession,
    isAuthenticated,
    isAdmin,
    canAccess,
    isSessionValid,
    authError
  }
}

/**
 * Hook specifically for admin routes with enhanced session management
 */
export function useAdminGuard() {
  return useAuthGuard({
    requireAuth: true,
    requireAdmin: true,
    redirectTo: '/admin/login',
    onUnauthorized: () => {
      console.warn('Unauthorized access attempt to admin route')
    },
    onSessionExpired: () => {
      console.warn('Admin session expired')
    }
  })
}

/**
 * Hook for API route protection
 */
export function useAPIGuard(options: Omit<UseAuthGuardOptions, 'redirectTo'> = {}) {
  return useAuthGuard({
    ...options,
    redirectTo: '/admin/login'
  })
}