/**
 * Menu Context Provider
 * Integrates Redux store with React context for menu management
 */

'use client'

import React, { createContext, useContext, useEffect } from 'react'
import { Provider } from 'react-redux'
import { store, useAppDispatch, useAppSelector } from '@/lib/store'
import { fetchDishes } from '@/lib/store/slices/menuSlice'
import { fetchIngredients } from '@/lib/store/slices/ingredientSlice'
import { fetchCategories } from '@/lib/store/slices/categorySlice'

// Menu context interface
interface MenuContextType {
  currentBranchId: string | null
  setCurrentBranchId: (branchId: string) => void
  refreshMenuData: () => Promise<void>
  isLoading: boolean
  hasError: boolean
}

const MenuContext = createContext<MenuContextType | undefined>(undefined)

// Menu provider component that wraps the Redux logic
function MenuProviderInner({ 
  children, 
  branchId 
}: { 
  children: React.ReactNode
  branchId?: string 
}) {
  const dispatch = useAppDispatch()
  const [currentBranchId, setCurrentBranchId] = React.useState<string | null>(branchId || null)
  
  // Get loading states from Redux
  const dishesLoading = useAppSelector(state => state.menu.dishes.loading)
  const ingredientsLoading = useAppSelector(state => state.ingredients.ingredients.loading)
  const categoriesLoading = useAppSelector(state => state.categories.categories.loading)
  
  const dishesError = useAppSelector(state => state.menu.dishes.error)
  const ingredientsError = useAppSelector(state => state.ingredients.ingredients.error)
  const categoriesError = useAppSelector(state => state.categories.categories.error)
  
  const isLoading = dishesLoading || ingredientsLoading || categoriesLoading
  const hasError = !!(dishesError || ingredientsError || categoriesError)
  
  // Refresh all menu data
  const refreshMenuData = React.useCallback(async () => {
    if (!currentBranchId) return
    
    try {
      await Promise.all([
        dispatch(fetchDishes(currentBranchId)).unwrap(),
        dispatch(fetchIngredients(currentBranchId)).unwrap(),
        dispatch(fetchCategories(currentBranchId)).unwrap(),
      ])
    } catch (error) {
      console.error('Failed to refresh menu data:', error)
    }
  }, [currentBranchId, dispatch])
  
  // Load data when branch changes
  useEffect(() => {
    if (currentBranchId) {
      refreshMenuData()
    }
  }, [currentBranchId, refreshMenuData])
  
  const contextValue: MenuContextType = {
    currentBranchId,
    setCurrentBranchId,
    refreshMenuData,
    isLoading,
    hasError,
  }
  
  return (
    <MenuContext.Provider value={contextValue}>
      {children}
    </MenuContext.Provider>
  )
}

// Main provider component that includes Redux Provider
export function MenuProvider({ 
  children, 
  branchId 
}: { 
  children: React.ReactNode
  branchId?: string 
}) {
  return (
    <Provider store={store}>
      <MenuProviderInner branchId={branchId}>
        {children}
      </MenuProviderInner>
    </Provider>
  )
}

// Hook to use menu context
export function useMenuContext() {
  const context = useContext(MenuContext)
  if (context === undefined) {
    throw new Error('useMenuContext must be used within a MenuProvider')
  }
  return context
}

// Convenience hooks that combine context and Redux selectors
export function useMenuData() {
  const { currentBranchId } = useMenuContext()
  
  const dishes = useAppSelector(state => state.menu.dishes.byId)
  const dishIds = useAppSelector(state => state.menu.dishes.allIds)
  const ingredients = useAppSelector(state => state.ingredients.ingredients.byId)
  const ingredientIds = useAppSelector(state => state.ingredients.ingredients.allIds)
  const categories = useAppSelector(state => state.categories.categories.byId)
  const categoryIds = useAppSelector(state => state.categories.categories.allIds)
  
  return {
    branchId: currentBranchId,
    dishes: dishIds.map(id => dishes[id]).filter(Boolean),
    ingredients: ingredientIds.map(id => ingredients[id]).filter(Boolean),
    categories: categoryIds.map(id => categories[id]).filter(Boolean),
  }
}

export function useMenuFilters() {
  const filters = useAppSelector(state => state.menu.filters)
  const dispatch = useAppDispatch()
  
  return {
    filters,
    setFilters: (newFilters: typeof filters) => {
      // Import the action dynamically to avoid circular dependencies
      import('@/lib/store/slices/menuSlice').then(({ setFilters }) => {
        dispatch(setFilters(newFilters))
      })
    },
    clearFilters: () => {
      import('@/lib/store/slices/menuSlice').then(({ clearFilters }) => {
        dispatch(clearFilters())
      })
    },
  }
}

export function useMenuSelection() {
  const selectedItems = useAppSelector(state => state.menu.selectedItems)
  const dispatch = useAppDispatch()
  
  return {
    selectedItems,
    selectItem: (id: string) => {
      import('@/lib/store/slices/menuSlice').then(({ selectDish }) => {
        dispatch(selectDish(id))
      })
    },
    deselectItem: (id: string) => {
      import('@/lib/store/slices/menuSlice').then(({ deselectDish }) => {
        dispatch(deselectDish(id))
      })
    },
    selectAll: () => {
      import('@/lib/store/slices/menuSlice').then(({ selectAllDishes }) => {
        dispatch(selectAllDishes())
      })
    },
    clearSelection: () => {
      import('@/lib/store/slices/menuSlice').then(({ clearSelection }) => {
        dispatch(clearSelection())
      })
    },
  }
}

// Swedish localization hook
export function useSwedishMenuTerms() {
  return {
    categories: {
      'dagens-lunch': 'Dagens Lunch',
      'dagens-pizza': 'Dagens Pizza',
      'bygg-din-egna-pizza': 'Bygg din egna pizza',
      'vara-pizzor': 'Våra Pizzor',
      'pizzor-nattmeny': 'Pizzor (Nattmeny)',
    },
    ingredientCategories: {
      'dessert': 'Dessert',
      'drycker': 'Drycker',
      'glass': 'Glass',
      'gronsaker': 'Grönsaker',
      'kryddor': 'Kryddor',
      'kott': 'Kött',
      'saser': 'Såser',
      'tillbehor': 'Tillbehör',
      'ovrigt': 'Övrigt',
    },
    status: {
      'available': 'I lager',
      'unavailable': 'Slut',
      'active': 'Aktiv',
      'inactive': 'Inaktiv',
    },
    actions: {
      'add': 'Lägg till',
      'edit': 'Redigera',
      'delete': 'Radera',
      'copy': 'Kopiera',
      'save': 'Spara',
      'cancel': 'Avbryt',
    },
  }
}