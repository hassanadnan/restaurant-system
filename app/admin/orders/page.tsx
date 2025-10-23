"use client"

import { useState } from "react"
import { AdminLayout } from "@/components/admin/admin-layout"
import { KanbanColumn } from "@/components/admin/kanban-column"
import { OrderDetailModal } from "@/components/admin/order-detail-modal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useOrdersSSE } from "@/hooks/use-orders-sse"
import type { Order } from "@/lib/types"
import { Wifi, WifiOff, RefreshCw } from "lucide-react"

export default function AdminOrders() {
  const { orders, isConnected, updateOrderStatus } = useOrdersSSE()
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleOrderClick = (order: Order) => {
    setSelectedOrder(order)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedOrder(null)
  }

  const handleStatusChange = (orderId: string, newStatus: Order["status"]) => {
    updateOrderStatus(orderId, newStatus)
  }

  const ordersByStatus = {
    pending: orders.filter((order) => order.status === "pending"),
    preparing: orders.filter((order) => order.status === "preparing"),
    ready: orders.filter((order) => order.status === "ready"),
    completed: orders.filter((order) => order.status === "completed"),
  }

  const totalOrders = orders.length
  const activeOrders = orders.filter((order) => order.status !== "completed").length

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Beställningar</h1>
            <p className="text-muted-foreground">Hantera inkommande beställningar i realtid</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {isConnected ? (
                <>
                  <Wifi className="w-4 h-4 text-green-500" />
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    Ansluten
                  </Badge>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-500" />
                  <Badge variant="destructive">Frånkopplad</Badge>
                </>
              )}
            </div>
            <Button variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Uppdatera
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-card p-4 rounded-lg border">
            <div className="text-2xl font-bold">{totalOrders}</div>
            <div className="text-sm text-muted-foreground">Totalt idag</div>
          </div>
          <div className="bg-card p-4 rounded-lg border">
            <div className="text-2xl font-bold">{activeOrders}</div>
            <div className="text-sm text-muted-foreground">Aktiva</div>
          </div>
          <div className="bg-card p-4 rounded-lg border">
            <div className="text-2xl font-bold">{ordersByStatus.pending.length}</div>
            <div className="text-sm text-muted-foreground">Väntar</div>
          </div>
          <div className="bg-card p-4 rounded-lg border">
            <div className="text-2xl font-bold">
              {Math.round(
                orders
                  .filter((o) => o.status === "completed")
                  .reduce((acc, o) => acc + (Date.now() - o.createdAt.getTime()), 0) /
                  (1000 * 60 * Math.max(1, orders.filter((o) => o.status === "completed").length)),
              )}
              min
            </div>
            <div className="text-sm text-muted-foreground">Genomsnittlig tid</div>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 h-[calc(100vh-300px)]">
          <KanbanColumn
            title="Väntar"
            status="pending"
            orders={ordersByStatus.pending}
            onOrderClick={handleOrderClick}
          />
          <KanbanColumn
            title="Tillagas"
            status="preparing"
            orders={ordersByStatus.preparing}
            onOrderClick={handleOrderClick}
          />
          <KanbanColumn title="Klar" status="ready" orders={ordersByStatus.ready} onOrderClick={handleOrderClick} />
          <KanbanColumn
            title="Slutförd"
            status="completed"
            orders={ordersByStatus.completed}
            onOrderClick={handleOrderClick}
          />
        </div>
      </div>

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onStatusChange={handleStatusChange}
      />
    </AdminLayout>
  )
}
