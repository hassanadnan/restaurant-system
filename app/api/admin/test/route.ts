import { NextResponse } from 'next/server'
import { withAdminProtection, type AuthenticatedRequest } from '@/lib/auth/routeProtection'

async function handler(req: AuthenticatedRequest) {
  try {
    // This route is automatically protected for admin users only
    const user = req.user!

    return NextResponse.json({
      message: 'Admin access granted',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        restaurantId: user.restaurantId
      },
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Admin test route error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const GET = withAdminProtection(handler)
export const POST = withAdminProtection(handler)