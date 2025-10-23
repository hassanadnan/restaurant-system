'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useAuthGuard } from '@/hooks/useAuthGuard'
import { Loader2, ShieldX, AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useLanguage } from '@/contexts/language-context'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAdmin?: boolean
  redirectTo?: string
  fallback?: React.ReactNode
  showRetry?: boolean
}

export function ProtectedRoute({ 
  children, 
  requireAdmin = false, 
  redirectTo = '/admin/login',
  fallback,
  showRetry = true
}: ProtectedRouteProps) {
  const { language } = useLanguage()
  const { refreshSession } = useAuth()
  const [isRetrying, setIsRetrying] = useState(false)
  
  const { 
    loading, 
    canAccess, 
    authError, 
    isSessionValid 
  } = useAuthGuard({
    requireAuth: true,
    requireAdmin,
    redirectTo
  })

  const handleRetry = async () => {
    setIsRetrying(true)
    try {
      await refreshSession()
      // Force a page reload to re-check authentication
      window.location.reload()
    } catch (error) {
      console.error('Retry failed:', error)
    } finally {
      setIsRetrying(false)
    }
  }

  // Show loading state
  if (loading) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center space-y-4 p-8">
          <div className="relative">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
          </div>
          <div className="text-center space-y-2">
            <p className="text-lg font-medium">
              {language === 'sv' ? 'Verifierar autentisering...' : 'Verifying authentication...'}
            </p>
            <p className="text-sm text-muted-foreground">
              {language === 'sv' ? 'Vänligen vänta' : 'Please wait'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Show error state with retry option
  if (authError && !canAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
              {authError.includes('expired') ? (
                <AlertCircle className="w-8 h-8 text-destructive" />
              ) : (
                <ShieldX className="w-8 h-8 text-destructive" />
              )}
            </div>
            <h2 className="text-2xl font-bold mb-2">
              {authError.includes('expired') 
                ? (language === 'sv' ? 'Session utgången' : 'Session Expired')
                : (language === 'sv' ? 'Åtkomst nekad' : 'Access Denied')
              }
            </h2>
            <p className="text-muted-foreground">
              {authError.includes('expired')
                ? (language === 'sv' 
                    ? 'Din session har gått ut. Vänligen logga in igen.' 
                    : 'Your session has expired. Please log in again.')
                : (language === 'sv'
                    ? 'Du har inte behörighet att komma åt denna sida.'
                    : 'You don\'t have permission to access this page.')
              }
            </p>
          </div>

          {showRetry && authError.includes('expired') && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {language === 'sv' 
                  ? 'Försök att uppdatera sessionen innan du loggar in igen.'
                  : 'Try refreshing your session before logging in again.'}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            {showRetry && authError.includes('expired') && (
              <Button 
                onClick={handleRetry}
                disabled={isRetrying}
                className="w-full"
                variant="outline"
              >
                {isRetrying ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {language === 'sv' ? 'Uppdaterar...' : 'Refreshing...'}
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {language === 'sv' ? 'Uppdatera session' : 'Refresh Session'}
                  </>
                )}
              </Button>
            )}
            
            <Button 
              onClick={() => window.location.href = redirectTo}
              className="w-full"
            >
              {language === 'sv' ? 'Gå till inloggning' : 'Go to Login'}
            </Button>
            
            <Button 
              variant="ghost"
              onClick={() => window.location.href = '/'}
              className="w-full"
            >
              {language === 'sv' ? 'Tillbaka till startsidan' : 'Back to Homepage'}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Render children if access is granted
  if (canAccess) {
    return <>{children}</>
  }

  // Fallback - should not reach here due to redirects
  return null
}

// Higher-order component version with enhanced options
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options?: { 
    requireAdmin?: boolean
    redirectTo?: string
    fallback?: React.ReactNode
    showRetry?: boolean
  }
) {
  return function AuthenticatedComponent(props: P) {
    return (
      <ProtectedRoute 
        requireAdmin={options?.requireAdmin} 
        redirectTo={options?.redirectTo}
        fallback={options?.fallback}
        showRetry={options?.showRetry}
      >
        <Component {...props} />
      </ProtectedRoute>
    )
  }
}

// Specific HOC for admin components
export function withAdminAuth<P extends object>(
  Component: React.ComponentType<P>,
  options?: { 
    redirectTo?: string
    fallback?: React.ReactNode
  }
) {
  return withAuth(Component, {
    requireAdmin: true,
    redirectTo: options?.redirectTo || '/admin/login',
    fallback: options?.fallback,
    showRetry: true
  })
}