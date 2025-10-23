"use client"

import { AdminLayout } from "@/components/admin/admin-layout"
import { KPICard } from "@/components/admin/kpi-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/contexts/language-context"
import { formatSEK } from "@/lib/utils/swedish"
import { ShoppingCart, DollarSign, Clock, TrendingUp, Star } from "lucide-react"

export default function AdminDashboard() {
  const { t, language } = useLanguage()

  // Mock KPI calculations
  const todayOrders = 47
  const todayRevenue = 12450
  const avgPrepTime = 18
  const topDishes = [
    { name: "Grillad Lax", orders: 23, revenue: 6555 },
    { name: "Klassisk Caesar Sallad", orders: 18, revenue: 2610 },
    { name: "Chokladfondant", orders: 15, revenue: 1425 },
  ]

  const recentOrders = [
    {
      id: "order-123",
      customer: "Anna Andersson",
      items: 3,
      total: 425,
      status: "preparing" as const,
      time: "14:32",
    },
    {
      id: "order-124",
      customer: "Erik Johansson",
      items: 2,
      total: 290,
      status: "ready" as const,
      time: "14:28",
    },
    {
      id: "order-125",
      customer: "Maria Svensson",
      items: 1,
      total: 145,
      status: "completed" as const,
      time: "14:15",
    },
  ]

  const getStatusColor = (status: string) => {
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

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return t("pending")
      case "preparing":
        return t("preparing")
      case "ready":
        return t("ready")
      case "completed":
        return t("completed")
      default:
        return status
    }
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold">{t("dashboard")}</h1>
          <p className="text-muted-foreground">
            {language === "sv"
              ? "Översikt över dagens aktivitet och prestanda"
              : "Overview of today's activity and performance"}
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title={t("todaysOrders")}
            value={todayOrders}
            change={{
              value: 12,
              type: "increase",
              period: language === "sv" ? "vs igår" : "vs yesterday",
            }}
            icon={<ShoppingCart className="w-4 h-4" />}
            description={language === "sv" ? "Totalt antal beställningar" : "Total number of orders"}
          />

          <KPICard
            title={t("revenue")}
            value={formatSEK(todayRevenue)}
            change={{
              value: 8,
              type: "increase",
              period: language === "sv" ? "vs igår" : "vs yesterday",
            }}
            icon={<DollarSign className="w-4 h-4" />}
            description={language === "sv" ? "Inkl. moms" : "Incl. VAT"}
          />

          <KPICard
            title={t("avgPrepTime")}
            value={`${avgPrepTime} ${t("minutes")}`}
            change={{
              value: 5,
              type: "decrease",
              period: language === "sv" ? "vs igår" : "vs yesterday",
            }}
            icon={<Clock className="w-4 h-4" />}
            description={language === "sv" ? "Från beställning till klar" : "From order to ready"}
          />

          <KPICard
            title={t("topDish")}
            value="Grillad Lax"
            icon={<Star className="w-4 h-4" />}
            description={language === "sv" ? "23 beställningar idag" : "23 orders today"}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle>{t("recentOrders")}</CardTitle>
              <CardDescription>
                {language === "sv" ? "De senaste beställningarna som kommit in" : "The latest orders received"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{order.customer}</span>
                        <Badge className={getStatusColor(order.status)}>{getStatusText(order.status)}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {order.items} {language === "sv" ? "artikel" : "item"}
                        {order.items !== 1 ? (language === "sv" ? "ar" : "s") : ""} • {formatSEK(order.total)}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">{order.time}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Dishes */}
          <Card>
            <CardHeader>
              <CardTitle>{t("popularDishes")}</CardTitle>
              <CardDescription>
                {language === "sv" ? "Mest beställda rätter idag" : "Most ordered dishes today"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topDishes.map((dish, index) => (
                  <div key={dish.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium">{dish.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {dish.orders} {language === "sv" ? "beställningar" : "orders"}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{formatSEK(dish.revenue)}</div>
                      <div className="text-sm text-muted-foreground">
                        {language === "sv" ? "omsättning" : "revenue"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>{language === "sv" ? "Försäljning över tid" : "Sales over time"}</CardTitle>
              <CardDescription>
                {language === "sv" ? "Omsättning per timme idag" : "Revenue per hour today"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-muted/50 rounded-lg">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">
                    {language === "sv" ? "Diagram kommer här" : "Chart coming here"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === "sv" ? "Försäljningsdata per timme" : "Sales data per hour"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{language === "sv" ? "Beställningar per kategori" : "Orders per category"}</CardTitle>
              <CardDescription>
                {language === "sv" ? "Fördelning av beställningar" : "Distribution of orders"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-muted/50 rounded-lg">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">
                    {language === "sv" ? "Diagram kommer här" : "Chart coming here"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {language === "sv" ? "Cirkeldiagram för kategorier" : "Pie chart for categories"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
