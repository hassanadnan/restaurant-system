/**
 * @jest-environment jsdom
 */

import { AuthService } from '../authService'

// Mock Supabase client
jest.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      signInWithOtp: jest.fn(),
      verifyOtp: jest.fn(),
      signOut: jest.fn(),
      getUser: jest.fn(),
      getSession: jest.fn(),
      onAuthStateChange: jest.fn(),
      refreshSession: jest.fn(),
      signUp: jest.fn(),
    },
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn()
        }))
      }))
    }))
  }
}))

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('signInWithEmail', () => {
    it('should return user and session on successful login', async () => {
      const mockUser = { id: '123', email: 'test@example.com' }
      const mockSession = { access_token: 'token', user: mockUser }
      
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      })
      
      supabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: { role: 'admin', restaurant_id: 'rest-123' }
            })
          })
        })
      })

      const result = await AuthService.signInWithEmail('test@example.com', 'password')

      expect(result.error).toBeUndefined()
      expect(result.user).toBeDefined()
      expect(result.session).toBe(mockSession)
    })

    it('should return error on failed login', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid credentials' }
      })

      const result = await AuthService.signInWithEmail('test@example.com', 'wrong-password')

      expect(result.error).toBe('Invalid credentials')
      expect(result.user).toBeNull()
      expect(result.session).toBeNull()
    })
  })

  describe('signInWithOTP', () => {
    it('should send OTP successfully', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithOtp.mockResolvedValue({
        error: null
      })

      const result = await AuthService.signInWithOTP('+46701234567')

      expect(result.error).toBeUndefined()
      expect(supabase.auth.signInWithOtp).toHaveBeenCalledWith({
        phone: '+46701234567',
        options: { channel: 'sms' }
      })
    })

    it('should return error on OTP send failure', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithOtp.mockResolvedValue({
        error: { message: 'Invalid phone number' }
      })

      const result = await AuthService.signInWithOTP('invalid-phone')

      expect(result.error).toBe('Invalid phone number')
    })
  })

  describe('verifyOTP', () => {
    it('should verify OTP successfully', async () => {
      const mockUser = { id: '123', phone: '+46701234567' }
      const mockSession = { access_token: 'token', user: mockUser }
      
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.verifyOtp.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      })
      
      supabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: { role: 'admin', restaurant_id: 'rest-123' }
            })
          })
        })
      })

      const result = await AuthService.verifyOTP('+46701234567', '123456')

      expect(result.error).toBeUndefined()
      expect(result.user).toBeDefined()
      expect(result.session).toBe(mockSession)
    })

    it('should return error on invalid OTP', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.verifyOtp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid OTP' }
      })

      const result = await AuthService.verifyOTP('+46701234567', '000000')

      expect(result.error).toBe('Invalid OTP')
      expect(result.user).toBeNull()
      expect(result.session).toBeNull()
    })
  })

  describe('getCurrentUser', () => {
    it('should return current user', async () => {
      const mockUser = { id: '123', email: 'test@example.com' }
      
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.getUser.mockResolvedValue({
        data: { user: mockUser },
        error: null
      })
      
      supabase.from.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: { role: 'admin', restaurant_id: 'rest-123' }
            })
          })
        })
      })

      const result = await AuthService.getCurrentUser()

      expect(result).toBeDefined()
      expect(result?.id).toBe('123')
      expect(result?.email).toBe('test@example.com')
    })

    it('should return null when no user', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: null
      })

      const result = await AuthService.getCurrentUser()

      expect(result).toBeNull()
    })
  })

  describe('signOut', () => {
    it('should sign out successfully', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signOut.mockResolvedValue({
        error: null
      })

      const result = await AuthService.signOut()

      expect(result.error).toBeUndefined()
    })

    it('should return error on sign out failure', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signOut.mockResolvedValue({
        error: { message: 'Sign out failed' }
      })

      const result = await AuthService.signOut()

      expect(result.error).toBe('Sign out failed')
    })
  })
})