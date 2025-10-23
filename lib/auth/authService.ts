import { supabase } from '@/lib/supabase/client'
import type { User, Session } from '@supabase/supabase-js'

export interface AuthUser {
  id: string
  email?: string
  phone?: string
  role?: string
  restaurantId?: string
}

export interface AuthResponse {
  user: AuthUser | null
  session: Session | null
  error?: string
}

export class AuthService {
  /**
   * Sign in with email and password
   */
  static async signInWithEmail(email: string, password: string): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      
      if (error) {
        return { user: null, session: null, error: error.message }
      }

      const authUser = data.user ? await this.mapSupabaseUser(data.user) : null
      
      return {
        user: authUser,
        session: data.session,
        error: undefined
      }
    } catch (error) {
      return {
        user: null,
        session: null,
        error: error instanceof Error ? error.message : 'Authentication failed'
      }
    }
  }

  /**
   * Sign in with OTP (SMS) - Enhanced with rate limiting
   */
  static async signInWithOTP(phone: string): Promise<{ error?: string; canResendAt?: number }> {
    const { OTPService } = await import('@/lib/services/otpService')
    return await OTPService.sendOTP(phone)
  }

  /**
   * Verify OTP token - Enhanced with better error handling
   */
  static async verifyOTP(phone: string, token: string): Promise<AuthResponse> {
    const { OTPService } = await import('@/lib/services/otpService')
    const result = await OTPService.verifyOTP(phone, token)
    
    if (result.error) {
      return result
    }

    // Map Supabase user to our AuthUser interface if verification successful
    const authUser = result.user ? await this.mapSupabaseUser(result.user) : null
    
    return {
      user: authUser,
      session: result.session,
      error: undefined
    }
  }

  /**
   * Check if OTP can be resent
   */
  static async canResendOTP(phone: string): Promise<{ canResend: boolean; waitTime?: number }> {
    const { OTPService } = await import('@/lib/services/otpService')
    return OTPService.canResendOTP(phone)
  }

  /**
   * Get remaining OTP attempts for phone number
   */
  static async getRemainingOTPAttempts(phone: string): Promise<number> {
    const { OTPService } = await import('@/lib/services/otpService')
    return OTPService.getRemainingAttempts(phone)
  }

  /**
   * Sign out current user
   */
  static async signOut(): Promise<{ error?: string }> {
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        return { error: error.message }
      }

      return {}
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'Sign out failed'
      }
    }
  }

  /**
   * Get current user
   */
  static async getCurrentUser(): Promise<AuthUser | null> {
    try {
      const { data: { user }, error } = await supabase.auth.getUser()
      
      if (error || !user) {
        return null
      }

      return await this.mapSupabaseUser(user)
    } catch (error) {
      console.error('Error getting current user:', error)
      return null
    }
  }

  /**
   * Get current session
   */
  static async getCurrentSession(): Promise<Session | null> {
    try {
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error || !session) {
        return null
      }

      return session
    } catch (error) {
      console.error('Error getting current session:', error)
      return null
    }
  }

  /**
   * Listen to auth state changes
   */
  static onAuthStateChange(callback: (user: AuthUser | null, session: Session | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      const user = session?.user ? await this.mapSupabaseUser(session.user) : null
      callback(user, session)
    })
  }

  /**
   * Refresh current session
   */
  static async refreshSession(): Promise<{ session: Session | null; error?: string }> {
    try {
      const { data, error } = await supabase.auth.refreshSession()
      
      if (error) {
        return { session: null, error: error.message }
      }

      return { session: data.session }
    } catch (error) {
      return {
        session: null,
        error: error instanceof Error ? error.message : 'Session refresh failed'
      }
    }
  }

  /**
   * Check if user has admin role
   */
  static async isAdmin(user?: AuthUser): Promise<boolean> {
    if (!user) {
      const currentUser = await this.getCurrentUser()
      if (!currentUser) return false
      user = currentUser
    }

    // Check user role from database or user metadata
    return user.role === 'admin' || user.role === 'owner'
  }

  /**
   * Map Supabase user to our AuthUser interface
   */
  private static async mapSupabaseUser(user: User): Promise<AuthUser> {
    // Get additional user data from database if needed
    const { data: userData } = await supabase
      .from('restaurant_users')
      .select('role, restaurant_id')
      .eq('user_id', user.id)
      .single()

    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: userData?.role || 'user',
      restaurantId: userData?.restaurant_id
    }
  }

  /**
   * Create user account (for admin registration)
   */
  static async signUp(email: string, password: string, userData?: { role?: string; restaurantId?: string }): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: userData
        }
      })
      
      if (error) {
        return { user: null, session: null, error: error.message }
      }

      const authUser = data.user ? await this.mapSupabaseUser(data.user) : null
      
      return {
        user: authUser,
        session: data.session,
        error: undefined
      }
    } catch (error) {
      return {
        user: null,
        session: null,
        error: error instanceof Error ? error.message : 'Sign up failed'
      }
    }
  }
}