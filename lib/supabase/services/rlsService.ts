import { supabase, createServerSupabaseClient } from '../client'
import type { Database } from '../database.types'

type UserRole = Database['public']['Tables']['user_roles']['Row']
type UserRoleInsert = Database['public']['Tables']['user_roles']['Insert']

export interface UserPermissions {
  canManageMenu: boolean
  canManageOrders: boolean
  canManageUsers: boolean
  canManageSettings: boolean
  canViewReports: boolean
}

export class RLSService {
  /**
   * Get user's role for a specific restaurant
   */
  static async getUserRole(restaurantId: string, userId?: string): Promise<UserRole | null> {
    const { data, error } = await supabase
      .from('user_roles')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('user_id', userId || (await supabase.auth.getUser()).data.user?.id)
      .eq('is_active', true)
      .single()

    if (error && error.code !== 'PGRST116') {
      throw error
    }

    return data
  }

  /**
   * Get all restaurants the current user has access to
   */
  static async getUserRestaurants(): Promise<string[]> {
    const { data, error } = await supabase
      .from('user_roles')
      .select('restaurant_id')
      .eq('is_active', true)

    if (error) throw error

    return data.map(role => role.restaurant_id)
  }

  /**
   * Check if user has minimum required role level
   */
  static async hasMinimumRole(
    restaurantId: string, 
    minimumRole: 'staff' | 'manager' | 'admin' | 'owner'
  ): Promise<boolean> {
    const roleHierarchy = {
      staff: 1,
      manager: 2,
      admin: 3,
      owner: 4
    }

    const userRole = await this.getUserRole(restaurantId)
    if (!userRole) return false

    const userLevel = roleHierarchy[userRole.role as keyof typeof roleHierarchy] || 0
    const requiredLevel = roleHierarchy[minimumRole] || 0

    return userLevel >= requiredLevel
  }

  /**
   * Get user permissions based on their role
   */
  static async getUserPermissions(restaurantId: string): Promise<UserPermissions> {
    const userRole = await this.getUserRole(restaurantId)
    
    if (!userRole) {
      return {
        canManageMenu: false,
        canManageOrders: false,
        canManageUsers: false,
        canManageSettings: false,
        canViewReports: false
      }
    }

    const rolePermissions: Record<string, UserPermissions> = {
      staff: {
        canManageMenu: true,
        canManageOrders: true,
        canManageUsers: false,
        canManageSettings: false,
        canViewReports: false
      },
      manager: {
        canManageMenu: true,
        canManageOrders: true,
        canManageUsers: false,
        canManageSettings: true,
        canViewReports: true
      },
      admin: {
        canManageMenu: true,
        canManageOrders: true,
        canManageUsers: true,
        canManageSettings: true,
        canViewReports: true
      },
      owner: {
        canManageMenu: true,
        canManageOrders: true,
        canManageUsers: true,
        canManageSettings: true,
        canViewReports: true
      }
    }

    // Merge custom permissions from database if they exist
    const basePermissions = rolePermissions[userRole.role] || rolePermissions.staff
    const customPermissions = userRole.permissions as Partial<UserPermissions> || {}

    return {
      ...basePermissions,
      ...customPermissions
    }
  }

  /**
   * Add user to restaurant with specified role (admin+ required)
   */
  static async addUserToRestaurant(
    restaurantId: string,
    userId: string,
    role: 'staff' | 'manager' | 'admin' | 'owner' = 'staff'
  ): Promise<UserRole> {
    // Use server client for admin operations
    const serverClient = createServerSupabaseClient()
    
    const { data, error } = await serverClient.rpc('add_user_to_restaurant', {
      target_user_id: userId,
      target_restaurant_id: restaurantId,
      user_role: role
    })

    if (error) throw error

    // Return the created/updated role
    const { data: roleData, error: roleError } = await serverClient
      .from('user_roles')
      .select('*')
      .eq('user_id', userId)
      .eq('restaurant_id', restaurantId)
      .single()

    if (roleError) throw roleError
    return roleData
  }

  /**
   * Remove user from restaurant (admin+ required)
   */
  static async removeUserFromRestaurant(
    restaurantId: string,
    userId: string
  ): Promise<void> {
    const serverClient = createServerSupabaseClient()
    
    const { error } = await serverClient.rpc('remove_user_from_restaurant', {
      target_user_id: userId,
      target_restaurant_id: restaurantId
    })

    if (error) throw error
  }

  /**
   * Update user role in restaurant (admin+ required)
   */
  static async updateUserRole(
    restaurantId: string,
    userId: string,
    newRole: 'staff' | 'manager' | 'admin' | 'owner',
    customPermissions?: Partial<UserPermissions>
  ): Promise<UserRole> {
    const { data, error } = await supabase
      .from('user_roles')
      .update({
        role: newRole,
        permissions: customPermissions || {},
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .eq('restaurant_id', restaurantId)
      .select()
      .single()

    if (error) throw error
    return data
  }

  /**
   * Setup initial restaurant owner (used during restaurant creation)
   */
  static async setupRestaurantOwner(
    restaurantId: string,
    ownerId: string
  ): Promise<void> {
    const serverClient = createServerSupabaseClient()
    
    const { error } = await serverClient.rpc('setup_restaurant_owner', {
      restaurant_id: restaurantId,
      owner_user_id: ownerId
    })

    if (error) throw error
  }

  /**
   * Get all users for a restaurant (admin+ required)
   */
  static async getRestaurantUsers(restaurantId: string): Promise<UserRole[]> {
    const { data, error } = await supabase
      .from('user_roles')
      .select(`
        *,
        user:auth.users(id, email, created_at)
      `)
      .eq('restaurant_id', restaurantId)
      .eq('is_active', true)
      .order('role', { ascending: false })
      .order('created_at', { ascending: true })

    if (error) throw error
    return data || []
  }

  /**
   * Test RLS policies by attempting various operations
   */
  static async testRLSPolicies(restaurantId: string): Promise<{
    canReadRestaurant: boolean
    canReadCategories: boolean
    canReadDishes: boolean
    canReadOrders: boolean
    canWriteCategories: boolean
    canWriteDishes: boolean
    canWriteOrders: boolean
    userRole: string | null
  }> {
    const results = {
      canReadRestaurant: false,
      canReadCategories: false,
      canReadDishes: false,
      canReadOrders: false,
      canWriteCategories: false,
      canWriteDishes: false,
      canWriteOrders: false,
      userRole: null as string | null
    }

    try {
      // Test restaurant read access
      const { data: restaurant } = await supabase
        .from('restaurants')
        .select('id')
        .eq('id', restaurantId)
        .single()
      results.canReadRestaurant = !!restaurant

      // Test categories read access
      const { data: categories } = await supabase
        .from('categories')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .limit(1)
      results.canReadCategories = Array.isArray(categories)

      // Test dishes read access
      const { data: dishes } = await supabase
        .from('dishes')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .limit(1)
      results.canReadDishes = Array.isArray(dishes)

      // Test orders read access
      const { data: orders } = await supabase
        .from('orders')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .limit(1)
      results.canReadOrders = Array.isArray(orders)

      // Get user role
      const userRole = await this.getUserRole(restaurantId)
      results.userRole = userRole?.role || null

      // Test write access (only if user has a role)
      if (userRole) {
        // Test category write
        try {
          const { error: categoryError } = await supabase
            .from('categories')
            .insert({
              restaurant_id: restaurantId,
              name: 'RLS Test Category',
              description: 'Test category for RLS validation'
            })
          results.canWriteCategories = !categoryError
          
          // Clean up test category
          if (!categoryError) {
            await supabase
              .from('categories')
              .delete()
              .eq('restaurant_id', restaurantId)
              .eq('name', 'RLS Test Category')
          }
        } catch {
          results.canWriteCategories = false
        }

        // Test dish write
        try {
          const { error: dishError } = await supabase
            .from('dishes')
            .insert({
              restaurant_id: restaurantId,
              number: 'RLS-TEST',
              name: 'RLS Test Dish',
              base_price: 100,
              vat_code: '25%',
              vat_rate: 0.25,
              stock_status: 'available'
            })
          results.canWriteDishes = !dishError
          
          // Clean up test dish
          if (!dishError) {
            await supabase
              .from('dishes')
              .delete()
              .eq('restaurant_id', restaurantId)
              .eq('number', 'RLS-TEST')
          }
        } catch {
          results.canWriteDishes = false
        }

        // Test order write
        try {
          const { error: orderError } = await supabase
            .from('orders')
            .insert({
              restaurant_id: restaurantId,
              order_number: 'RLS-TEST-001',
              customer_name: 'RLS Test Customer',
              customer_phone: '+46701234567',
              order_type: 'pickup',
              status: 'pending',
              subtotal: 100,
              tax_amount: 25,
              total_amount: 125
            })
          results.canWriteOrders = !orderError
          
          // Clean up test order
          if (!orderError) {
            await supabase
              .from('orders')
              .delete()
              .eq('restaurant_id', restaurantId)
              .eq('order_number', 'RLS-TEST-001')
          }
        } catch {
          results.canWriteOrders = false
        }
      }
    } catch (error) {
      console.error('RLS test error:', error)
    }

    return results
  }
}