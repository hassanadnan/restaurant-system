import { AuthService } from './authService'
import { SessionService } from '@/lib/services/sessionService'

export class SessionManager {
  private static refreshTimer: NodeJS.Timeout | null = null
  private static isRefreshing = false
  private static currentSessionId: string | null = null

  /**
   * Start automatic session refresh
   */
  static startAutoRefresh() {
    this.stopAutoRefresh()
    
    // Refresh session every 50 minutes (tokens expire after 1 hour)
    this.refreshTimer = setInterval(async () => {
      await this.refreshSession()
    }, 50 * 60 * 1000)
  }

  /**
   * Stop automatic session refresh
   */
  static stopAutoRefresh() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer)
      this.refreshTimer = null
    }
  }

  /**
   * Manually refresh the session
   */
  static async refreshSession(): Promise<boolean> {
    if (this.isRefreshing) {
      return false
    }

    this.isRefreshing = true

    try {
      const result = await AuthService.refreshSession()
      
      if (result.error) {
        console.error('Session refresh failed:', result.error)
        // If refresh fails, redirect to login
        window.location.href = '/admin/login'
        return false
      }

      // Log session refresh activity
      if (this.currentSessionId) {
        await SessionService.logActivity(this.currentSessionId, 'session_refreshed')
      }

      return true
    } catch (error) {
      console.error('Session refresh error:', error)
      return false
    } finally {
      this.isRefreshing = false
    }
  }

  /**
   * Check if session is about to expire and refresh if needed
   */
  static async checkAndRefreshSession(): Promise<boolean> {
    try {
      const session = await AuthService.getCurrentSession()
      
      if (!session) {
        return false
      }

      // Update session activity
      if (this.currentSessionId) {
        await SessionService.updateSessionActivity(this.currentSessionId)
      }

      // Check if session expires in the next 10 minutes
      const expiresAt = new Date(session.expires_at || 0).getTime()
      const now = Date.now()
      const tenMinutes = 10 * 60 * 1000

      if (expiresAt - now < tenMinutes) {
        return await this.refreshSession()
      }

      return true
    } catch (error) {
      console.error('Session check error:', error)
      return false
    }
  }

  /**
   * Initialize session management
   */
  static async initialize() {
    // Create session record in database
    const session = await AuthService.getCurrentSession()
    if (session) {
      const sessionRecord = await SessionService.createSession(session)
      if (sessionRecord) {
        this.currentSessionId = sessionRecord.sessionId
        SessionService.startSessionMonitoring(sessionRecord.sessionId)
      }
    }

    // Start auto refresh
    this.startAutoRefresh()

    // Listen for page visibility changes to refresh when page becomes visible
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          this.checkAndRefreshSession()
        }
      })
    }

    // Listen for focus events to refresh when window gains focus
    if (typeof window !== 'undefined') {
      window.addEventListener('focus', () => {
        this.checkAndRefreshSession()
      })
    }
  }

  /**
   * Cleanup session management
   */
  static cleanup() {
    this.stopAutoRefresh()
    
    // Stop session monitoring and end session
    if (this.currentSessionId) {
      SessionService.stopSessionMonitoring(this.currentSessionId)
      this.currentSessionId = null
    }
    
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.checkAndRefreshSession)
    }
    
    if (typeof window !== 'undefined') {
      window.removeEventListener('focus', this.checkAndRefreshSession)
    }
  }

  /**
   * Get current session ID
   */
  static getCurrentSessionId(): string | null {
    return this.currentSessionId
  }

  /**
   * Log user activity
   */
  static async logActivity(action: string, metadata?: Record<string, any>): Promise<void> {
    if (this.currentSessionId) {
      await SessionService.logActivity(this.currentSessionId, action, metadata)
    }
  }

  /**
   * Sign out and cleanup session
   */
  static async signOut(): Promise<void> {
    try {
      // End session in database before signing out
      if (this.currentSessionId) {
        await SessionService.logActivity(this.currentSessionId, 'user_logout')
        await SessionService.endSession(this.currentSessionId)
      }
      
      this.cleanup()
      await AuthService.signOut()
    } catch (error) {
      console.error('Error during sign out:', error)
    }
  }
}