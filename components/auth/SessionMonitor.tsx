'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { useRouter } from 'next/navigation'
import { SessionManager } from '@/lib/auth/sessionManager'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCw, X } from 'lucide-react'
import { useLanguage } from '@/contexts/language-context'

interface SessionMonitorProps {
  warningThreshold?: number // Minutes before expiry to show warning
  autoRefresh?: boolean
  showWarnings?: boolean
}

export function SessionMonitor({ 
  warningThreshold = 10,
  autoRefresh = true,
  showWarnings = true
}: SessionMonitorProps) {
  const { language } = useLanguage()
  const { session, isAuthenticated, refreshSession } = useAuth()
  const router = useRouter()
  
  const [showExpiryWarning, setShowExpiryWarning] = useState(false)
  const [timeUntilExpiry, setTimeUntilExpiry] = useState<number | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || !session) {
      setShowExpiryWarning(false)
      setTimeUntilExpiry(null)
      return
    }

    const checkSessionExpiry = () => {
      if (!session?.expires_at) return

      const expiresAt = new Date(session.expires_at).getTime()
      const now = Date.now()
      const timeLeft = expiresAt - now
      const minutesLeft = Math.floor(timeLeft / (1000 * 60))

      setTimeUntilExpiry(minutesLeft)

      // Show warning if session expires within threshold
      if (showWarnings && minutesLeft <= warningThreshold && minutesLeft > 0) {
        setShowExpiryWarning(true)
      } else {
        setShowExpiryWarning(false)
      }

      // Auto-refresh if enabled and session expires in 5 minutes
      if (autoRefresh && minutesLeft <= 5 && minutesLeft > 0 && !isRefreshing) {
        handleAutoRefresh()
      }

      // Redirect to login if session has expired
      if (minutesLeft <= 0) {
        handleSessionExpired()
      }
    }

    // Check immediately
    checkSessionExpiry()

    // Set up interval to check every minute
    const interval = setInterval(checkSessionExpiry, 60 * 1000)

    return () => clearInterval(interval)
  }, [session, isAuthenticated, warningThreshold, autoRefresh, showWarnings, isRefreshing])

  const handleAutoRefresh = async () => {
    setIsRefreshing(true)
    try {
      await SessionManager.refreshSession()
      setShowExpiryWarning(false)
    } catch (error) {
      console.error('Auto refresh failed:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleManualRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refreshSession()
      setShowExpiryWarning(false)
    } catch (error) {
      console.error('Manual refresh failed:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleSessionExpired = () => {
    // Clear any stored session data
    SessionManager.cleanup()
    
    // Redirect to login with current path as redirect target
    const currentPath = window.location.pathname
    const loginUrl = new URL('/admin/login', window.location.origin)
    loginUrl.searchParams.set('redirectTo', currentPath)
    loginUrl.searchParams.set('reason', 'expired')
    
    window.location.href = loginUrl.toString()
  }

  const dismissWarning = () => {
    setShowExpiryWarning(false)
  }

  if (!showExpiryWarning || !isAuthenticated) {
    return null
  }

  return (
    <div className="fixed top-4 right-4 z-50 w-96">
      <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
        <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        <AlertDescription className="pr-8">
          <div className="space-y-3">
            <div>
              <p className="font-medium text-amber-800 dark:text-amber-200">
                {language === 'sv' ? 'Session går ut snart' : 'Session Expiring Soon'}
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                {language === 'sv' 
                  ? `Din session går ut om ${timeUntilExpiry} minut${timeUntilExpiry !== 1 ? 'er' : ''}.`
                  : `Your session will expire in ${timeUntilExpiry} minute${timeUntilExpiry !== 1 ? 's' : ''}.`
                }
              </p>
            </div>
            
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                {isRefreshing ? (
                  <>
                    <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                    {language === 'sv' ? 'Uppdaterar...' : 'Refreshing...'}
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3 h-3 mr-1" />
                    {language === 'sv' ? 'Förläng session' : 'Extend Session'}
                  </>
                )}
              </Button>
              
              <Button
                size="sm"
                variant="outline"
                onClick={dismissWarning}
                className="border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-900"
              >
                {language === 'sv' ? 'Stäng' : 'Dismiss'}
              </Button>
            </div>
          </div>
        </AlertDescription>
        
        <Button
          size="sm"
          variant="ghost"
          onClick={dismissWarning}
          className="absolute top-2 right-2 h-6 w-6 p-0 text-amber-600 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-200"
        >
          <X className="h-3 w-3" />
        </Button>
      </Alert>
    </div>
  )
}

// Hook for session monitoring in components
export function useSessionMonitor(options: {
  onWarning?: (minutesLeft: number) => void
  onExpired?: () => void
  warningThreshold?: number
} = {}) {
  const { session, isAuthenticated } = useAuth()
  const [timeUntilExpiry, setTimeUntilExpiry] = useState<number | null>(null)
  const [isExpiringSoon, setIsExpiringSoon] = useState(false)

  const { onWarning, onExpired, warningThreshold = 10 } = options

  useEffect(() => {
    if (!isAuthenticated || !session?.expires_at) {
      setTimeUntilExpiry(null)
      setIsExpiringSoon(false)
      return
    }

    const checkExpiry = () => {
      const expiresAt = new Date(session.expires_at!).getTime()
      const now = Date.now()
      const timeLeft = expiresAt - now
      const minutesLeft = Math.floor(timeLeft / (1000 * 60))

      setTimeUntilExpiry(minutesLeft)

      if (minutesLeft <= 0) {
        setIsExpiringSoon(false)
        onExpired?.()
      } else if (minutesLeft <= warningThreshold) {
        if (!isExpiringSoon) {
          setIsExpiringSoon(true)
          onWarning?.(minutesLeft)
        }
      } else {
        setIsExpiringSoon(false)
      }
    }

    checkExpiry()
    const interval = setInterval(checkExpiry, 60 * 1000)

    return () => clearInterval(interval)
  }, [session, isAuthenticated, warningThreshold, onWarning, onExpired, isExpiringSoon])

  return {
    timeUntilExpiry,
    isExpiringSoon,
    isSessionValid: timeUntilExpiry !== null && timeUntilExpiry > 0
  }
}