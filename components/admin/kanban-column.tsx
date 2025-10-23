"use client"

import type React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Order } from "@/lib/types"

interface KanbanColumnProps {
  title: string
  status: Order["status"]
  orders: Order[]
  onOrderClick: (order: Order) => void
  children?: React.ReactNode
}

export function KanbanColumn({ title, status, orders, onOrderClick, children }: KanbanColumnProps) {
  const getStatusColor = () => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "preparing":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "ready":
        return "bg-green-100 text-green-800 border-green-200"
      case "completed":
        return "bg-gray-100 text-gray-800 border-gray-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">{title}</h3>
          <Badge variant="outline" className={getStatusColor()}>
            {orders.length}
          </Badge>
        </div>
      </div>

      <div className="flex-1 space-y-3 min-h-0 overflow-y-auto">
        {orders.map((order) => (
          <Card
            key={order.id}
            className="cursor-pointer hover:shadow-md transition-shadow border-l-4"
            style={{
              borderLeftColor:
                status === "pending"
                  ? "#eab308"
                  : status === "preparing"
                    ? "#3b82f6"
                    : status === "ready"
                      ? "#22c55e"
                      : "#6b7280",
            }}
            onClick={() => onOrderClick(order)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">#{order.id.slice(-4)}</CardTitle>
                <Badge variant={order.type === "delivery" ? "default" : "secondary"} className="text-xs">
                  {order.type === "delivery" ? "Leverans" : "Avhämtning"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                <div className="text-sm">
                  <div className="font-medium">{order.customerInfo?.name}</div>
                  <div className="text-muted-foreground">
                    {order.items.length} artikel{order.items.length !== 1 ? "ar" : ""}
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    {new Intl.NumberFormat("sv-SE", {
                      style: "currency",
                      currency: "SEK",
                    }).format(order.totals.total)}
                  </span>
                  <span className="text-muted-foreground">
                    {new Intl.DateTimeFormat("sv-SE", {
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(order.createdAt)}
                  </span>
                </div>

                {/* SLA Indicator */}
                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    {Math.floor((Date.now() - order.createdAt.getTime()) / (1000 * 60))} min sedan
                  </div>
                  {Date.now() - order.createdAt.getTime() > 30 * 60 * 1000 && status !== "completed" && (
                    <Badge variant="destructive" className="text-xs">
                      Försenad
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {orders.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>Inga beställningar</p>
          </div>
        )}
      </div>

      {children}
    </div>
  )
}
