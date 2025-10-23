import { useState, useEffect, useCallback } from 'react'
import { RLSService, type UserPermissions } from '@/lib/supabase/services/rlsService'
import { supabase } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

interface UseRLSReturn {
  user: User | null
  userRole: string | null
  permissions: UserPermissions
  restaurantIds: string[]
  isLoading: boolean
  error: string | null
  hasMinimumRole: (role: 'staff' | 'manager' | 'admin' | 'owner') => Promise<boolean>
  refreshPermissions: () => Promise<void>
  testRLS: (restaurantId: string) => Promise<any>
}

export function useRLS(restaurantId?: string): UseRLSReturn {
  const [user, setUser] = useState<User | null>(null)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [permissions, setPermissions] = useState<UserPermissions>({
    canManageMenu: false,
    canManageOrders: false,
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: false
  })
  const [restaurantIds, setRestaurantIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadUserData = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      // Get current user
      const { data: { user: currentUser }, error: userError } = await supabase.auth.getUser()
      if (userError) throw userError

      setUser(currentUser)

      if (!currentUser) {
        setUserRole(null)
        setPermissions({
          canManageMenu: false,
          canManageOrders: false,
          canManageUsers: false,
          canManageSettings: false,
          canViewReports: false
        })
        setRestaurantIds([])
        return
      }

      // Get user's restaurant access
      const userRestaurantIds = await RLSService.getUserRestaurants()
      setRestaurantIds(userRestaurantIds)

      // If specific restaurant ID provided, get role and permissions for that restaurant
      if (restaurantId) {
        const role = await RLSService.getUserRole(restaurantId)
        setUserRole(role?.role || null)

        const userPermissions = await RLSService.getUserPermissions(restaurantId)
        setPermissions(userPermissions)
      } else {
        setUserRole(null)
        setPermissions({
          canManageMenu: false,
          canManageOrders: false,
          canManageUsers: false,
          canManageSettings: false,
          canViewReports: false
        })
      }
    } catch (err) {
      console.error('Error loading user RLS data:', err)
      setError(err instanceof Error ? err.message : 'Failed to load user permissions')
    } finally {
      setIsLoading(false)
    }
  }, [restaurantId])

  const hasMinimumRole = useCallback(async (role: 'staff' | 'manager' | 'admin' | 'owner') => {
    if (!restaurantId) return false
    try {
      return await RLSService.hasMinimumRole(restaurantId, role)
    } catch (err) {
      console.error('Error checking minimum role:', err)
      return false
    }
  }, [restaurantId])

  const refreshPermissions = useCallback(async () => {
    await loadUserData()
  }, [loadUserData])

  const testRLS = useCallback(async (testRestaurantId: string) => {
    try {
      return await RLSService.testRLSPolicies(testRestaurantId)
    } catch (err) {
      console.error('Error testing RLS:', err)
      throw err
    }
  }, [])

  useEffect(() => {
    loadUserData()

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'TOKEN_REFRESHED') {
          await loadUserData()
        }
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [loadUserData])

  return {
    user,
    userRole,
    permissions,
    restaurantIds,
    isLoading,
    error,
    hasMinimumRole,
    refreshPermissions,
    testRLS
  }
}

// Hook for checking specific permissions
export function usePermissions(restaurantId: string) {
  const { permissions, isLoading, error } = useRLS(restaurantId)

  return {
    ...permissions,
    isLoading,
    error
  }
}

// Hook for role-based access control
export function useRoleGuard(
  restaurantId: string,
  minimumRole: 'staff' | 'manager' | 'admin' | 'owner'
) {
  const [hasAccess, setHasAccess] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const { user, hasMinimumRole } = useRLS(restaurantId)

  useEffect(() => {
    const checkAccess = async () => {
      if (!user) {
        setHasAccess(false)
        setIsChecking(false)
        return
      }

      try {
        const access = await hasMinimumRole(minimumRole)
        setHasAccess(access)
      } catch (err) {
        console.error('Error checking role access:', err)
        setHasAccess(false)
      } finally {
        setIsChecking(false)
      }
    }

    checkAccess()
  }, [user, hasMinimumRole, minimumRole])

  return {
    hasAccess,
    isChecking,
    user
  }
}