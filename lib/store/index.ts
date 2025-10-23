/**
 * Redux Store Configuration
 * Implements normalized state structure for menu management
 */

import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux'
import { menuSlice } from './slices/menuSlice'
import { ingredientSlice } from './slices/ingredientSlice'
import { categorySlice } from './slices/categorySlice'

export const store = configureStore({
  reducer: {
    menu: menuSlice.reducer,
    ingredients: ingredientSlice.reducer,
    categories: categorySlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
        ignoredPaths: ['menu.lastSyncTime'],
      },
    }),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector