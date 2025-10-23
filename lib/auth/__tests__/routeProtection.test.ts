import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest, NextResponse } from 'next/server'
import { withRouteProtection, withAdminProtection } from '../routeProtection'

// Mock Supabase
vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      getSession: vi.fn()
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn()
        }))
      }))
    }))
  }))
}))

// Mock Next.js cookies
vi.mock('next/headers', () => ({
  cookies: vi.fn(() => ({
    get: vi.fn()
  }))
}))

describe('Route Protection', () => {
  let mockRequest: NextRequest
  let mockHandler: any

  beforeEach(() => {
    mockRequest = new NextRequest('http://localhost:3000/api/test')
    mockHandler = vi.fn(() => Promise.resolve(NextResponse.json({ success: true })))
    vi.clearAllMocks()
  })

  describe('withRouteProtection', () => {
    it('should allow access when no authentication is required', async () => {
      const protectedHandler = withRouteProtection(mockHandler, { requireAuth: false })
      
      const response = await protectedHandler(mockRequest)
      
      expect(mockHandler).toHaveBeenCalledWith(mockRequest)
      expect(response).toBeInstanceOf(NextResponse)
    })

    it('should deny access when authentication is required but no session exists', async () => {
      const { createServerClient } = await import('@supabase/ssr')
      const mockSupabase = createServerClient as any
      mockSupabase().auth.getSession.mockResolvedValue({
        data: { session: null },
        error: null
      })

      const protectedHandler = withRouteProtection(mockHandler, { requireAuth: true })
      
      const response = await protectedHandler(mockRequest)
      
      expect(mockHandler).not.toHaveBeenCalled()
      expect(response.status).toBe(401)
    })

    it('should allow access when authenticated user exists', async () => {
      const { createServerClient } = await import('@supabase/ssr')
      const mockSupabase = createServerClient as any
      
      mockSupabase().auth.getSession.mockResolvedValue({
        data: { 
          session: { 
            user: { id: 'user-123', email: 'test@example.com' } 
          } 
        },
        error: null
      })

      mockSupabase().from().select().eq().single.mockResolvedValue({
        data: { role: 'user', restaurant_id: 'restaurant-123' },
        error: null
      })

      const protectedHandler = withRouteProtection(mockHandler, { requireAuth: true })
      
      const response = await protectedHandler(mockRequest)
      
      expect(mockHandler).toHaveBeenCalled()
      expect(response).toBeInstanceOf(NextResponse)
    })

    it('should deny access when admin is required but user is not admin', async () => {
      const { createServerClient } = await import('@supabase/ssr')
      const mockSupabase = createServerClient as any
      
      mockSupabase().auth.getSession.mockResolvedValue({
        data: { 
          session: { 
            user: { id: 'user-123', email: 'test@example.com' } 
          } 
        },
        error: null
      })

      mockSupabase().from().select().eq().single.mockResolvedValue({
        data: { role: 'user', restaurant_id: 'restaurant-123' },
        error: null
      })

      const protectedHandler = withRouteProtection(mockHandler, { 
        requireAuth: true, 
        requireAdmin: true 
      })
      
      const response = await protectedHandler(mockRequest)
      
      expect(mockHandler).not.toHaveBeenCalled()
      expect(response.status).toBe(403)
    })

    it('should allow access when admin is required and user is admin', async () => {
      const { createServerClient } = await import('@supabase/ssr')
      const mockSupabase = createServerClient as any
      
      mockSupabase().auth.getSession.mockResolvedValue({
        data: { 
          session: { 
            user: { id: 'admin-123', email: 'admin@example.com' } 
          } 
        },
        error: null
      })

      mockSupabase().from().select().eq().single.mockResolvedValue({
        data: { role: 'admin', restaurant_id: 'restaurant-123' },
        error: null
      })

      const protectedHandler = withRouteProtection(mockHandler, { 
        requireAuth: true, 
        requireAdmin: true 
      })
      
      const response = await protectedHandler(mockRequest)
      
      expect(mockHandler).toHaveBeenCalled()
      expect(response).toBeInstanceOf(NextResponse)
    })
  })

  describe('withAdminProtection', () => {
    it('should require admin access', async () => {
      const { createServerClient } = await import('@supabase/ssr')
      const mockSupabase = createServerClient as any
      
      mockSupabase().auth.getSession.mockResolvedValue({
        data: { 
          session: { 
            user: { id: 'user-123', email: 'test@example.com' } 
          } 
        },
        error: null
      })

      mockSupabase().from().select().eq().single.mockResolvedValue({
        data: { role: 'user', restaurant_id: 'restaurant-123' },
        error: null
      })

      const protectedHandler = withAdminProtection(mockHandler)
      
      const response = await protectedHandler(mockRequest)
      
      expect(mockHandler).not.toHaveBeenCalled()
      expect(response.status).toBe(403)
    })
  })

  describe('Error Handling', () => {
    it('should handle database errors gracefully', async () => {
      const { createServerClient } = await import('@supabase/ssr')
      const mockSupabase = createServerClient as any
      
      mockSupabase().auth.getSession.mockResolvedValue({
        data: { 
          session: { 
            user: { id: 'user-123', email: 'test@example.com' } 
          } 
        },
        error: null
      })

      mockSupabase().from().select().eq().single.mockRejectedValue(
        new Error('Database connection failed')
      )

      const protectedHandler = withRouteProtection(mockHandler, { requireAuth: true })
      
      const response = await protectedHandler(mockRequest)
      
      expect(mockHandler).not.toHaveBeenCalled()
      expect(response.status).toBe(500)
    })

    it('should handle session errors', async () => {
      const { createServerClient } = await import('@supabase/ssr')
      const mockSupabase = createServerClient as any
      
      mockSupabase().auth.getSession.mockResolvedValue({
        data: { session: null },
        error: new Error('Session error')
      })

      const protectedHandler = withRouteProtection(mockHandler, { requireAuth: true })
      
      const response = await protectedHandler(mockRequest)
      
      expect(mockHandler).not.toHaveBeenCalled()
      expect(response.status).toBe(401)
    })
  })
})