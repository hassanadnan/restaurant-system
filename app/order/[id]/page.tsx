"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { CustomerLayout } from "@/components/customer/customer-layout"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, ChefHat, Package } from "lucide-react"
import Link from "next/link"

export default function OrderStatusPage() {
  const params = useParams()
  const [order, setOrder] = useState<any>(null)
  const [currentStatus, setCurrentStatus] = useState("pending")

  useEffect(() => {
    // Load order from localStorage
    const savedOrder = localStorage.getItem(`order-${params.id}`)
    if (savedOrder) {
      const orderData = JSON.parse(savedOrder)
      setOrder(orderData)
      setCurrentStatus(orderData.status)
    }

    // Mock status updates
    const statusUpdates = ["pending", "preparing", "ready", "completed"]
    let currentIndex = 0

    const interval = setInterval(() => {
      if (currentIndex < statusUpdates.length - 1) {
        currentIndex++
        setCurrentStatus(statusUpdates[currentIndex])
      } else {
        clearInterval(interval)
      }
    }, 10000) // Update every 10 seconds for demo

    return () => clearInterval(interval)
  }, [params.id])

  if (!order) {
    return (
      <CustomerLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-lg text-muted-foreground">Beställning hittades inte</p>
            <Button asChild className="mt-4">
              <Link href="/meny">Tillbaka till menyn</Link>
            </Button>
          </div>
        </div>
      </CustomerLayout>
    )
  }

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return {
          title: "Beställning mottagen",
          description: "Vi har tagit emot din beställning och förbereder den",
          icon: Clock,
          color: "bg-yellow-100 text-yellow-800",
        }
      case "preparing":
        return {
          title: "Tillagas",
          description: "Din mat tillagas av våra kockar",
          icon: ChefHat,
          color: "bg-blue-100 text-blue-800",
        }
      case "ready":
        return {
          title: order.type === "delivery" ? "Ute för leverans" : "Klar för avhämtning",
          description:
            order.type === "delivery"
              ? "Din beställning är på väg till dig"
              : "Din beställning är klar och väntar på avhämtning",
          icon: Package,
          color: "bg-green-100 text-green-800",
        }
      case "completed":
        return {
          title: "Slutförd",
          description: "Tack för din beställning! Vi hoppas du njöt av maten",
          icon: CheckCircle,
          color: "bg-gray-100 text-gray-800",
        }
      default:
        return {
          title: "Okänd status",
          description: "",
          icon: Clock,
          color: "bg-gray-100 text-gray-800",
        }
    }
  }

  const statusInfo = getStatusInfo(currentStatus)
  const StatusIcon = statusInfo.icon

  const getEstimatedTime = () => {
    const orderTime = new Date(order.createdAt).\
