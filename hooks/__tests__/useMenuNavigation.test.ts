/**
 * Menu Navigation Hook Tests
 * Unit tests for navigation state management
 */

import { renderHook, act } from '@testing-library/react'
import { jest } from '@jest/globals'
import { useMenuNavigation } from '../useMenuNavigation'

// Mock Next.js router
const mockPush = jest.fn()
const mockReplace = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
  useSearchParams: () => ({
    get: jest.fn().mockReturnValue(null),
  }),
}))

describe('useMenuNavigation', () => {
  const branchId = 'PB-001'

  beforeEach(() => {
    jest.clearAllMocks()
    // Mock window.location
    Object.defineProperty(window, 'location', {
      value: {
        pathname: '/admin/menu',
        href: 'http://localhost/admin/menu',
      },
      writable: true,
    })
  })

  describe('Initial State', () => {
    it('should initialize with default state', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      expect(result.current.currentModule).toBe('dishes')
      expect(result.current.dishesView).toBe('table')
      expect(result.current.ingredientsView).toBe('table')
      expect(result.current.selectedDishId).toBeNull()
      expect(result.current.selectedIngredientId).toBeNull()
      expect(result.current.selectedCategoryId).toBeNull()
      expect(result.current.isEditing).toBe(false)
      expect(result.current.searchQuery).toBe('')
      expect(result.current.filters).toEqual({})
    })
  })

  describe('Module Navigation', () => {
    it('should navigate to different modules', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.navigateToModule('ingredients')
      })

      expect(result.current.currentModule).toBe('ingredients')
    })

    it('should clear selections when switching modules', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      // Set some selections
      act(() => {
        result.current.selectDish('dish-1')
        result.current.selectIngredient('ingredient-1')
      })

      // Switch to settings module
      act(() => {
        result.current.navigateToModule('settings')
      })

      expect(result.current.currentModule).toBe('settings')
      expect(result.current.selectedDishId).toBeNull()
      expect(result.current.selectedIngredientId).toBeNull()
    })
  })

  describe('View Management', () => {
    it('should change dishes view', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.setDishesView('grid')
      })

      expect(result.current.dishesView).toBe('grid')
    })

    it('should change ingredients view', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.setIngredientsView('categories')
      })

      expect(result.current.ingredientsView).toBe('categories')
    })

    it('should set editing mode when view is editor', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.setDishesView('editor')
      })

      expect(result.current.dishesView).toBe('editor')
      expect(result.current.isEditing).toBe(true)
    })
  })

  describe('Selection Management', () => {
    it('should select and deselect dishes', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.selectDish('dish-1')
      })

      expect(result.current.selectedDishId).toBe('dish-1')
      expect(result.current.currentModule).toBe('dishes')

      act(() => {
        result.current.selectDish(null)
      })

      expect(result.current.selectedDishId).toBeNull()
    })

    it('should select and deselect ingredients', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.selectIngredient('ingredient-1')
      })

      expect(result.current.selectedIngredientId).toBe('ingredient-1')
      expect(result.current.currentModule).toBe('ingredients')

      act(() => {
        result.current.selectIngredient(null)
      })

      expect(result.current.selectedIngredientId).toBeNull()
    })

    it('should clear other selections when selecting an item', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.selectDish('dish-1')
      })

      act(() => {
        result.current.selectIngredient('ingredient-1')
      })

      expect(result.current.selectedDishId).toBeNull()
      expect(result.current.selectedIngredientId).toBe('ingredient-1')
    })

    it('should select categories', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.selectCategory('category-1')
      })

      expect(result.current.selectedCategoryId).toBe('category-1')
    })
  })

  describe('Editing Mode', () => {
    it('should start and stop editing', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.startEditing()
      })

      expect(result.current.isEditing).toBe(true)

      act(() => {
        result.current.stopEditing()
      })

      expect(result.current.isEditing).toBe(false)
    })

    it('should start editing with item selection', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      // Set current module to dishes
      act(() => {
        result.current.navigateToModule('dishes')
      })

      act(() => {
        result.current.startEditing('dish-1')
      })

      expect(result.current.isEditing).toBe(true)
      expect(result.current.selectedDishId).toBe('dish-1')
    })
  })

  describe('Search and Filters', () => {
    it('should set search query', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.setSearchQuery('pizza')
      })

      expect(result.current.searchQuery).toBe('pizza')
    })

    it('should set and merge filters', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.setFilters({ category: 'main' })
      })

      expect(result.current.filters).toEqual({ category: 'main' })

      act(() => {
        result.current.setFilters({ status: 'active' })
      })

      expect(result.current.filters).toEqual({ category: 'main', status: 'active' })
    })

    it('should clear filters and search', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.setSearchQuery('pizza')
        result.current.setFilters({ category: 'main' })
      })

      act(() => {
        result.current.clearFilters()
      })

      expect(result.current.searchQuery).toBe('')
      expect(result.current.filters).toEqual({})
    })
  })

  describe('Navigation Actions', () => {
    it('should go back from editing mode', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.startEditing()
      })

      act(() => {
        result.current.goBack()
      })

      expect(result.current.isEditing).toBe(false)
    })

    it('should go back from item selection', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      act(() => {
        result.current.selectDish('dish-1')
      })

      act(() => {
        result.current.goBack()
      })

      expect(result.current.selectedDishId).toBeNull()
    })

    it('should reset to initial state', () => {
      const { result } = renderHook(() => useMenuNavigation(branchId))

      // Make some changes
      act(() => {
        result.current.navigateToModule('ingredients')
        result.current.selectIngredient('ingredient-1')
        result.current.setSearchQuery('test')
        result.current.setFilters({ category: 'main' })
      })

      act(() => {
        result.current.reset()
      })

      expect(result.current.currentModule).toBe('dishes')
      expect(result.current.selectedIngredientId).toBeNull()
      expect(result.current.searchQuery).toBe('')
      expect(result.current.filters).toEqual({})
    })
  })

  describe('Callbacks', () => {
    it('should call onNavigate callback when state changes', () => {
      const onNavigate = jest.fn()
      const { result } = renderHook(() => 
        useMenuNavigation(branchId, { onNavigate })
      )

      act(() => {
        result.current.navigateToModule('ingredients')
      })

      expect(onNavigate).toHaveBeenCalledWith(
        expect.objectContaining({
          currentModule: 'ingredients'
        })
      )
    })
  })

  describe('URL Persistence', () => {
    it('should not persist to URL when disabled', () => {
      renderHook(() => 
        useMenuNavigation(branchId, { persistToUrl: false })
      )

      expect(mockReplace).not.toHaveBeenCalled()
    })
  })
})