import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { SessionService } from '../sessionService'
import type { Session } from '@supabase/supabase-js'

// Mock Supabase client
const mockSupabase = {
  from: vi.fn(() => ({
    insert: vi.fn(() => ({
      select: vi.fn(() => ({
        single: vi.fn(() => ({
          data: null,
          error: null
        }))
      }))
    })),
    update: vi.fn(() => ({
      eq: vi.fn(() => ({
        eq: vi.fn(() => ({
          error: null
        })),
        lt: vi.fn(() => ({
          eq: vi.fn(() => ({
            error: null
          }))
        }))
      }))
    })),
    select: vi.fn(() => ({
      eq: vi.fn(() => ({
        eq: vi.fn(() => ({
          order: vi.fn(() => ({
            data: [],
            error: null
          })),
          single: vi.fn(() => ({
            data: null,
            error: null
          })),
          limit: vi.fn(() => ({
            data: [],
            error: null
          }))
        })),
        order: vi.fn(() => ({
          limit: vi.fn(() => ({
            data: [],
            error: null
          }))
        }))
      }))
    }))
  }))
}

vi.mock('@/lib/supabase/client', () => ({
  supabase: mockSupabase
}))

// Mock navigator and document
Object.defineProperty(global, 'navigator', {
  value: {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  },
  writable: true
})

Object.defineProperty(global, 'document', {
  value: {
    addEventListener: vi.fn(),
    visibilityState: 'visible'
  },
  writable: true
})

Object.defineProperty(global, 'window', {
  value: {
    addEventListener: vi.fn()
  },
  writable: true
})

// Mock fetch for IP address
global.fetch = vi.fn(() =>
  Promise.resolve({
    json: () => Promise.resolve({ ip: '192.168.1.1' })
  })
) as any

describe('SessionService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('createSession', () => {
    it('should create a new session record', async () => {
      const mockSession: Session = {
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        token_type: 'bearer',
        user: {
          id: 'user-123',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'test@example.com',
          app_metadata: {},
          user_metadata: {},
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z'
        }
      }

      const mockSessionRecord = {
        id: 'session-id',
        user_id: 'user-123',
        session_id: 'mock-access-token',
        ip_address: '192.168.1.1',
        user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        last_activity: '2024-01-01T00:00:00Z',
        expires_at: '2024-01-01T01:00:00Z',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z'
      }

      mockSupabase.from.mockReturnValue({
        insert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn(() => ({
              data: mockSessionRecord,
              error: null
            }))
          }))
        }))
      })

      const result = await SessionService.createSession(mockSession)

      expect(result).toMatchObject({
        id: 'session-id',
        userId: 'user-123',
        sessionId: 'mock-access-token',
        ipAddress: '192.168.1.1',
        isActive: true
      })
    })

    it('should handle creation errors', async () => {
      const mockSession: Session = {
        access_token: 'mock-access-token',
        refresh_token: 'mock-refresh-token',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        token_type: 'bearer',
        user: {
          id: 'user-123',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'test@example.com',
          app_metadata: {},
          user_metadata: {},
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z'
        }
      }

      mockSupabase.from.mockReturnValue({
        insert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn(() => ({
              data: null,
              error: { message: 'Database error' }
            }))
          }))
        }))
      })

      const result = await SessionService.createSession(mockSession)
      expect(result).toBeNull()
    })
  })

  describe('updateSessionActivity', () => {
    it('should update session activity successfully', async () => {
      mockSupabase.from.mockReturnValue({
        update: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              error: null
            }))
          }))
        }))
      })

      await expect(SessionService.updateSessionActivity('session-123')).resolves.not.toThrow()
    })

    it('should handle update errors gracefully', async () => {
      mockSupabase.from.mockReturnValue({
        update: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              error: { message: 'Update failed' }
            }))
          }))
        }))
      })

      // Should not throw, just log error
      await expect(SessionService.updateSessionActivity('session-123')).resolves.not.toThrow()
    })
  })

  describe('endSession', () => {
    it('should end a session successfully', async () => {
      mockSupabase.from.mockReturnValue({
        update: vi.fn(() => ({
          eq: vi.fn(() => ({
            error: null
          }))
        }))
      })

      await expect(SessionService.endSession('session-123')).resolves.not.toThrow()
    })
  })

  describe('getUserSessions', () => {
    it('should fetch user sessions', async () => {
      const mockSessions = [
        {
          id: 'session-1',
          user_id: 'user-123',
          session_id: 'session-id-1',
          ip_address: '192.168.1.1',
          user_agent: 'Chrome',
          last_activity: '2024-01-01T00:00:00Z',
          expires_at: '2024-01-01T01:00:00Z',
          is_active: true,
          created_at: '2024-01-01T00:00:00Z'
        }
      ]

      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              order: vi.fn(() => ({
                data: mockSessions,
                error: null
              }))
            }))
          }))
        }))
      })

      const result = await SessionService.getUserSessions('user-123')

      expect(result).toHaveLength(1)
      expect(result[0]).toMatchObject({
        id: 'session-1',
        userId: 'user-123',
        sessionId: 'session-id-1',
        isActive: true
      })
    })

    it('should return empty array on error', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              order: vi.fn(() => ({
                data: null,
                error: { message: 'Database error' }
              }))
            }))
          }))
        }))
      })

      const result = await SessionService.getUserSessions('user-123')
      expect(result).toEqual([])
    })
  })

  describe('logActivity', () => {
    it('should log session activity', async () => {
      mockSupabase.from.mockReturnValue({
        insert: vi.fn(() => ({
          error: null
        }))
      })

      await expect(
        SessionService.logActivity('session-123', 'login', { source: 'web' })
      ).resolves.not.toThrow()
    })

    it('should handle logging errors gracefully', async () => {
      mockSupabase.from.mockReturnValue({
        insert: vi.fn(() => ({
          error: { message: 'Insert failed' }
        }))
      })

      // Should not throw, just log error
      await expect(
        SessionService.logActivity('session-123', 'login')
      ).resolves.not.toThrow()
    })
  })

  describe('isSessionValid', () => {
    it('should return true for valid active session', async () => {
      const futureDate = new Date(Date.now() + 60000).toISOString() // 1 minute in future

      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() => ({
              data: {
                expires_at: futureDate,
                is_active: true
              },
              error: null
            }))
          }))
        }))
      })

      const result = await SessionService.isSessionValid('session-123')
      expect(result).toBe(true)
    })

    it('should return false for expired session', async () => {
      const pastDate = new Date(Date.now() - 60000).toISOString() // 1 minute in past

      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() => ({
              data: {
                expires_at: pastDate,
                is_active: true
              },
              error: null
            }))
          }))
        }))
      })

      const result = await SessionService.isSessionValid('session-123')
      expect(result).toBe(false)
    })

    it('should return false for inactive session', async () => {
      const futureDate = new Date(Date.now() + 60000).toISOString()

      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() => ({
              data: {
                expires_at: futureDate,
                is_active: false
              },
              error: null
            }))
          }))
        }))
      })

      const result = await SessionService.isSessionValid('session-123')
      expect(result).toBe(false)
    })

    it('should return false when session not found', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() => ({
              data: null,
              error: { code: 'PGRST116' }
            }))
          }))
        }))
      })

      const result = await SessionService.isSessionValid('non-existent-session')
      expect(result).toBe(false)
    })
  })

  describe('cleanupExpiredSessions', () => {
    it('should cleanup expired sessions', async () => {
      mockSupabase.from.mockReturnValue({
        update: vi.fn(() => ({
          lt: vi.fn(() => ({
            eq: vi.fn(() => ({
              error: null
            }))
          }))
        }))
      })

      await expect(SessionService.cleanupExpiredSessions()).resolves.not.toThrow()
    })
  })

  describe('getSessionStats', () => {
    it('should calculate session statistics', async () => {
      const mockSessions = [
        {
          id: 'session-1',
          user_id: 'user-123',
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          ended_at: null,
          last_activity: '2024-01-01T01:00:00Z'
        },
        {
          id: 'session-2',
          user_id: 'user-123',
          is_active: false,
          created_at: '2024-01-01T00:00:00Z',
          ended_at: '2024-01-01T00:30:00Z',
          last_activity: '2024-01-01T00:30:00Z'
        }
      ]

      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            gte: vi.fn(() => ({
              data: mockSessions,
              error: null
            }))
          }))
        }))
      })

      const result = await SessionService.getSessionStats('user-123', 30)

      expect(result).toMatchObject({
        totalSessions: 2,
        activeSessions: 1,
        lastActivity: '2024-01-01T01:00:00Z'
      })
      expect(result.averageSessionDuration).toBeGreaterThan(0)
    })

    it('should handle errors and return default stats', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            gte: vi.fn(() => ({
              data: null,
              error: { message: 'Database error' }
            }))
          }))
        }))
      })

      const result = await SessionService.getSessionStats('user-123', 30)

      expect(result).toEqual({
        totalSessions: 0,
        activeSessions: 0,
        averageSessionDuration: 0,
        lastActivity: null
      })
    })
  })

  describe('startSessionMonitoring', () => {
    it('should start session monitoring', () => {
      const setIntervalSpy = vi.spyOn(global, 'setInterval')
      
      SessionService.startSessionMonitoring('session-123')
      
      expect(setIntervalSpy).toHaveBeenCalled()
      expect(document.addEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function))
      expect(window.addEventListener).toHaveBeenCalledWith('beforeunload', expect.any(Function))
    })
  })

  describe('stopSessionMonitoring', () => {
    it('should stop session monitoring', () => {
      const clearIntervalSpy = vi.spyOn(global, 'clearInterval')
      
      SessionService.stopSessionMonitoring('session-123')
      
      expect(clearIntervalSpy).toHaveBeenCalled()
    })
  })
})