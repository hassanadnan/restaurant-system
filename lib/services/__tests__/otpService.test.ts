/**
 * @jest-environment jsdom
 */

import { OTPService } from '../otpService'

// Mock Supabase client
jest.mock('@/lib/supabase/client', () => ({
  supabase: {
    auth: {
      signInWithOtp: jest.fn(),
      verifyOtp: jest.fn(),
    }
  }
}))

describe('OTPService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    OTPService.clearAllAttempts()
    // Reset config to defaults
    OTPService.updateConfig({
      maxAttemptsPerHour: 5,
      resendCooldownSeconds: 60,
      otpExpirySeconds: 300
    })
  })

  describe('sendOTP', () => {
    it('should send OTP successfully for valid Swedish phone number', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithOtp.mockResolvedValue({ error: null })

      const result = await OTPService.sendOTP('+46701234567')

      expect(result.error).toBeUndefined()
      expect(supabase.auth.signInWithOtp).toHaveBeenCalledWith({
        phone: '+46701234567',
        options: { channel: 'sms' }
      })
    })

    it('should reject invalid phone number format', async () => {
      const result = await OTPService.sendOTP('0701234567')

      expect(result.error).toBe('Ogiltigt telefonnummer format. Använd format: +46701234567')
    })

    it('should enforce rate limiting', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithOtp.mockResolvedValue({ error: null })

      const phone = '+46701234567'

      // Send 5 OTPs (max allowed)
      for (let i = 0; i < 5; i++) {
        const result = await OTPService.sendOTP(phone)
        expect(result.error).toBeUndefined()
      }

      // 6th attempt should be blocked
      const result = await OTPService.sendOTP(phone)
      expect(result.error).toContain('För många försök')
    })

    it('should enforce resend cooldown', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithOtp.mockResolvedValue({ error: null })

      // Update config for faster testing
      OTPService.updateConfig({ resendCooldownSeconds: 2 })

      const phone = '+46701234567'

      // First send
      await OTPService.sendOTP(phone)

      // Immediate resend should be blocked
      const result = await OTPService.sendOTP(phone)
      expect(result.error).toContain('Vänta')
    })

    it('should handle Supabase errors gracefully', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithOtp.mockResolvedValue({ 
        error: { message: 'Invalid phone number' } 
      })

      const result = await OTPService.sendOTP('+46701234567')

      expect(result.error).toBe('Ogiltigt telefonnummer')
    })
  })

  describe('verifyOTP', () => {
    it('should verify OTP successfully', async () => {
      const { supabase } = require('@/lib/supabase/client')
      const mockUser = { id: '123', phone: '+46701234567' }
      const mockSession = { access_token: 'token' }

      supabase.auth.verifyOtp.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      })

      const result = await OTPService.verifyOTP('+46701234567', '123456')

      expect(result.error).toBeUndefined()
      expect(result.user).toBe(mockUser)
      expect(result.session).toBe(mockSession)
    })

    it('should reject invalid phone number', async () => {
      const result = await OTPService.verifyOTP('invalid', '123456')

      expect(result.error).toBe('Ogiltigt telefonnummer format')
      expect(result.user).toBeNull()
      expect(result.session).toBeNull()
    })

    it('should reject invalid OTP format', async () => {
      const result = await OTPService.verifyOTP('+46701234567', '12345')

      expect(result.error).toBe('OTP-koden måste vara 6 siffror')
      expect(result.user).toBeNull()
      expect(result.session).toBeNull()
    })

    it('should handle verification errors', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.verifyOtp.mockResolvedValue({
        data: { user: null, session: null },
        error: { message: 'Invalid OTP' }
      })

      const result = await OTPService.verifyOTP('+46701234567', '123456')

      expect(result.error).toBe('Ogiltig verifieringskod')
      expect(result.user).toBeNull()
      expect(result.session).toBeNull()
    })

    it('should clear attempts on successful verification', async () => {
      const { supabase } = require('@/lib/supabase/client')
      const mockUser = { id: '123', phone: '+46701234567' }
      const mockSession = { access_token: 'token' }

      // First, make some attempts to build up the counter
      supabase.auth.signInWithOtp.mockResolvedValue({ error: null })
      await OTPService.sendOTP('+46701234567')
      await OTPService.sendOTP('+46701234567')

      // Verify remaining attempts is less than max
      expect(OTPService.getRemainingAttempts('+46701234567')).toBeLessThan(5)

      // Successful verification should clear attempts
      supabase.auth.verifyOtp.mockResolvedValue({
        data: { user: mockUser, session: mockSession },
        error: null
      })

      await OTPService.verifyOTP('+46701234567', '123456')

      // Attempts should be reset
      expect(OTPService.getRemainingAttempts('+46701234567')).toBe(5)
    })
  })

  describe('canResendOTP', () => {
    it('should allow resend for new phone number', () => {
      const result = OTPService.canResendOTP('+46701234567')
      expect(result.canResend).toBe(true)
      expect(result.waitTime).toBeUndefined()
    })

    it('should enforce cooldown period', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithOtp.mockResolvedValue({ error: null })

      // Update config for testing
      OTPService.updateConfig({ resendCooldownSeconds: 5 })

      const phone = '+46701234567'
      await OTPService.sendOTP(phone)

      const result = OTPService.canResendOTP(phone)
      expect(result.canResend).toBe(false)
      expect(result.waitTime).toBeGreaterThan(0)
      expect(result.waitTime).toBeLessThanOrEqual(5)
    })
  })

  describe('getRemainingAttempts', () => {
    it('should return max attempts for new phone number', () => {
      const remaining = OTPService.getRemainingAttempts('+46701234567')
      expect(remaining).toBe(5)
    })

    it('should decrease with each attempt', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithOtp.mockResolvedValue({ error: null })

      const phone = '+46701234567'

      // Make 2 attempts
      await OTPService.sendOTP(phone)
      await OTPService.sendOTP(phone)

      const remaining = OTPService.getRemainingAttempts(phone)
      expect(remaining).toBe(3)
    })

    it('should reset after an hour', async () => {
      const { supabase } = require('@/lib/supabase/client')
      supabase.auth.signInWithOtp.mockResolvedValue({ error: null })

      const phone = '+46701234567'

      // Make attempts
      await OTPService.sendOTP(phone)
      await OTPService.sendOTP(phone)

      // Mock time passage (simulate 1 hour later)
      const originalNow = Date.now
      Date.now = jest.fn(() => originalNow() + 60 * 60 * 1000 + 1000)

      const remaining = OTPService.getRemainingAttempts(phone)
      expect(remaining).toBe(5)

      // Restore Date.now
      Date.now = originalNow
    })
  })

  describe('formatTimeRemaining', () => {
    it('should format seconds correctly', () => {
      expect(OTPService.formatTimeRemaining(30)).toBe('30 sekunder')
      expect(OTPService.formatTimeRemaining(1)).toBe('1 sekunder')
    })

    it('should format minutes correctly', () => {
      expect(OTPService.formatTimeRemaining(60)).toBe('1 minut')
      expect(OTPService.formatTimeRemaining(120)).toBe('2 minuter')
      expect(OTPService.formatTimeRemaining(90)).toBe('1:30')
    })
  })

  describe('phone number validation', () => {
    const validNumbers = [
      '+46701234567',
      '+46731234567',
      '+46761234567',
      '+46701234568'
    ]

    const invalidNumbers = [
      '0701234567',
      '+4670123456',
      '+467012345678',
      '+45701234567',
      'invalid',
      '',
      '+46012345678' // starts with 0 after country code
    ]

    validNumbers.forEach(number => {
      it(`should accept valid Swedish number: ${number}`, async () => {
        const { supabase } = require('@/lib/supabase/client')
        supabase.auth.signInWithOtp.mockResolvedValue({ error: null })

        const result = await OTPService.sendOTP(number)
        expect(result.error).toBeUndefined()
      })
    })

    invalidNumbers.forEach(number => {
      it(`should reject invalid number: ${number}`, async () => {
        const result = await OTPService.sendOTP(number)
        expect(result.error).toBe('Ogiltigt telefonnummer format. Använd format: +46701234567')
      })
    })
  })
})