import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import type { Database } from '@/lib/supabase/database.types'

export interface RouteProtectionOptions {
  requireAuth?: boolean
  requireAdmin?: boolean
  allowedRoles?: string[]
}

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string
    email?: string
    phone?: string
    role?: string
    restaurantId?: string
  }
}

/**
 * Middleware for protecting API routes
 */
export function withRouteProtection(
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>,
  options: RouteProtectionOptions = {}
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const { requireAuth = true, requireAdmin = false, allowedRoles = [] } = options

    try {
      // Create Supabase client
      const cookieStore = cookies()
      const supabase = createServerClient<Database>(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            get(name: string) {
              return cookieStore.get(name)?.value
            },
          },
        }
      )

      // Get session
      const {
        data: { session },
        error: sessionError
      } = await supabase.auth.getSession()

      // Check authentication requirement
      if (requireAuth && (!session || sessionError)) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        )
      }

      let userRole: string | null = null
      let restaurantId: string | null = null

      // Get user role and restaurant if authenticated
      if (session?.user) {
        const { data: userData, error: userError } = await supabase
          .from('restaurant_users')
          .select('role, restaurant_id')
          .eq('user_id', session.user.id)
          .single()

        if (userError && requireAuth) {
          return NextResponse.json(
            { error: 'User data not found' },
            { status: 403 }
          )
        }

        userRole = userData?.role || null
        restaurantId = userData?.restaurant_id || null

        // Check admin requirement
        if (requireAdmin && !['admin', 'owner'].includes(userRole || '')) {
          return NextResponse.json(
            { error: 'Admin access required' },
            { status: 403 }
          )
        }

        // Check allowed roles
        if (allowedRoles.length > 0 && !allowedRoles.includes(userRole || '')) {
          return NextResponse.json(
            { error: 'Insufficient permissions' },
            { status: 403 }
          )
        }
      }

      // Add user data to request
      const authenticatedReq = req as AuthenticatedRequest
      if (session?.user) {
        authenticatedReq.user = {
          id: session.user.id,
          email: session.user.email,
          phone: session.user.phone,
          role: userRole || undefined,
          restaurantId: restaurantId || undefined
        }
      }

      // Call the handler
      return await handler(authenticatedReq)
    } catch (error) {
      console.error('Route protection error:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}

/**
 * Utility for admin-only API routes
 */
export function withAdminProtection(
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>
) {
  return withRouteProtection(handler, {
    requireAuth: true,
    requireAdmin: true
  })
}

/**
 * Utility for role-based API route protection
 */
export function withRoleProtection(
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>,
  allowedRoles: string[]
) {
  return withRouteProtection(handler, {
    requireAuth: true,
    allowedRoles
  })
}

/**
 * Check if user has permission for a specific restaurant
 */
export async function checkRestaurantAccess(
  userId: string,
  restaurantId: string
): Promise<boolean> {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
        },
      }
    )
    
    const { data, error } = await supabase
      .from('restaurant_users')
      .select('restaurant_id')
      .eq('user_id', userId)
      .eq('restaurant_id', restaurantId)
      .single()

    return !error && !!data
  } catch (error) {
    console.error('Restaurant access check error:', error)
    return false
  }
}

/**
 * Validate session and refresh if needed
 */
export async function validateAndRefreshSession(req: NextRequest): Promise<{
  session: any | null
  error?: string
}> {
  try {
    const cookieStore = cookies()
    const supabase = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
        },
      }
    )
    
    // Try to get current session
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (error) {
      return { session: null, error: error.message }
    }
    
    if (!session) {
      return { session: null, error: 'No active session' }
    }
    
    // Check if session is about to expire (within 10 minutes)
    const expiresAt = new Date(session.expires_at || 0).getTime()
    const now = Date.now()
    const tenMinutes = 10 * 60 * 1000
    
    if (expiresAt - now < tenMinutes) {
      // Try to refresh the session
      const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession()
      
      if (refreshError) {
        return { session: null, error: 'Session refresh failed' }
      }
      
      return { session: refreshData.session }
    }
    
    return { session }
  } catch (error) {
    return { 
      session: null, 
      error: error instanceof Error ? error.message : 'Session validation failed' 
    }
  }
}