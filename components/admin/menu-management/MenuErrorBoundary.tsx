/**
 * Menu Error Boundary
 * Global error boundary for menu management components with Swedish error messages
 */

'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, RefreshCw, Bug, Home } from 'lucide-react'

interface MenuErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: React.ErrorInfo | null
  errorId: string
}

interface MenuErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<{ error: Error; retry: () => void }>
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void
}

// Swedish error messages for common menu management errors
const getSwedishErrorMessage = (error: Error): string => {
  const message = error.message.toLowerCase()
  
  if (message.includes('network') || message.includes('fetch')) {
    return 'Nätverksfel. Kontrollera din internetanslutning och försök igen.'
  }
  
  if (message.includes('unauthorized') || message.includes('403')) {
    return 'Du har inte behörighet att utföra denna åtgärd.'
  }
  
  if (message.includes('not found') || message.includes('404')) {
    return 'Den begärda resursen kunde inte hittas.'
  }
  
  if (message.includes('validation') || message.includes('invalid')) {
    return 'Ogiltiga data. Kontrollera att alla fält är korrekt ifyllda.'
  }
  
  if (message.includes('timeout')) {
    return 'Begäran tog för lång tid. Försök igen senare.'
  }
  
  if (message.includes('server') || message.includes('500')) {
    return 'Ett serverfel uppstod. Kontakta systemadministratören om problemet kvarstår.'
  }
  
  return 'Ett oväntat fel uppstod i menyhanteringen.'
}

// Generate unique error ID for tracking
const generateErrorId = (): string => {
  return `menu-error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// Default error fallback component
function DefaultErrorFallback({ 
  error, 
  retry, 
  errorId 
}: { 
  error: Error
  retry: () => void
  errorId: string 
}) {
  const swedishMessage = getSwedishErrorMessage(error)
  
  return (
    <div className="min-h-[400px] flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-destructive" />
          </div>
          <CardTitle className="text-destructive">Menyhanteringsfel</CardTitle>
          <CardDescription>
            {swedishMessage}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <Bug className="w-4 h-4" />
            <AlertDescription className="text-xs">
              Fel-ID: {errorId}
            </AlertDescription>
          </Alert>
          
          <div className="flex flex-col gap-2">
            <Button onClick={retry} className="w-full">
              <RefreshCw className="w-4 h-4 mr-2" />
              Försök igen
            </Button>
            
            <Button 
              variant="outline" 
              onClick={() => window.location.href = '/admin/dashboard'}
              className="w-full"
            >
              <Home className="w-4 h-4 mr-2" />
              Tillbaka till dashboard
            </Button>
          </div>
          
          <details className="text-xs">
            <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
              Teknisk information
            </summary>
            <div className="mt-2 p-2 bg-muted rounded text-xs font-mono">
              <div><strong>Fel:</strong> {error.name}</div>
              <div><strong>Meddelande:</strong> {error.message}</div>
              <div><strong>Stack:</strong></div>
              <pre className="whitespace-pre-wrap text-xs">
                {error.stack}
              </pre>
            </div>
          </details>
        </CardContent>
      </Card>
    </div>
  )
}

export class MenuErrorBoundary extends React.Component<
  MenuErrorBoundaryProps,
  MenuErrorBoundaryState
> {
  constructor(props: MenuErrorBoundaryProps) {
    super(props)
    
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    }
  }

  static getDerivedStateFromError(error: Error): Partial<MenuErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: generateErrorId(),
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      errorInfo,
    })

    // Log error for monitoring
    console.error('Menu Management Error:', {
      error,
      errorInfo,
      errorId: this.state.errorId,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
    })

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo)

    // Send to error tracking service (e.g., Sentry)
    if (typeof window !== 'undefined' && (window as any).Sentry) {
      (window as any).Sentry.captureException(error, {
        contexts: {
          react: {
            componentStack: errorInfo.componentStack,
          },
        },
        tags: {
          section: 'menu-management',
          errorId: this.state.errorId,
        },
      })
    }
  }

  retry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    })
  }

  render() {
    if (this.state.hasError && this.state.error) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback
      
      return (
        <FallbackComponent
          error={this.state.error}
          retry={this.retry}
          errorId={this.state.errorId}
        />
      )
    }

    return this.props.children
  }
}

// Hook for handling async errors in components
export function useMenuErrorHandler() {
  const [error, setError] = React.useState<Error | null>(null)

  const handleError = React.useCallback((error: Error) => {
    console.error('Menu async error:', error)
    setError(error)
  }, [])

  const clearError = React.useCallback(() => {
    setError(null)
  }, [])

  // Throw error to be caught by error boundary
  if (error) {
    throw error
  }

  return { handleError, clearError }
}

// Higher-order component for wrapping menu components with error boundary
export function withMenuErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ComponentType<{ error: Error; retry: () => void }>
) {
  const WrappedComponent = (props: P) => (
    <MenuErrorBoundary fallback={fallback}>
      <Component {...props} />
    </MenuErrorBoundary>
  )

  WrappedComponent.displayName = `withMenuErrorBoundary(${Component.displayName || Component.name})`
  
  return WrappedComponent
}