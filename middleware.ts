import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Define protected routes and their requirements
const protectedRoutes = {
  // Admin routes that require authentication
  '/admin/dashboard': { requireAuth: true, requireAdmin: true },
  '/admin/menu': { requireAuth: true, requireAdmin: true },
  '/admin/orders': { requireAuth: true, requireAdmin: true },
  '/admin/payments': { requireAuth: true, requireAdmin: true },
  '/admin/analytics': { requireAuth: true, requireAdmin: true },
  '/admin/settings': { requireAuth: true, requireAdmin: true },
  
  // API routes that require authentication
  '/api/admin': { requireAuth: true, requireAdmin: true },
  '/api/orders': { requireAuth: true },
  '/api/menu': { requireAuth: true, requireAdmin: true },
}

// Public routes that don't require authentication
const publicRoutes = [
  '/admin/login',
  '/admin/otp',
  '/admin/unauthorized',
  '/',
  '/meny',
  '/order',
  '/betalning',
  '/bord',
  '/kassa',
]

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          request.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: any) {
          request.cookies.set({
            name,
            value: '',
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const {
    data: { session },
  } = await supabase.auth.getSession()

  const { pathname } = request.nextUrl
  
  // Check if the route is public
  const isPublicRoute = publicRoutes.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  )
  
  // Allow public routes
  if (isPublicRoute) {
    return response
  }
  
  // Check if the route requires protection
  const routeConfig = Object.entries(protectedRoutes).find(([route]) => 
    pathname === route || pathname.startsWith(`${route}/`)
  )?.[1]
  
  // If no specific protection is configured, allow the request
  if (!routeConfig) {
    return response
  }
  
  // Check authentication requirement
  if (routeConfig.requireAuth && !session) {
    const redirectUrl = new URL('/admin/login', request.url)
    redirectUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(redirectUrl)
  }
  
  // Check admin requirement
  if (routeConfig.requireAdmin && session) {
    try {
      // Get user role from database
      const { data: userData, error } = await supabase
        .from('restaurant_users')
        .select('role')
        .eq('user_id', session.user.id)
        .single()
      
      if (error || !userData || !['admin', 'owner'].includes(userData.role)) {
        return NextResponse.redirect(new URL('/admin/unauthorized', request.url))
      }
    } catch (error) {
      console.error('Error checking user role:', error)
      return NextResponse.redirect(new URL('/admin/unauthorized', request.url))
    }
  }
  
  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}