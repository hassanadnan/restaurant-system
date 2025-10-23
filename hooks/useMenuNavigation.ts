/**
 * Menu Navigation Hook
 * Manages navigation state and routing within menu management
 */

'use client'

import { useState, useCallback, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export type MenuModule = 'dishes' | 'ingredients' | 'settings'
export type DishesView = 'table' | 'grid' | 'editor'
export type IngredientsView = 'table' | 'categories' | 'editor'

interface MenuNavigationState {
  currentModule: MenuModule
  dishesView: DishesView
  ingredientsView: IngredientsView
  selectedDishId: string | null
  selectedIngredientId: string | null
  selectedCategoryId: string | null
  isEditing: boolean
  searchQuery: string
  filters: Record<string, any>
}

interface MenuNavigationActions {
  navigateToModule: (module: MenuModule) => void
  setDishesView: (view: DishesView) => void
  setIngredientsView: (view: IngredientsView) => void
  selectDish: (dishId: string | null) => void
  selectIngredient: (ingredientId: string | null) => void
  selectCategory: (categoryId: string | null) => void
  startEditing: (itemId?: string) => void
  stopEditing: () => void
  setSearchQuery: (query: string) => void
  setFilters: (filters: Record<string, any>) => void
  clearFilters: () => void
  goBack: () => void
  reset: () => void
}

const initialState: MenuNavigationState = {
  currentModule: 'dishes',
  dishesView: 'table',
  ingredientsView: 'table',
  selectedDishId: null,
  selectedIngredientId: null,
  selectedCategoryId: null,
  isEditing: false,
  searchQuery: '',
  filters: {},
}

export function useMenuNavigation(
  branchId: string,
  options: {
    persistToUrl?: boolean
    onNavigate?: (state: MenuNavigationState) => void
  } = {}
): MenuNavigationState & MenuNavigationActions {
  const { persistToUrl = true, onNavigate } = options
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Initialize state from URL params if available
  const [state, setState] = useState<MenuNavigationState>(() => {
    if (!persistToUrl || typeof window === 'undefined') {
      return initialState
    }

    return {
      currentModule: (searchParams.get('module') as MenuModule) || initialState.currentModule,
      dishesView: (searchParams.get('dishesView') as DishesView) || initialState.dishesView,
      ingredientsView: (searchParams.get('ingredientsView') as IngredientsView) || initialState.ingredientsView,
      selectedDishId: searchParams.get('dishId') || initialState.selectedDishId,
      selectedIngredientId: searchParams.get('ingredientId') || initialState.selectedIngredientId,
      selectedCategoryId: searchParams.get('categoryId') || initialState.selectedCategoryId,
      isEditing: searchParams.get('editing') === 'true',
      searchQuery: searchParams.get('search') || initialState.searchQuery,
      filters: searchParams.get('filters') ? JSON.parse(searchParams.get('filters')!) : initialState.filters,
    }
  })

  // Update URL when state changes
  useEffect(() => {
    if (!persistToUrl) return

    const params = new URLSearchParams()
    
    if (state.currentModule !== initialState.currentModule) {
      params.set('module', state.currentModule)
    }
    
    if (state.dishesView !== initialState.dishesView) {
      params.set('dishesView', state.dishesView)
    }
    
    if (state.ingredientsView !== initialState.ingredientsView) {
      params.set('ingredientsView', state.ingredientsView)
    }
    
    if (state.selectedDishId) {
      params.set('dishId', state.selectedDishId)
    }
    
    if (state.selectedIngredientId) {
      params.set('ingredientId', state.selectedIngredientId)
    }
    
    if (state.selectedCategoryId) {
      params.set('categoryId', state.selectedCategoryId)
    }
    
    if (state.isEditing) {
      params.set('editing', 'true')
    }
    
    if (state.searchQuery) {
      params.set('search', state.searchQuery)
    }
    
    if (Object.keys(state.filters).length > 0) {
      params.set('filters', JSON.stringify(state.filters))
    }

    const newUrl = `${window.location.pathname}?${params.toString()}`
    
    // Only update if URL actually changed
    if (newUrl !== window.location.href) {
      router.replace(newUrl, { scroll: false })
    }
  }, [state, persistToUrl, router])

  // Call onNavigate callback when state changes
  useEffect(() => {
    onNavigate?.(state)
  }, [state, onNavigate])

  // Navigation actions
  const navigateToModule = useCallback((module: MenuModule) => {
    setState(prev => ({
      ...prev,
      currentModule: module,
      // Clear selections when switching modules
      selectedDishId: module === 'dishes' ? prev.selectedDishId : null,
      selectedIngredientId: module === 'ingredients' ? prev.selectedIngredientId : null,
      isEditing: false,
    }))
  }, [])

  const setDishesView = useCallback((view: DishesView) => {
    setState(prev => ({
      ...prev,
      dishesView: view,
      isEditing: view === 'editor',
    }))
  }, [])

  const setIngredientsView = useCallback((view: IngredientsView) => {
    setState(prev => ({
      ...prev,
      ingredientsView: view,
      isEditing: view === 'editor',
    }))
  }, [])

  const selectDish = useCallback((dishId: string | null) => {
    setState(prev => ({
      ...prev,
      selectedDishId: dishId,
      selectedIngredientId: null, // Clear other selections
      currentModule: 'dishes',
    }))
  }, [])

  const selectIngredient = useCallback((ingredientId: string | null) => {
    setState(prev => ({
      ...prev,
      selectedIngredientId: ingredientId,
      selectedDishId: null, // Clear other selections
      currentModule: 'ingredients',
    }))
  }, [])

  const selectCategory = useCallback((categoryId: string | null) => {
    setState(prev => ({
      ...prev,
      selectedCategoryId: categoryId,
    }))
  }, [])

  const startEditing = useCallback((itemId?: string) => {
    setState(prev => ({
      ...prev,
      isEditing: true,
      ...(itemId && prev.currentModule === 'dishes' && { selectedDishId: itemId }),
      ...(itemId && prev.currentModule === 'ingredients' && { selectedIngredientId: itemId }),
    }))
  }, [])

  const stopEditing = useCallback(() => {
    setState(prev => ({
      ...prev,
      isEditing: false,
    }))
  }, [])

  const setSearchQuery = useCallback((query: string) => {
    setState(prev => ({
      ...prev,
      searchQuery: query,
    }))
  }, [])

  const setFilters = useCallback((filters: Record<string, any>) => {
    setState(prev => ({
      ...prev,
      filters: { ...prev.filters, ...filters },
    }))
  }, [])

  const clearFilters = useCallback(() => {
    setState(prev => ({
      ...prev,
      filters: {},
      searchQuery: '',
    }))
  }, [])

  const goBack = useCallback(() => {
    setState(prev => {
      if (prev.isEditing) {
        return { ...prev, isEditing: false }
      }
      
      if (prev.selectedDishId || prev.selectedIngredientId) {
        return {
          ...prev,
          selectedDishId: null,
          selectedIngredientId: null,
        }
      }
      
      return prev
    })
  }, [])

  const reset = useCallback(() => {
    setState(initialState)
  }, [])

  return {
    ...state,
    navigateToModule,
    setDishesView,
    setIngredientsView,
    selectDish,
    selectIngredient,
    selectCategory,
    startEditing,
    stopEditing,
    setSearchQuery,
    setFilters,
    clearFilters,
    goBack,
    reset,
  }
}

// Utility hook for breadcrumb navigation
export function useMenuBreadcrumbs(navigationState: MenuNavigationState) {
  const { currentModule, selectedDishId, selectedIngredientId, isEditing } = navigationState

  return React.useMemo(() => {
    const breadcrumbs = [
      { label: 'Menyhantering', href: '/admin/menu' }
    ]

    switch (currentModule) {
      case 'dishes':
        breadcrumbs.push({ label: 'Rätter', href: '/admin/menu?module=dishes' })
        if (selectedDishId) {
          breadcrumbs.push({ 
            label: isEditing ? 'Redigera rätt' : 'Visa rätt', 
            href: `/admin/menu?module=dishes&dishId=${selectedDishId}` 
          })
        }
        break
        
      case 'ingredients':
        breadcrumbs.push({ label: 'Ingredienser', href: '/admin/menu?module=ingredients' })
        if (selectedIngredientId) {
          breadcrumbs.push({ 
            label: isEditing ? 'Redigera ingrediens' : 'Visa ingrediens', 
            href: `/admin/menu?module=ingredients&ingredientId=${selectedIngredientId}` 
          })
        }
        break
        
      case 'settings':
        breadcrumbs.push({ label: 'Inställningar', href: '/admin/menu?module=settings' })
        break
    }

    return breadcrumbs
  }, [currentModule, selectedDishId, selectedIngredientId, isEditing])
}