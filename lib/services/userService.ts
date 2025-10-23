import { supabase } from '@/lib/supabase/client'
import type { AuthUser } from '@/lib/auth/authService'

export interface UserProfile {
  id: string
  email?: string
  phone?: string
  firstName?: string
  lastName?: string
  role: 'owner' | 'admin' | 'manager' | 'staff' | 'user'
  restaurantId: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateUserRequest {
  email: string
  password: string
  firstName?: string
  lastName?: string
  role: 'owner' | 'admin' | 'manager' | 'staff' | 'user'
  restaurantId: string
}

export interface UpdateUserRequest {
  firstName?: string
  lastName?: string
  role?: 'owner' | 'admin' | 'manager' | 'staff' | 'user'
  isActive?: boolean
}

export interface UserSession {
  id: string
  userId: string
  sessionId: string
  ipAddress?: string
  userAgent?: string
  lastActivity: string
  expiresAt: string
  isActive: boolean
}

export class UserService {
  /**
   * Get all users for a restaurant
   */
  static async getUsers(restaurantId: string): Promise<UserProfile[]> {
    try {
      const { data, error } = await supabase
        .from('restaurant_users')
        .select(`
          id,
          role,
          is_active,
          created_at,
          updated_at,
          restaurant_id,
          user_id,
          auth_users:user_id (
            id,
            email,
            phone,
            raw_user_meta_data
          )
        `)
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false })

      if (error) throw error

      return data?.map(user => ({
        id: user.user_id,
        email: user.auth_users?.email,
        phone: user.auth_users?.phone,
        firstName: user.auth_users?.raw_user_meta_data?.firstName,
        lastName: user.auth_users?.raw_user_meta_data?.lastName,
        role: user.role as UserProfile['role'],
        restaurantId: user.restaurant_id,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at
      })) || []
    } catch (error) {
      console.error('Error fetching users:', error)
      throw new Error('Failed to fetch users')
    }
  }

  /**
   * Get user profile by ID
   */
  static async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('restaurant_users')
        .select(`
          id,
          role,
          is_active,
          created_at,
          updated_at,
          restaurant_id,
          user_id,
          auth_users:user_id (
            id,
            email,
            phone,
            raw_user_meta_data
          )
        `)
        .eq('user_id', userId)
        .single()

      if (error) throw error

      if (!data) return null

      return {
        id: data.user_id,
        email: data.auth_users?.email,
        phone: data.auth_users?.phone,
        firstName: data.auth_users?.raw_user_meta_data?.firstName,
        lastName: data.auth_users?.raw_user_meta_data?.lastName,
        role: data.role as UserProfile['role'],
        restaurantId: data.restaurant_id,
        isActive: data.is_active,
        createdAt: data.created_at,
        updatedAt: data.updated_at
      }
    } catch (error) {
      console.error('Error fetching user profile:', error)
      return null
    }
  }

  /**
   * Create new user account
   */
  static async createUser(userData: CreateUserRequest): Promise<UserProfile> {
    try {
      // Create user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: userData.email,
        password: userData.password,
        user_metadata: {
          firstName: userData.firstName,
          lastName: userData.lastName
        },
        email_confirm: true // Auto-confirm email for admin-created users
      })

      if (authError) throw authError
      if (!authData.user) throw new Error('Failed to create user')

      // Create restaurant_users record
      const { data: restaurantUserData, error: restaurantUserError } = await supabase
        .from('restaurant_users')
        .insert({
          user_id: authData.user.id,
          restaurant_id: userData.restaurantId,
          role: userData.role,
          is_active: true
        })
        .select()
        .single()

      if (restaurantUserError) {
        // Cleanup: delete the auth user if restaurant_users creation fails
        await supabase.auth.admin.deleteUser(authData.user.id)
        throw restaurantUserError
      }

      return {
        id: authData.user.id,
        email: authData.user.email,
        phone: authData.user.phone,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: userData.role,
        restaurantId: userData.restaurantId,
        isActive: true,
        createdAt: restaurantUserData.created_at,
        updatedAt: restaurantUserData.updated_at
      }
    } catch (error) {
      console.error('Error creating user:', error)
      throw new Error('Failed to create user account')
    }
  }

  /**
   * Update user profile
   */
  static async updateUser(userId: string, updates: UpdateUserRequest): Promise<UserProfile> {
    try {
      // Update user metadata in Supabase Auth if firstName/lastName changed
      if (updates.firstName !== undefined || updates.lastName !== undefined) {
        const { error: authError } = await supabase.auth.admin.updateUserById(userId, {
          user_metadata: {
            firstName: updates.firstName,
            lastName: updates.lastName
          }
        })

        if (authError) throw authError
      }

      // Update restaurant_users record
      const updateData: any = {}
      if (updates.role !== undefined) updateData.role = updates.role
      if (updates.isActive !== undefined) updateData.is_active = updates.isActive

      if (Object.keys(updateData).length > 0) {
        const { error: restaurantUserError } = await supabase
          .from('restaurant_users')
          .update(updateData)
          .eq('user_id', userId)

        if (restaurantUserError) throw restaurantUserError
      }

      // Fetch and return updated profile
      const updatedProfile = await this.getUserProfile(userId)
      if (!updatedProfile) throw new Error('Failed to fetch updated profile')

      return updatedProfile
    } catch (error) {
      console.error('Error updating user:', error)
      throw new Error('Failed to update user profile')
    }
  }

  /**
   * Delete user account
   */
  static async deleteUser(userId: string): Promise<void> {
    try {
      // Delete from Supabase Auth (this will cascade to restaurant_users due to foreign key)
      const { error } = await supabase.auth.admin.deleteUser(userId)
      
      if (error) throw error
    } catch (error) {
      console.error('Error deleting user:', error)
      throw new Error('Failed to delete user account')
    }
  }

  /**
   * Deactivate user account (soft delete)
   */
  static async deactivateUser(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('restaurant_users')
        .update({ is_active: false })
        .eq('user_id', userId)

      if (error) throw error
    } catch (error) {
      console.error('Error deactivating user:', error)
      throw new Error('Failed to deactivate user account')
    }
  }

  /**
   * Activate user account
   */
  static async activateUser(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('restaurant_users')
        .update({ is_active: true })
        .eq('user_id', userId)

      if (error) throw error
    } catch (error) {
      console.error('Error activating user:', error)
      throw new Error('Failed to activate user account')
    }
  }

  /**
   * Check if user has permission for a specific action
   */
  static async hasPermission(
    userId: string, 
    action: 'create_users' | 'edit_users' | 'delete_users' | 'manage_menu' | 'manage_orders' | 'view_analytics'
  ): Promise<boolean> {
    try {
      const profile = await this.getUserProfile(userId)
      if (!profile || !profile.isActive) return false

      const permissions: Record<UserProfile['role'], string[]> = {
        owner: ['create_users', 'edit_users', 'delete_users', 'manage_menu', 'manage_orders', 'view_analytics'],
        admin: ['create_users', 'edit_users', 'manage_menu', 'manage_orders', 'view_analytics'],
        manager: ['manage_menu', 'manage_orders', 'view_analytics'],
        staff: ['manage_orders'],
        user: []
      }

      return permissions[profile.role]?.includes(action) || false
    } catch (error) {
      console.error('Error checking permissions:', error)
      return false
    }
  }

  /**
   * Get user's role for a specific restaurant
   */
  static async getUserRole(userId: string, restaurantId: string): Promise<UserProfile['role'] | null> {
    try {
      const { data, error } = await supabase
        .from('restaurant_users')
        .select('role')
        .eq('user_id', userId)
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .single()

      if (error) return null

      return data?.role as UserProfile['role'] || null
    } catch (error) {
      console.error('Error getting user role:', error)
      return null
    }
  }

  /**
   * Change user password (admin function)
   */
  static async changeUserPassword(userId: string, newPassword: string): Promise<void> {
    try {
      const { error } = await supabase.auth.admin.updateUserById(userId, {
        password: newPassword
      })

      if (error) throw error
    } catch (error) {
      console.error('Error changing user password:', error)
      throw new Error('Failed to change user password')
    }
  }

  /**
   * Send password reset email
   */
  static async sendPasswordReset(email: string): Promise<void> {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`
      })

      if (error) throw error
    } catch (error) {
      console.error('Error sending password reset:', error)
      throw new Error('Failed to send password reset email')
    }
  }
}