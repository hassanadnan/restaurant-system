"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Order } from "@/lib/types"
import { formatSEK, formatDateTime } from "@/lib/utils/swedish"
import { Clock, MapPin, Phone, Mail, User, Package, ArrowRight } from "lucide-react"

interface OrderDetailModalProps {
  order: Order | null
  isOpen: boolean
  onClose: () => void
  onStatusChange: (orderId: string, newStatus: Order["status"]) => void
}

export function OrderDetailModal({ order, isOpen, onClose, onStatusChange }: OrderDetailModalProps) {
  const [isUpdating, setIsUpdating] = useState(false)

  if (!order) return null

  const getNextStatus = (currentStatus: Order["status"]): Order["status"] | null => {
    switch (currentStatus) {
      case "pending":
        return "preparing"
      case "preparing":
        return "ready"
      case "ready":
        return "completed"
      default:
        return null
    }
  }

  const getStatusText = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "Väntar"
      case "preparing":
        return "Tillagas"
      case "ready":
        return "Klar"
      case "completed":
        return "Slutförd"
      default:
        return status
    }
  }

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "preparing":
        return "bg-blue-100 text-blue-800"
      case "ready":
        return "bg-green-100 text-green-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleStatusChange = async (newStatus: Order["status"]) => {
    setIsUpdating(true)
    // Optimistic update
    onStatusChange(order.id, newStatus)

    // Mock API call
    await new Promise((resolve) => setTimeout(resolve, 500))
    setIsUpdating(false)
  }

  const nextStatus = getNextStatus(order.status)
  const statusSteps = ["pending", "preparing", "ready", "completed"] as const
  const currentStepIndex = statusSteps.indexOf(order.status)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Beställning #{order.id.slice(-4)}
            <Badge className={getStatusColor(order.status)}>{getStatusText(order.status)}</Badge>
          </DialogTitle>
          <DialogDescription>
            Beställd {formatDateTime(order.createdAt)} • Uppdaterad {formatDateTime(order.updatedAt)}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Kundinformation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-muted-foreground" />
                <span>{order.customerInfo?.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{order.customerInfo?.phone}</span>
              </div>
              {order.customerInfo?.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span>{order.customerInfo.email}</span>
                </div>
              )}
              {order.customerInfo?.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <span>{order.customerInfo.address}</span>
                </div>
              )}
              {order.customerInfo?.notes && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground">Anteckningar:</p>
                  <p className="text-sm">{order.customerInfo.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Beställningsdetaljer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Typ:</span>
                <Badge variant={order.type === "delivery" ? "default" : "secondary"}>
                  {order.type === "delivery" ? "Leverans" : "Avhämtning"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Beställningstid:</span>
                <span className="text-sm">{formatDateTime(order.createdAt)}</span>
              </div>
              {order.scheduled_at && (
                <div className="flex items-center justify-between">
                  <span>Schemalagd:</span>
                  <span className="text-sm">{formatDateTime(order.scheduled_at)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span>Tid sedan beställning:</span>
                <span className="text-sm">
                  {Math.floor((Date.now() - order.createdAt.getTime()) / (1000 * 60))} minuter
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Status Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              {statusSteps.map((step, index) => (
                <div key={step} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      index <= currentStepIndex
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="ml-2 text-sm">
                    <div className={index <= currentStepIndex ? "font-medium" : "text-muted-foreground"}>
                      {getStatusText(step)}
                    </div>
                  </div>
                  {index < statusSteps.length - 1 && <ArrowRight className="w-4 h-4 mx-4 text-muted-foreground" />}
                </div>
              ))}
            </div>

            {nextStatus && (
              <Button onClick={() => handleStatusChange(nextStatus)} disabled={isUpdating} className="w-full">
                {isUpdating ? "Uppdaterar..." : `Flytta till ${getStatusText(nextStatus)}`}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Order Items */}
        <Card>
          <CardHeader>
            <CardTitle>Beställda artiklar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                  <div className="flex-1">
                    <div className="font-medium">{item.name}</div>
                    <div className="text-sm text-muted-foreground">
                      Antal: {item.qty} • Baspris: {formatSEK(item.basePrice)}
                      {item.adjustments !== 0 && ` • Tillägg: ${formatSEK(item.adjustments)}`}
                    </div>
                    {item.selectedIngredients.length > 0 && (
                      <div className="text-sm text-muted-foreground">
                        Tillägg: {item.selectedIngredients.join(", ")}
                      </div>
                    )}
                  </div>
                  <div className="font-medium">{formatSEK(item.lineTotal)}</div>
                </div>
              ))}

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Delsumma:</span>
                  <span>{formatSEK(order.totals.subtotal)}</span>
                </div>
                {order.discounts > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Rabatt:</span>
                    <span>-{formatSEK(order.discounts)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Moms (25%):</span>
                  <span>{formatSEK(order.totals.tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Totalt:</span>
                  <span>{formatSEK(order.totals.total)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Raw JSON (for debugging) */}
        <Card>
          <CardHeader>
            <CardTitle>Rådata (JSON)</CardTitle>
            <CardDescription>Teknisk information för felsökning</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="text-xs bg-muted p-4 rounded-lg overflow-x-auto">{JSON.stringify(order, null, 2)}</pre>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  )
}
