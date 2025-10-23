"use client"

import { useState, useEffect } from "react"
import type { Order } from "@/lib/types"
import { mockOrders } from "@/lib/mock-data"

export function useOrdersSSE() {
  const [orders, setOrders] = useState<Order[]>(mockOrders)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // Mock SSE connection
    setIsConnected(true)

    // Simulate real-time updates
    const interval = setInterval(() => {
      // Randomly update an order status or add new order
      const shouldUpdate = Math.random() > 0.8 // 20% chance every 5 seconds

      if (shouldUpdate) {
        setOrders((prevOrders) => {
          const updatedOrders = [...prevOrders]
          const randomIndex = Math.floor(Math.random() * updatedOrders.length)
          const order = updatedOrders[randomIndex]

          // Progress order status
          if (order.status === "pending") {
            order.status = "preparing"
          } else if (order.status === "preparing") {
            order.status = "ready"
          }

          order.updatedAt = new Date()
          return updatedOrders
        })
      }
    }, 5000)

    return () => {
      clearInterval(interval)
      setIsConnected(false)
    }
  }, [])

  const updateOrderStatus = (orderId: string, newStatus: Order["status"]) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: newStatus,
              updatedAt: new Date(),
            }
          : order,
      ),
    )
  }

  return {
    orders,
    isConnected,
    updateOrderStatus,
  }
}
