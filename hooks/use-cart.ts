"use client"

import { useState, useEffect, useCallback } from "react"
import type { CartItem } from "@/lib/types"

interface CartItemWithDetails extends CartItem {
  dishName: string
  dishImage?: string
  selectedIngredientNames: string[]
  selectedDrink?: string
}

interface CartState {
  items: CartItemWithDetails[]
  totals: {
    subtotal: number
    tax: number
    total: number
  }
  discounts: number
  discountCode?: string
}

const CART_STORAGE_KEY = "bistro-cart"
const TAX_RATE = 0.25

export function useCart() {
  const [cart, setCart] = useState<CartState>({
    items: [],
    totals: { subtotal: 0, tax: 0, total: 0 },
    discounts: 0,
  })

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY)
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart)
        setCart(parsedCart)
      } catch (error) {
        console.error("Failed to parse saved cart:", error)
      }
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  const calculateTotals = useCallback((items: CartItemWithDetails[], discounts = 0) => {
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0) - discounts
    const tax = subtotal * TAX_RATE
    const total = subtotal + tax

    return { subtotal: Math.max(0, subtotal), tax, total }
  }, [])

  const addItem = useCallback(
    (item: {
      dishId: string
      dishName: string
      dishImage?: string
      basePrice: number
      qty: number
      selectedIngredients: string[]
      selectedIngredientNames: string[]
      selectedDrink?: string
      adjustments: number
    }) => {
      setCart((prevCart) => {
        const lineTotal = (item.basePrice + item.adjustments) * item.qty
        const newItem: CartItemWithDetails = {
          id: `${item.dishId}-${Date.now()}-${Math.random()}`,
          dishId: item.dishId,
          name: item.dishName,
          dishName: item.dishName,
          dishImage: item.dishImage,
          basePrice: item.basePrice,
          qty: item.qty,
          selectedIngredients: item.selectedIngredients,
          selectedIngredientNames: item.selectedIngredientNames,
          selectedDrink: item.selectedDrink,
          adjustments: item.adjustments,
          lineTotal,
        }

        const newItems = [...prevCart.items, newItem]
        const totals = calculateTotals(newItems, prevCart.discounts)

        return {
          ...prevCart,
          items: newItems,
          totals,
        }
      })
    },
    [calculateTotals],
  )

  const updateItemQuantity = useCallback(
    (itemId: string, newQty: number) => {
      if (newQty <= 0) {
        removeItem(itemId)
        return
      }

      setCart((prevCart) => {
        const newItems = prevCart.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                qty: newQty,
                lineTotal: (item.basePrice + item.adjustments) * newQty,
              }
            : item,
        )

        const totals = calculateTotals(newItems, prevCart.discounts)

        return {
          ...prevCart,
          items: newItems,
          totals,
        }
      })
    },
    [calculateTotals],
  )

  const removeItem = useCallback(
    (itemId: string) => {
      setCart((prevCart) => {
        const newItems = prevCart.items.filter((item) => item.id !== itemId)
        const totals = calculateTotals(newItems, prevCart.discounts)

        return {
          ...prevCart,
          items: newItems,
          totals,
        }
      })
    },
    [calculateTotals],
  )

  const applyDiscountCode = useCallback(
    (code: string) => {
      // Mock discount codes
      const discountCodes: Record<string, number> = {
        WELCOME10: 50, // 50 SEK off
        STUDENT: 25, // 25 SEK off
        FIRST20: 100, // 100 SEK off
      }

      const discountAmount = discountCodes[code.toUpperCase()] || 0

      setCart((prevCart) => {
        const totals = calculateTotals(prevCart.items, discountAmount)

        return {
          ...prevCart,
          discounts: discountAmount,
          discountCode: discountAmount > 0 ? code.toUpperCase() : undefined,
          totals,
        }
      })

      return discountAmount > 0
    },
    [calculateTotals],
  )

  const clearCart = useCallback(() => {
    setCart({
      items: [],
      totals: { subtotal: 0, tax: 0, total: 0 },
      discounts: 0,
    })
  }, [])

  const itemCount = cart.items.reduce((sum, item) => sum + item.qty, 0)

  return {
    cart,
    itemCount,
    addItem,
    updateItemQuantity,
    removeItem,
    applyDiscountCode,
    clearCart,
  }
}
