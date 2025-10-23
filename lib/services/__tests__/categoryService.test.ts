/**
 * CategoryService Unit Tests
 * Tests for category CRUD operations and database integration
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { CategoryService } from '../categoryService'

// Mock Supabase client
const mockSupabase = {
    from: vi.fn(),
    rpc: vi.fn()
}

// Mock the Supabase client import
vi.mock('@/lib/supabase/client', () => ({
    supabase: mockSupabase
}))

// Mock validation functions
vi.mock('@/lib/validation/categoryValidation', () => ({
    validateCreateCategory: vi.fn((data) => data),
    validateUpdateCategory: vi.fn((data) => data),
    validateBulkCategoryUpdate: vi.fn((data) => data),
    validateReorderCategories: vi.fn((data) => data),
    validateCategoryFilters: vi.fn((data) => data)
}))

describe('CategoryService', () => {
    const mockRestaurantId = 'test-restaurant-id'
    const mockCategoryId = 'test-category-id'

    const mockCategory = {
        id: mockCategoryId,
        restaurant_id: mockRestaurantId,
        name: 'Test Category',
        description: 'Test Description',
        sort_order: 1,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
    }

    beforeEach(() => {
        vi.clearAllMocks()
    })

    afterEach(() => {
        vi.resetAllMocks()
    })

    describe('getCategories', () => {
        it('should fetch categories successfully', async () => {
            const mockChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                order: vi.fn().mockReturnThis(),
                range: vi.fn().mockResolvedValue({
                    data: [mockCategory],
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.getCategories(mockRestaurantId)

            expect(result.success).toBe(true)
            expect(result.data).toEqual([mockCategory])
            expect(result.error).toBeNull()
            expect(mockSupabase.from).toHaveBeenCalledWith('categories')
        })

        it('should handle database errors', async () => {
            const mockError = { message: 'Database error' }
            const mockChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                order: vi.fn().mockReturnThis(),
                range: vi.fn().mockResolvedValue({
                    data: null,
                    error: mockError
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.getCategories(mockRestaurantId)

            expect(result.success).toBe(false)
            expect(result.data).toBeNull()
            expect(result.error).toContain('Database error')
        })

        it('should apply filters correctly', async () => {
            const mockChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                ilike: vi.fn().mockReturnThis(),
                order: vi.fn().mockReturnThis(),
                range: vi.fn().mockResolvedValue({
                    data: [mockCategory],
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const filters = {
                is_active: true,
                name_search: 'test',
                sort_by: 'name' as const,
                sort_direction: 'desc' as const
            }

            await CategoryService.getCategories(mockRestaurantId, filters)

            expect(mockChain.eq).toHaveBeenCalledWith('is_active', true)
            expect(mockChain.ilike).toHaveBeenCalledWith('name', '%test%')
            expect(mockChain.order).toHaveBeenCalledWith('name', { ascending: false })
        })
    })

    describe('getCategoriesWithDishCounts', () => {
        it('should fetch categories with dish counts', async () => {
            const mockCategoryWithDishes = {
                ...mockCategory,
                dishes: [{ count: 5 }]
            }

            const mockChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                order: vi.fn().mockResolvedValue({
                    data: [mockCategoryWithDishes],
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.getCategoriesWithDishCounts(mockRestaurantId)

            expect(result.success).toBe(true)
            expect(result.data).toHaveLength(1)
            expect(result.data![0]).toHaveProperty('dishCount', 1)
        })
    })

    describe('getCategory', () => {
        it('should fetch a single category', async () => {
            const mockChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                single: vi.fn().mockResolvedValue({
                    data: mockCategory,
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.getCategory(mockRestaurantId, mockCategoryId)

            expect(result.success).toBe(true)
            expect(result.data).toEqual(mockCategory)
            expect(mockChain.eq).toHaveBeenCalledWith('restaurant_id', mockRestaurantId)
            expect(mockChain.eq).toHaveBeenCalledWith('id', mockCategoryId)
        })
    })

    describe('createCategory', () => {
        it('should create a new category', async () => {
            const newCategoryData = {
                restaurant_id: mockRestaurantId,
                name: 'New Category',
                description: 'New Description',
                sort_order: 2,
                is_active: true
            }

            const mockChain = {
                insert: vi.fn().mockReturnThis(),
                select: vi.fn().mockReturnThis(),
                single: vi.fn().mockResolvedValue({
                    data: { ...newCategoryData, id: 'new-category-id' },
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.createCategory(newCategoryData)

            expect(result.success).toBe(true)
            expect(result.data).toHaveProperty('id', 'new-category-id')
            expect(mockChain.insert).toHaveBeenCalledWith(
                expect.objectContaining({
                    ...newCategoryData,
                    created_at: expect.any(String),
                    updated_at: expect.any(String)
                })
            )
        })

        it('should handle creation errors', async () => {
            const mockError = { message: 'Duplicate name' }
            const mockChain = {
                insert: vi.fn().mockReturnThis(),
                select: vi.fn().mockReturnThis(),
                single: vi.fn().mockResolvedValue({
                    data: null,
                    error: mockError
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.createCategory({
                restaurant_id: mockRestaurantId,
                name: 'Test Category'
            })

            expect(result.success).toBe(false)
            expect(result.error).toContain('Duplicate name')
        })
    })

    describe('updateCategory', () => {
        it('should update a category', async () => {
            const updates = {
                name: 'Updated Category',
                description: 'Updated Description'
            }

            const mockChain = {
                update: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                select: vi.fn().mockReturnThis(),
                single: vi.fn().mockResolvedValue({
                    data: { ...mockCategory, ...updates },
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.updateCategory(mockRestaurantId, mockCategoryId, updates)

            expect(result.success).toBe(true)
            expect(result.data).toMatchObject(updates)
            expect(mockChain.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    ...updates,
                    updated_at: expect.any(String)
                })
            )
        })
    })

    describe('deleteCategory', () => {
        it('should delete a category when no dishes exist', async () => {
            // Mock dishes check
            const mockDishesChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                limit: vi.fn().mockResolvedValue({
                    data: [],
                    error: null
                })
            }

            // Mock delete operation
            const mockDeleteChain = {
                delete: vi.fn().mockReturnThis(),
                eq: vi.fn().mockResolvedValue({
                    error: null
                })
            }

            mockSupabase.from
                .mockReturnValueOnce(mockDishesChain) // First call for dishes check
                .mockReturnValueOnce(mockDeleteChain) // Second call for delete

            const result = await CategoryService.deleteCategory(mockRestaurantId, mockCategoryId)

            expect(result.success).toBe(true)
            expect(result.error).toBeNull()
        })

        it('should prevent deletion when dishes exist', async () => {
            const mockDishesChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                limit: vi.fn().mockResolvedValue({
                    data: [{ id: 'dish-1' }],
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockDishesChain)

            const result = await CategoryService.deleteCategory(mockRestaurantId, mockCategoryId)

            expect(result.success).toBe(false)
            expect(result.error).toContain('Cannot delete category that contains dishes')
        })
    })

    describe('reorderCategories', () => {
        it('should reorder categories successfully', async () => {
            const categoryIds = ['cat-1', 'cat-2', 'cat-3']
            const reorderData = {
                restaurant_id: mockRestaurantId,
                categoryIds
            }

            // Mock RPC call failure (to test fallback)
            mockSupabase.rpc.mockResolvedValue({
                data: null,
                error: { message: 'RPC not found' }
            })

            // Mock individual updates
            const mockUpdateChain = {
                update: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                select: vi.fn().mockReturnThis(),
                single: vi.fn().mockResolvedValue({
                    data: mockCategory,
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockUpdateChain)

            const result = await CategoryService.reorderCategories(reorderData)

            expect(result.success).toBe(true)
            expect(mockUpdateChain.update).toHaveBeenCalledTimes(categoryIds.length)
        })
    })

    describe('moveCategoryUp', () => {
        it('should move category up in sort order', async () => {
            const currentCategory = { sort_order: 2 }
            const previousCategory = { id: 'prev-cat', sort_order: 1 }

            // Mock current category fetch
            const mockCurrentChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                single: vi.fn().mockResolvedValue({
                    data: currentCategory,
                    error: null
                })
            }

            // Mock previous category fetch
            const mockPreviousChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                lt: vi.fn().mockReturnThis(),
                order: vi.fn().mockReturnThis(),
                limit: vi.fn().mockReturnThis(),
                single: vi.fn().mockResolvedValue({
                    data: previousCategory,
                    error: null
                })
            }

            // Mock RPC call
            mockSupabase.rpc.mockResolvedValue({
                data: null,
                error: { message: 'RPC not found' }
            })

            // Mock update calls
            const mockUpdateChain = {
                update: vi.fn().mockReturnThis(),
                eq: vi.fn().mockResolvedValue({
                    error: null
                })
            }

            // Mock final getCategories call
            const mockGetCategoriesChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                order: vi.fn().mockReturnThis(),
                range: vi.fn().mockResolvedValue({
                    data: [mockCategory],
                    error: null
                })
            }

            mockSupabase.from
                .mockReturnValueOnce(mockCurrentChain)
                .mockReturnValueOnce(mockPreviousChain)
                .mockReturnValueOnce(mockUpdateChain)
                .mockReturnValueOnce(mockUpdateChain)
                .mockReturnValueOnce(mockGetCategoriesChain)

            const result = await CategoryService.moveCategoryUp(mockRestaurantId, mockCategoryId)

            expect(result.success).toBe(true)
        })

        it('should handle category already at top', async () => {
            const currentCategory = { sort_order: 0 }

            const mockCurrentChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                single: vi.fn().mockResolvedValue({
                    data: currentCategory,
                    error: null
                })
            }

            const mockPreviousChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                lt: vi.fn().mockReturnThis(),
                order: vi.fn().mockReturnThis(),
                limit: vi.fn().mockReturnThis(),
                single: vi.fn().mockResolvedValue({
                    data: null,
                    error: { message: 'No rows found' }
                })
            }

            const mockGetCategoriesChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                order: vi.fn().mockReturnThis(),
                range: vi.fn().mockResolvedValue({
                    data: [mockCategory],
                    error: null
                })
            }

            mockSupabase.from
                .mockReturnValueOnce(mockCurrentChain)
                .mockReturnValueOnce(mockPreviousChain)
                .mockReturnValueOnce(mockGetCategoriesChain)

            const result = await CategoryService.moveCategoryUp(mockRestaurantId, mockCategoryId)

            expect(result.success).toBe(true)
        })
    })

    describe('bulkUpdateCategories', () => {
        it('should update multiple categories', async () => {
            const bulkData = {
                categoryIds: ['cat-1', 'cat-2'],
                updates: { is_active: false }
            }

            const mockChain = {
                update: vi.fn().mockReturnThis(),
                eq: vi.fn().mockResolvedValue({
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.bulkUpdateCategories(mockRestaurantId, bulkData)

            expect(result.success).toBe(true)
            expect(result.data?.processedCount).toBe(2)
            expect(result.data?.errors).toHaveLength(0)
        })

        it('should handle partial failures in bulk update', async () => {
            const bulkData = {
                categoryIds: ['cat-1', 'cat-2'],
                updates: { is_active: false }
            }

            const mockChain = {
                update: vi.fn().mockReturnThis(),
                eq: vi.fn()
                    .mockResolvedValueOnce({ error: null }) // First update succeeds
                    .mockResolvedValueOnce({ error: { message: 'Update failed' } }) // Second fails
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.bulkUpdateCategories(mockRestaurantId, bulkData)

            expect(result.success).toBe(true)
            expect(result.data?.processedCount).toBe(1)
            expect(result.data?.errors).toHaveLength(1)
            expect(result.data?.success).toBe(false)
        })
    })

    describe('getDishCountByCategory', () => {
        it('should return dish counts by category', async () => {
            const mockDishes = [
                { category_id: 'cat-1' },
                { category_id: 'cat-1' },
                { category_id: 'cat-2' },
                { category_id: null }
            ]

            const mockChain = {
                select: vi.fn().mockReturnThis(),
                eq: vi.fn().mockReturnThis(),
                not: vi.fn().mockResolvedValue({
                    data: mockDishes,
                    error: null
                })
            }

            mockSupabase.from.mockReturnValue(mockChain)

            const result = await CategoryService.getDishCountByCategory(mockRestaurantId)

            expect(result.success).toBe(true)
            expect(result.data).toEqual({
                'cat-1': 2,
                'cat-2': 1
            })
        })
    })
})