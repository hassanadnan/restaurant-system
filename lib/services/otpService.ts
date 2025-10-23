import { supabase } from '@/lib/supabase/client'
import type { AuthResponse } from '@supabase/supabase-js'

export interface OTPAttempt {
    phone: string
    timestamp: number
    attempts: number
}

export interface OTPServiceConfig {
    maxAttemptsPerHour: number
    resendCooldownSeconds: number
    otpExpirySeconds: number
}

export class OTPService {
    private static attempts: Map<string, OTPAttempt> = new Map()
    private static config: OTPServiceConfig = {
        maxAttemptsPerHour: 5, // Max 5 OTP requests per hour per phone number
        resendCooldownSeconds: 60, // 1 minute cooldown between resend attempts
        otpExpirySeconds: 300 // 5 minutes OTP validity
    }

    /**
     * Send OTP to phone number with rate limiting
     */
    static async sendOTP(phone: string): Promise<{ error?: string; canResendAt?: number }> {
        try {
            // Validate phone number format
            if (!this.isValidPhoneNumber(phone)) {
                return { error: 'Ogiltigt telefonnummer format. Använd format: +46701234567' }
            }

            // Check rate limiting
            const rateLimitResult = this.checkRateLimit(phone)
            if (rateLimitResult.blocked) {
                return {
                    error: rateLimitResult.message,
                    canResendAt: rateLimitResult.canResendAt
                }
            }

            // Send OTP via Supabase Auth
            const { error } = await supabase.auth.signInWithOtp({
                phone,
                options: {
                    channel: 'sms'
                }
            })

            if (error) {
                // Handle specific Supabase errors
                const userFriendlyError = this.mapSupabaseError(error.message)
                return { error: userFriendlyError }
            }

            // Record successful attempt
            this.recordAttempt(phone)

            return {}
        } catch (error) {
            console.error('OTP send error:', error)
            return {
                error: 'Ett oväntat fel uppstod vid sändning av OTP. Försök igen senare.'
            }
        }
    }

    /**
     * Verify OTP with enhanced error handling
     */
    static async verifyOTP(phone: string, token: string): Promise<AuthResponse> {
        try {
            // Validate inputs
            if (!this.isValidPhoneNumber(phone)) {
                return {
                    user: null,
                    session: null,
                    error: 'Ogiltigt telefonnummer format'
                }
            }

            if (!this.isValidOTPToken(token)) {
                return {
                    user: null,
                    session: null,
                    error: 'OTP-koden måste vara 6 siffror'
                }
            }

            // Verify OTP via Supabase Auth
            const { data, error } = await supabase.auth.verifyOtp({
                phone,
                token,
                type: 'sms'
            })

            if (error) {
                const userFriendlyError = this.mapSupabaseError(error.message)
                return {
                    user: null,
                    session: null,
                    error: userFriendlyError
                }
            }

            // Clear attempts on successful verification
            this.clearAttempts(phone)

            return {
                user: data.user,
                session: data.session,
                error: undefined
            }
        } catch (error) {
            console.error('OTP verification error:', error)
            return {
                user: null,
                session: null,
                error: 'Ett oväntat fel uppstod vid verifiering. Försök igen senare.'
            }
        }
    }

    /**
     * Check if user can resend OTP
     */
    static canResendOTP(phone: string): { canResend: boolean; waitTime?: number } {
        const attempt = this.attempts.get(phone)
        if (!attempt) {
            return { canResend: true }
        }

        const now = Date.now()
        const timeSinceLastAttempt = (now - attempt.timestamp) / 1000

        if (timeSinceLastAttempt < this.config.resendCooldownSeconds) {
            const waitTime = this.config.resendCooldownSeconds - timeSinceLastAttempt
            return {
                canResend: false,
                waitTime: Math.ceil(waitTime)
            }
        }

        return { canResend: true }
    }

    /**
     * Get remaining attempts for a phone number
     */
    static getRemainingAttempts(phone: string): number {
        const attempt = this.attempts.get(phone)
        if (!attempt) {
            return this.config.maxAttemptsPerHour
        }

        const now = Date.now()
        const hoursSinceFirstAttempt = (now - attempt.timestamp) / (1000 * 60 * 60)

        // Reset if more than an hour has passed
        if (hoursSinceFirstAttempt >= 1) {
            this.attempts.delete(phone)
            return this.config.maxAttemptsPerHour
        }

        return Math.max(0, this.config.maxAttemptsPerHour - attempt.attempts)
    }

    /**
     * Validate Swedish phone number format
     */
    private static isValidPhoneNumber(phone: string): boolean {
        // Swedish phone number: +46 followed by 8-9 digits (not starting with 0)
        // Valid formats: +46701234567 (9 digits) or +46701234568 (9 digits)
        // The first digit after +46 should be 1-9, followed by 7-8 more digits
        const swedishPhoneRegex = /^\+46[1-9]\d{7,8}$/

        // Additional check: total length should be 12-13 characters
        if (phone.length < 12 || phone.length > 13) {
            return false
        }

        return swedishPhoneRegex.test(phone)
    }

    /**
     * Validate OTP token format
     */
    private static isValidOTPToken(token: string): boolean {
        // 6-digit numeric code
        const otpRegex = /^\d{6}$/
        return otpRegex.test(token)
    }

    /**
     * Check rate limiting for phone number
     */
    private static checkRateLimit(phone: string): {
        blocked: boolean;
        message?: string;
        canResendAt?: number
    } {
        const attempt = this.attempts.get(phone)
        const now = Date.now()

        if (!attempt) {
            return { blocked: false }
        }

        // Check hourly limit
        const hoursSinceFirstAttempt = (now - attempt.timestamp) / (1000 * 60 * 60)

        if (hoursSinceFirstAttempt >= 1) {
            // Reset attempts after an hour
            this.attempts.delete(phone)
            return { blocked: false }
        }

        if (attempt.attempts >= this.config.maxAttemptsPerHour) {
            const resetTime = attempt.timestamp + (60 * 60 * 1000) // 1 hour from first attempt
            return {
                blocked: true,
                message: `För många försök. Försök igen om ${Math.ceil((resetTime - now) / (1000 * 60))} minuter.`,
                canResendAt: resetTime
            }
        }

        // Check resend cooldown
        const timeSinceLastAttempt = (now - attempt.timestamp) / 1000
        if (timeSinceLastAttempt < this.config.resendCooldownSeconds) {
            const waitTime = Math.ceil(this.config.resendCooldownSeconds - timeSinceLastAttempt)
            return {
                blocked: true,
                message: `Vänta ${waitTime} sekunder innan du begär en ny kod.`,
                canResendAt: now + (waitTime * 1000)
            }
        }

        return { blocked: false }
    }

    /**
     * Record OTP attempt
     */
    private static recordAttempt(phone: string): void {
        const now = Date.now()
        const existing = this.attempts.get(phone)

        if (existing) {
            const hoursSinceFirstAttempt = (now - existing.timestamp) / (1000 * 60 * 60)

            if (hoursSinceFirstAttempt >= 1) {
                // Reset if more than an hour has passed
                this.attempts.set(phone, {
                    phone,
                    timestamp: now,
                    attempts: 1
                })
            } else {
                // Increment attempts
                existing.attempts += 1
                existing.timestamp = now // Update timestamp for cooldown calculation
            }
        } else {
            // First attempt
            this.attempts.set(phone, {
                phone,
                timestamp: now,
                attempts: 1
            })
        }
    }

    /**
     * Clear attempts for phone number (on successful verification)
     */
    private static clearAttempts(phone: string): void {
        this.attempts.delete(phone)
    }

    /**
     * Map Supabase error messages to user-friendly Swedish messages
     */
    private static mapSupabaseError(errorMessage: string): string {
        const errorMappings: Record<string, string> = {
            'Invalid phone number': 'Ogiltigt telefonnummer',
            'Phone number not confirmed': 'Telefonnummer inte bekräftat',
            'Invalid OTP': 'Ogiltig verifieringskod',
            'OTP expired': 'Verifieringskoden har gått ut',
            'Too many requests': 'För många försök. Försök igen senare',
            'SMS sending failed': 'Kunde inte skicka SMS. Kontrollera telefonnumret',
            'Rate limit exceeded': 'För många försök. Vänta innan du försöker igen',
            'Invalid token': 'Ogiltig verifieringskod',
            'Token expired': 'Verifieringskoden har gått ut'
        }

        // Check for partial matches
        for (const [key, value] of Object.entries(errorMappings)) {
            if (errorMessage.toLowerCase().includes(key.toLowerCase())) {
                return value
            }
        }

        // Default error message
        return 'Ett fel uppstod vid verifiering. Kontrollera koden och försök igen.'
    }

    /**
     * Format time remaining for user display
     */
    static formatTimeRemaining(seconds: number): string {
        if (seconds < 60) {
            return `${seconds} sekunder`
        }

        const minutes = Math.floor(seconds / 60)
        const remainingSeconds = seconds % 60

        if (remainingSeconds === 0) {
            return `${minutes} minut${minutes !== 1 ? 'er' : ''}`
        }

        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
    }

    /**
     * Get configuration for testing/debugging
     */
    static getConfig(): OTPServiceConfig {
        return { ...this.config }
    }

    /**
     * Update configuration (for testing)
     */
    static updateConfig(newConfig: Partial<OTPServiceConfig>): void {
        this.config = { ...this.config, ...newConfig }
    }

    /**
     * Clear all attempts (for testing)
     */
    static clearAllAttempts(): void {
        this.attempts.clear()
    }
}