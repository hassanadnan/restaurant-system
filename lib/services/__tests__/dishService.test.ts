/**
 * DishService Tests
 * Tests for dish CRUD operations with Supabase integration
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { DishService } from '../dishService'
import { supabase } from '@/lib/supabase/client'
import type { Dish } from '@/lib/types'

// Mock Supabase client
vi.mock('@/lib/supabase/client', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      or: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      single: vi.fn(),
    })),
  },
}))

const mockSupabase = supabase as any

describe('DishService', () => {
  const mockRestaurantId = 'test-restaurant-id'
  const mockDishId = 'test-dish-id'
  
  const mockDishRow = {
    id: mockDishId,
    restaurant_id: mockRestaurantId,
    category_id: 'test-category-id',
    number: '001',
    name: 'Test Dish',
    description: 'Test description',
    base_price: 150.00,
    vat_code: '25%',
    vat_rate: 0.25,
    stock_status: 'available',
    show_choose_drink: false,
    image_ids: [],
    sort_index: 0,
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    category: { id: 'test-category-id', name: 'Test Category' }
  }

  const mockLegacyDish: Partial<Dish> = {
    number: '001',
    name: 'Test Dish',
    description: 'Test description',
    categoryId: 'test-category-id',
    price: 150.00,
    choose_drink_flag: false,
    stock_status: 'in_stock',
    imageIds: []
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('getDishes', () => {
    it('should fetch all dishes for a restaurant', async () => {
      const mockChain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: [mockDishRow], error: null })
      }
      
      mockSupabase.from.mockReturnValue(mockChain)

      const result = await DishService.getDishes(mockRestaurantId)

      expect(mockSupabase.from).toHaveBeenCalledWith('dishes')
      expect(mockChain.select).toHaveBeenCalledWith(expect.stringContaining('category:categories'))
      expect(mockChain.eq).toHaveBeenCalledWith('restaurant_id', mockRestaurantId)
      expect(mockChain.eq).toHaveBeenCalledWith('is_active', true)
      expect(mockChain.order).toHaveBeenCalledWith('sort_index', { ascending: true })
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('Test Dish')
    })

    it('should handle database errors', async () => {
      const mockChain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: null, error: { message: 'Database error' } })
      }
      
      mockSupabase.from.mockReturnValue(mockChain)

      await expect(DishService.getDishes(mockRestaurantId)).rejects.toThrow('Failed to fetch dishes: Database error')
    })
  })

  describe('getDishById', () => {
    it('should fetch a single dish by ID', async () => {
      const mockChain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: mockDishRow, error: null })
      }
      
      mockSupabase.from.mockReturnValue(mockChain)

      const result = await DishService.getDishById(mockDishId, mockRestaurantId)

      expect(mockSupabase.from).toHaveBeenCalledWith('dishes')
      expect(mockChain.eq).toHaveBeenCalledWith('id', mockDishId)
      expect(mockChain.eq).toHaveBeenCalledWith('restaurant_id', mockRestaurantId)
      expect(result?.name).toBe('Test Dish')
    })

    it('should return null when dish not found', async () => {
      const mockChain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } })
      }
      
      mockSupabase.from.mockReturnValue(mockChain)

      const result = await DishService.getDishById(mockDishId, mockRestaurantId)

      expect(result).toBeNull()
    })
  })

  describe('createDish', () => {
    it('should create a new dish', async () => {
      const mockChain = {
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: mockDishRow, error: null })
      }
      
      mockSupabase.from.mockReturnValue(mockChain)

      const result = await DishService.createDish(mockLegacyDish, mockRestaurantId)

      expect(mockSupabase.from).toHaveBeenCalledWith('dishes')
      expect(mockChain.insert).toHaveBeenCalledWith(expect.objectContaining({
        restaurant_id: mockRestaurantId,
        name: 'Test Dish',
        number: '001'
      }))
      expect(result.name).toBe('Test Dish')
    })

    it('should handle validation errors', async () => {
      const invalidDish = { ...mockLegacyDish, name: '' } // Invalid name

      await expect(DishService.createDish(invalidDish, mockRestaurantId)).rejects.toThrow()
    })
  })

  describe('updateDish', () => {
    it('should update an existing dish', async () => {
      const updates = { name: 'Updated Dish Name' }
      const updatedDishRow = { ...mockDishRow, name: 'Updated Dish Name' }
      
      const mockChain = {
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: updatedDishRow, error: null })
      }
      
      mockSupabase.from.mockReturnValue(mockChain)

      const result = await DishService.updateDish(mockDishId, updates, mockRestaurantId)

      expect(mockSupabase.from).toHaveBeenCalledWith('dishes')
      expect(mockChain.update).toHaveBeenCalledWith(expect.objectContaining({
        name: 'Updated Dish Name'
      }))
      expect(mockChain.eq).toHaveBeenCalledWith('id', mockDishId)
      expect(mockChain.eq).toHaveBeenCalledWith('restaurant_id', mockRestaurantId)
      expect(result.name).toBe('Updated Dish Name')
    })
  })

  describe('deleteDish', () => {
    it('should soft delete a dish', async () => {
      const mockChain = {
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        mockResolvedValue: vi.fn().mockResolvedValue({ error: null })
      }
      
      // Mock the chain to return the resolved value
      mockChain.eq.mockResolvedValue({ error: null })
      mockSupabase.from.mockReturnValue(mockChain)

      await DishService.deleteDish(mockDishId, mockRestaurantId)

      expect(mockSupabase.from).toHaveBeenCalledWith('dishes')
      expect(mockChain.update).toHaveBeenCalledWith(expect.objectContaining({
        is_active: false
      }))
      expect(mockChain.eq).toHaveBeenCalledWith('id', mockDishId)
      expect(mockChain.eq).toHaveBeenCalledWith('restaurant_id', mockRestaurantId)
    })
  })

  describe('searchDishes', () => {
    it('should search dishes by name or description', async () => {
      const query = 'test'
      
      const mockChain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        or: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: [mockDishRow], error: null })
      }
      
      mockSupabase.from.mockReturnValue(mockChain)

      const result = await DishService.searchDishes(query, mockRestaurantId)

      expect(mockSupabase.from).toHaveBeenCalledWith('dishes')
      expect(mockChain.or).toHaveBeenCalledWith(`name.ilike.%${query}%,description.ilike.%${query}%`)
      expect(result).toHaveLength(1)
    })
  })

  describe('updateDishStock', () => {
    it('should update dish stock status', async () => {
      const mockChain = {
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        mockResolvedValue: vi.fn().mockResolvedValue({ error: null })
      }
      
      mockChain.eq.mockResolvedValue({ error: null })
      mockSupabase.from.mockReturnValue(mockChain)

      await DishService.updateDishStock(mockDishId, 'unavailable', mockRestaurantId)

      expect(mockSupabase.from).toHaveBeenCalledWith('dishes')
      expect(mockChain.update).toHaveBeenCalledWith(expect.objectContaining({
        stock_status: 'unavailable'
      }))
    })
  })

  describe('bulkUpdateDishes', () => {
    it('should bulk update multiple dishes', async () => {
      const dishIds = ['dish1', 'dish2']
      const updates = { stock_status: 'unavailable' as const }
      
      const mockChain = {
        update: vi.fn().mockReturnThis(),
        in: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        mockResolvedValue: vi.fn().mockResolvedValue({ data: [mockDishRow], error: null })
      }
      
      mockChain.select.mockResolvedValue({ data: [mockDishRow], error: null })
      mockSupabase.from.mockReturnValue(mockChain)

      const result = await DishService.bulkUpdateDishes(dishIds, updates, mockRestaurantId)

      expect(mockSupabase.from).toHaveBeenCalledWith('dishes')
      expect(mockChain.in).toHaveBeenCalledWith('id', dishIds)
      expect(result).toHaveLength(1)
    })
  })

  describe('getDishCountByCategory', () => {
    it('should return dish count by category', async () => {
      const mockData = [
        { category_id: 'cat1' },
        { category_id: 'cat1' },
        { category_id: 'cat2' }
      ]
      
      const mockChain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        mockResolvedValue: vi.fn().mockResolvedValue({ data: mockData, error: null })
      }
      
      mockChain.eq.mockResolvedValue({ data: mockData, error: null })
      mockSupabase.from.mockReturnValue(mockChain)

      const result = await DishService.getDishCountByCategory(mockRestaurantId)

      expect(result).toEqual({
        'cat1': 2,
        'cat2': 1
      })
    })
  })
})