import { supabase } from '@/lib/supabase/client'
import type { Session } from '@supabase/supabase-js'

export interface UserSession {
  id: string
  userId: string
  sessionId: string
  ipAddress?: string
  userAgent?: string
  lastActivity: string
  expiresAt: string
  isActive: boolean
  createdAt: string
}

export interface SessionActivity {
  id: string
  sessionId: string
  action: string
  timestamp: string
  ipAddress?: string
  userAgent?: string
  metadata?: Record<string, any>
}

export class SessionService {
  private static readonly SESSION_TIMEOUT = 24 * 60 * 60 * 1000 // 24 hours in milliseconds
  private static readonly ACTIVITY_UPDATE_INTERVAL = 5 * 60 * 1000 // 5 minutes in milliseconds
  private static activityTimer: NodeJS.Timeout | null = null

  /**
   * Create a new session record
   */
  static async createSession(session: Session): Promise<UserSession | null> {
    try {
      const sessionData = {
        user_id: session.user.id,
        session_id: session.access_token.substring(0, 32), // Use part of access token as session ID
        ip_address: await this.getClientIP(),
        user_agent: navigator.userAgent,
        last_activity: new Date().toISOString(),
        expires_at: new Date(Date.now() + this.SESSION_TIMEOUT).toISOString(),
        is_active: true
      }

      const { data, error } = await supabase
        .from('user_sessions')
        .insert(sessionData)
        .select()
        .single()

      if (error) {
        console.error('Error creating session:', error)
        return null
      }

      return {
        id: data.id,
        userId: data.user_id,
        sessionId: data.session_id,
        ipAddress: data.ip_address,
        userAgent: data.user_agent,
        lastActivity: data.last_activity,
        expiresAt: data.expires_at,
        isActive: data.is_active,
        createdAt: data.created_at
      }
    } catch (error) {
      console.error('Error creating session:', error)
      return null
    }
  }

  /**
   * Update session activity
   */
  static async updateSessionActivity(sessionId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_sessions')
        .update({
          last_activity: new Date().toISOString(),
          expires_at: new Date(Date.now() + this.SESSION_TIMEOUT).toISOString()
        })
        .eq('session_id', sessionId)
        .eq('is_active', true)

      if (error) {
        console.error('Error updating session activity:', error)
      }
    } catch (error) {
      console.error('Error updating session activity:', error)
    }
  }

  /**
   * End a session
   */
  static async endSession(sessionId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_sessions')
        .update({
          is_active: false,
          ended_at: new Date().toISOString()
        })
        .eq('session_id', sessionId)

      if (error) {
        console.error('Error ending session:', error)
      }
    } catch (error) {
      console.error('Error ending session:', error)
    }
  }

  /**
   * End all sessions for a user
   */
  static async endAllUserSessions(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_sessions')
        .update({
          is_active: false,
          ended_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('is_active', true)

      if (error) {
        console.error('Error ending all user sessions:', error)
      }
    } catch (error) {
      console.error('Error ending all user sessions:', error)
    }
  }

  /**
   * Get active sessions for a user
   */
  static async getUserSessions(userId: string): Promise<UserSession[]> {
    try {
      const { data, error } = await supabase
        .from('user_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('last_activity', { ascending: false })

      if (error) {
        console.error('Error fetching user sessions:', error)
        return []
      }

      return data?.map(session => ({
        id: session.id,
        userId: session.user_id,
        sessionId: session.session_id,
        ipAddress: session.ip_address,
        userAgent: session.user_agent,
        lastActivity: session.last_activity,
        expiresAt: session.expires_at,
        isActive: session.is_active,
        createdAt: session.created_at
      })) || []
    } catch (error) {
      console.error('Error fetching user sessions:', error)
      return []
    }
  }

  /**
   * Clean up expired sessions
   */
  static async cleanupExpiredSessions(): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_sessions')
        .update({
          is_active: false,
          ended_at: new Date().toISOString()
        })
        .lt('expires_at', new Date().toISOString())
        .eq('is_active', true)

      if (error) {
        console.error('Error cleaning up expired sessions:', error)
      }
    } catch (error) {
      console.error('Error cleaning up expired sessions:', error)
    }
  }

  /**
   * Log session activity
   */
  static async logActivity(
    sessionId: string, 
    action: string, 
    metadata?: Record<string, any>
  ): Promise<void> {
    try {
      const activityData = {
        session_id: sessionId,
        action,
        timestamp: new Date().toISOString(),
        ip_address: await this.getClientIP(),
        user_agent: navigator.userAgent,
        metadata
      }

      const { error } = await supabase
        .from('session_activities')
        .insert(activityData)

      if (error) {
        console.error('Error logging session activity:', error)
      }
    } catch (error) {
      console.error('Error logging session activity:', error)
    }
  }

  /**
   * Get session activities
   */
  static async getSessionActivities(sessionId: string): Promise<SessionActivity[]> {
    try {
      const { data, error } = await supabase
        .from('session_activities')
        .select('*')
        .eq('session_id', sessionId)
        .order('timestamp', { ascending: false })
        .limit(100)

      if (error) {
        console.error('Error fetching session activities:', error)
        return []
      }

      return data?.map(activity => ({
        id: activity.id,
        sessionId: activity.session_id,
        action: activity.action,
        timestamp: activity.timestamp,
        ipAddress: activity.ip_address,
        userAgent: activity.user_agent,
        metadata: activity.metadata
      })) || []
    } catch (error) {
      console.error('Error fetching session activities:', error)
      return []
    }
  }

  /**
   * Start session monitoring
   */
  static startSessionMonitoring(sessionId: string): void {
    // Clear any existing timer
    if (this.activityTimer) {
      clearInterval(this.activityTimer)
    }

    // Update session activity periodically
    this.activityTimer = setInterval(() => {
      this.updateSessionActivity(sessionId)
    }, this.ACTIVITY_UPDATE_INTERVAL)

    // Log initial activity
    this.logActivity(sessionId, 'session_started')

    // Set up page visibility change listener
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.updateSessionActivity(sessionId)
        this.logActivity(sessionId, 'page_visible')
      } else {
        this.logActivity(sessionId, 'page_hidden')
      }
    })

    // Set up beforeunload listener
    window.addEventListener('beforeunload', () => {
      this.logActivity(sessionId, 'page_unload')
    })
  }

  /**
   * Stop session monitoring
   */
  static stopSessionMonitoring(sessionId?: string): void {
    if (this.activityTimer) {
      clearInterval(this.activityTimer)
      this.activityTimer = null
    }

    if (sessionId) {
      this.logActivity(sessionId, 'session_ended')
      this.endSession(sessionId)
    }
  }

  /**
   * Check if session is valid
   */
  static async isSessionValid(sessionId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('user_sessions')
        .select('expires_at, is_active')
        .eq('session_id', sessionId)
        .single()

      if (error || !data) return false

      const now = new Date()
      const expiresAt = new Date(data.expires_at)

      return data.is_active && expiresAt > now
    } catch (error) {
      console.error('Error checking session validity:', error)
      return false
    }
  }

  /**
   * Get client IP address (best effort)
   */
  private static async getClientIP(): Promise<string | undefined> {
    try {
      // This is a simple approach - in production you might want to use a more reliable service
      const response = await fetch('https://api.ipify.org?format=json')
      const data = await response.json()
      return data.ip
    } catch (error) {
      console.error('Error getting client IP:', error)
      return undefined
    }
  }

  /**
   * Force logout user from all devices
   */
  static async forceLogoutUser(userId: string): Promise<void> {
    try {
      // End all active sessions
      await this.endAllUserSessions(userId)

      // Revoke all refresh tokens for the user (if using Supabase admin)
      // This would require admin privileges and should be done server-side
      console.log(`Force logout initiated for user: ${userId}`)
    } catch (error) {
      console.error('Error forcing user logout:', error)
      throw new Error('Failed to force logout user')
    }
  }

  /**
   * Get session statistics for a user
   */
  static async getSessionStats(userId: string, days: number = 30): Promise<{
    totalSessions: number
    activeSessions: number
    averageSessionDuration: number
    lastActivity: string | null
  }> {
    try {
      const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()

      const { data, error } = await supabase
        .from('user_sessions')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', startDate)

      if (error) {
        console.error('Error fetching session stats:', error)
        return {
          totalSessions: 0,
          activeSessions: 0,
          averageSessionDuration: 0,
          lastActivity: null
        }
      }

      const sessions = data || []
      const activeSessions = sessions.filter(s => s.is_active).length
      
      // Calculate average session duration for ended sessions
      const endedSessions = sessions.filter(s => !s.is_active && s.ended_at)
      const totalDuration = endedSessions.reduce((sum, session) => {
        const start = new Date(session.created_at).getTime()
        const end = new Date(session.ended_at).getTime()
        return sum + (end - start)
      }, 0)

      const averageSessionDuration = endedSessions.length > 0 
        ? totalDuration / endedSessions.length 
        : 0

      const lastActivity = sessions.length > 0 
        ? sessions.reduce((latest, session) => {
            const sessionActivity = new Date(session.last_activity).getTime()
            const latestActivity = latest ? new Date(latest).getTime() : 0
            return sessionActivity > latestActivity ? session.last_activity : latest
          }, null as string | null)
        : null

      return {
        totalSessions: sessions.length,
        activeSessions,
        averageSessionDuration,
        lastActivity
      }
    } catch (error) {
      console.error('Error calculating session stats:', error)
      return {
        totalSessions: 0,
        activeSessions: 0,
        averageSessionDuration: 0,
        lastActivity: null
      }
    }
  }
}