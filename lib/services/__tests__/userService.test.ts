import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { UserService, type CreateUserRequest, type UpdateUserRequest } from '../userService'

// Mock Supabase client
const mockSupabase = {
  from: vi.fn(() => ({
    select: vi.fn(() => ({
      eq: vi.fn(() => ({
        order: vi.fn(() => ({
          data: [],
          error: null
        })),
        single: vi.fn(() => ({
          data: null,
          error: null
        }))
      }))
    })),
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
        select: vi.fn(() => ({
          single: vi.fn(() => ({
            data: null,
            error: null
          }))
        })),
        error: null
      }))
    })),
    delete: vi.fn(() => ({
      eq: vi.fn(() => ({
        error: null
      }))
    }))
  })),
  auth: {
    admin: {
      createUser: vi.fn(() => ({
        data: { user: { id: 'test-user-id', email: 'test@example.com' } },
        error: null
      })),
      updateUserById: vi.fn(() => ({
        error: null
      })),
      deleteUser: vi.fn(() => ({
        error: null
      }))
    }
  }
}

vi.mock('@/lib/supabase/client', () => ({
  supabase: mockSupabase
}))

describe('UserService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getUsers', () => {
    it('should fetch users for a restaurant', async () => {
      const mockUsers = [
        {
          id: 'user-1',
          user_id: 'user-1',
          role: 'admin',
          is_active: true,
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z',
          restaurant_id: 'restaurant-1',
          auth_users: {
            id: 'user-1',
            email: 'admin@example.com',
            phone: null,
            raw_user_meta_data: {
              firstName: 'John',
              lastName: 'Doe'
            }
          }
        }
      ]

      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({
              data: mockUsers,
              error: null
            }))
          }))
        }))
      })

      const result = await UserService.getUsers('restaurant-1')

      expect(result).toHaveLength(1)
      expect(result[0]).toMatchObject({
        id: 'user-1',
        email: 'admin@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'admin',
        isActive: true
      })
    })

    it('should handle errors when fetching users', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            order: vi.fn(() => ({
              data: null,
              error: { message: 'Database error' }
            }))
          }))
        }))
      })

      await expect(UserService.getUsers('restaurant-1')).rejects.toThrow('Failed to fetch users')
    })
  })

  describe('getUserProfile', () => {
    it('should fetch user profile by ID', async () => {
      const mockUser = {
        id: 'user-1',
        user_id: 'user-1',
        role: 'admin',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        restaurant_id: 'restaurant-1',
        auth_users: {
          id: 'user-1',
          email: 'admin@example.com',
          phone: null,
          raw_user_meta_data: {
            firstName: 'John',
            lastName: 'Doe'
          }
        }
      }

      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn(() => ({
              data: mockUser,
              error: null
            }))
          }))
        }))
      })

      const result = await UserService.getUserProfile('user-1')

      expect(result).toMatchObject({
        id: 'user-1',
        email: 'admin@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'admin',
        isActive: true
      })
    })

    it('should return null when user not found', async () => {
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

      const result = await UserService.getUserProfile('non-existent-user')
      expect(result).toBeNull()
    })
  })

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      const userData: CreateUserRequest = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'staff',
        restaurantId: 'restaurant-1'
      }

      const mockAuthUser = {
        id: 'new-user-id',
        email: 'newuser@example.com',
        phone: null
      }

      const mockRestaurantUser = {
        user_id: 'new-user-id',
        restaurant_id: 'restaurant-1',
        role: 'staff',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      }

      mockSupabase.auth.admin.createUser.mockResolvedValue({
        data: { user: mockAuthUser },
        error: null
      })

      mockSupabase.from.mockReturnValue({
        insert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn(() => ({
              data: mockRestaurantUser,
              error: null
            }))
          }))
        }))
      })

      const result = await UserService.createUser(userData)

      expect(result).toMatchObject({
        id: 'new-user-id',
        email: 'newuser@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'staff',
        isActive: true
      })

      expect(mockSupabase.auth.admin.createUser).toHaveBeenCalledWith({
        email: 'newuser@example.com',
        password: 'password123',
        user_metadata: {
          firstName: 'Jane',
          lastName: 'Smith'
        },
        email_confirm: true
      })
    })

    it('should handle auth creation errors', async () => {
      const userData: CreateUserRequest = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'staff',
        restaurantId: 'restaurant-1'
      }

      mockSupabase.auth.admin.createUser.mockResolvedValue({
        data: { user: null },
        error: { message: 'Email already exists' }
      })

      await expect(UserService.createUser(userData)).rejects.toThrow('Failed to create user account')
    })
  })

  describe('updateUser', () => {
    it('should update user profile successfully', async () => {
      const updates: UpdateUserRequest = {
        firstName: 'Updated',
        lastName: 'Name',
        role: 'manager'
      }

      const mockUpdatedProfile = {
        id: 'user-1',
        email: 'user@example.com',
        firstName: 'Updated',
        lastName: 'Name',
        role: 'manager',
        restaurantId: 'restaurant-1',
        isActive: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }

      mockSupabase.auth.admin.updateUserById.mockResolvedValue({
        error: null
      })

      mockSupabase.from.mockReturnValue({
        update: vi.fn(() => ({
          eq: vi.fn(() => ({
            error: null
          }))
        }))
      })

      // Mock getUserProfile call
      vi.spyOn(UserService, 'getUserProfile').mockResolvedValue(mockUpdatedProfile)

      const result = await UserService.updateUser('user-1', updates)

      expect(result).toEqual(mockUpdatedProfile)
      expect(mockSupabase.auth.admin.updateUserById).toHaveBeenCalledWith('user-1', {
        user_metadata: {
          firstName: 'Updated',
          lastName: 'Name'
        }
      })
    })
  })

  describe('hasPermission', () => {
    it('should return true for owner with any permission', async () => {
      const mockProfile = {
        id: 'user-1',
        role: 'owner' as const,
        isActive: true,
        email: 'owner@example.com',
        restaurantId: 'restaurant-1',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }

      vi.spyOn(UserService, 'getUserProfile').mockResolvedValue(mockProfile)

      const result = await UserService.hasPermission('user-1', 'delete_users')
      expect(result).toBe(true)
    })

    it('should return false for staff with admin permission', async () => {
      const mockProfile = {
        id: 'user-1',
        role: 'staff' as const,
        isActive: true,
        email: 'staff@example.com',
        restaurantId: 'restaurant-1',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }

      vi.spyOn(UserService, 'getUserProfile').mockResolvedValue(mockProfile)

      const result = await UserService.hasPermission('user-1', 'create_users')
      expect(result).toBe(false)
    })

    it('should return false for inactive user', async () => {
      const mockProfile = {
        id: 'user-1',
        role: 'admin' as const,
        isActive: false,
        email: 'admin@example.com',
        restaurantId: 'restaurant-1',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      }

      vi.spyOn(UserService, 'getUserProfile').mockResolvedValue(mockProfile)

      const result = await UserService.hasPermission('user-1', 'manage_menu')
      expect(result).toBe(false)
    })
  })

  describe('deleteUser', () => {
    it('should delete user successfully', async () => {
      mockSupabase.auth.admin.deleteUser.mockResolvedValue({
        error: null
      })

      await expect(UserService.deleteUser('user-1')).resolves.not.toThrow()
      expect(mockSupabase.auth.admin.deleteUser).toHaveBeenCalledWith('user-1')
    })

    it('should handle delete errors', async () => {
      mockSupabase.auth.admin.deleteUser.mockResolvedValue({
        error: { message: 'User not found' }
      })

      await expect(UserService.deleteUser('user-1')).rejects.toThrow('Failed to delete user account')
    })
  })

  describe('getUserRole', () => {
    it('should return user role for restaurant', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn(() => ({
                  data: { role: 'admin' },
                  error: null
                }))
              }))
            }))
          }))
        }))
      })

      const result = await UserService.getUserRole('user-1', 'restaurant-1')
      expect(result).toBe('admin')
    })

    it('should return null when user has no role in restaurant', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                single: vi.fn(() => ({
                  data: null,
                  error: { code: 'PGRST116' }
                }))
              }))
            }))
          }))
        }))
      })

      const result = await UserService.getUserRole('user-1', 'restaurant-1')
      expect(result).toBeNull()
    })
  })
})