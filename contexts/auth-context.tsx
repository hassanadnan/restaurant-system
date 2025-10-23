'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { AuthService, type AuthUser } from '@/lib/auth/authService'
import { SessionManager } from '@/lib/auth/sessionManager'
import type { Session } from '@supabase/supabase-js'

interface AuthContextType {
  user: AuthUser | null
  session: Session | null
  loading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  signIn: (email: string, password: string) => Promise<{ error?: string }>
  signInWithOTP: (phone: string) => Promise<{ error?: string; canResendAt?: number }>
  verifyOTP: (phone: string, token: string) => Promise<{ error?: string }>
  canResendOTP: (phone: string) => Promise<{ canResend: boolean; waitTime?: number }>
  getRemainingOTPAttempts: (phone: string) => Promise<number>
  signOut: () => Promise<void>
  refreshSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const currentSession = await AuthService.getCurrentSession()
        const currentUser = await AuthService.getCurrentUser()
        
        setSession(currentSession)
        setUser(currentUser)
        
        if (currentUser) {
          const adminStatus = await AuthService.isAdmin(currentUser)
          setIsAdmin(adminStatus)
          
          // Initialize session management for authenticated users
          SessionManager.initialize()
        }
      } catch (error) {
        console.error('Error getting initial session:', error)
      } finally {
        setLoading(false)
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = AuthService.onAuthStateChange(
      async (user, session) => {
        setUser(user)
        setSession(session)
        
        if (user) {
          const adminStatus = await AuthService.isAdmin(user)
          setIsAdmin(adminStatus)
          
          // Initialize session management for authenticated users
          SessionManager.initialize()
        } else {
          setIsAdmin(false)
          
          // Cleanup session management when user logs out
          SessionManager.cleanup()
        }
        
        setLoading(false)
      }
    )

    return () => {
      subscription.unsubscribe()
      SessionManager.cleanup()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    setLoading(true)
    try {
      const result = await AuthService.signInWithEmail(email, password)
      
      if (result.error) {
        return { error: result.error }
      }

      // State will be updated by the auth state change listener
      return {}
    } catch (error) {
      return { 
        error: error instanceof Error ? error.message : 'Sign in failed' 
      }
    } finally {
      setLoading(false)
    }
  }

  const signInWithOTP = async (phone: string) => {
    setLoading(true)
    try {
      const result = await AuthService.signInWithOTP(phone)
      return result
    } catch (error) {
      return { 
        error: error instanceof Error ? error.message : 'Failed to send OTP' 
      }
    } finally {
      setLoading(false)
    }
  }

  const verifyOTP = async (phone: string, token: string) => {
    setLoading(true)
    try {
      const result = await AuthService.verifyOTP(phone, token)
      
      if (result.error) {
        return { error: result.error }
      }

      // State will be updated by the auth state change listener
      return {}
    } catch (error) {
      return { 
        error: error instanceof Error ? error.message : 'OTP verification failed' 
      }
    } finally {
      setLoading(false)
    }
  }

  const canResendOTP = async (phone: string) => {
    try {
      return await AuthService.canResendOTP(phone)
    } catch (error) {
      console.error('Error checking OTP resend status:', error)
      return { canResend: true }
    }
  }

  const getRemainingOTPAttempts = async (phone: string) => {
    try {
      return await AuthService.getRemainingOTPAttempts(phone)
    } catch (error) {
      console.error('Error getting remaining OTP attempts:', error)
      return 5 // Default fallback
    }
  }

  const signOut = async () => {
    setLoading(true)
    try {
      await AuthService.signOut()
      // State will be updated by the auth state change listener
    } catch (error) {
      console.error('Sign out error:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshSession = async () => {
    try {
      const success = await SessionManager.refreshSession()
      if (success) {
        const currentSession = await AuthService.getCurrentSession()
        setSession(currentSession)
      }
    } catch (error) {
      console.error('Session refresh error:', error)
    }
  }

  const value: AuthContextType = {
    user,
    session,
    loading,
    isAuthenticated: !!user && !!session,
    isAdmin,
    signIn,
    signInWithOTP,
    verifyOTP,
    canResendOTP,
    getRemainingOTPAttempts,
    signOut,
    refreshSession
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}