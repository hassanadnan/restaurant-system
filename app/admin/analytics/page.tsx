"use client"

import { AdminLayout } from "@/components/admin/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts"
import { TrendingUp, Users, Clock, Calendar } from "lucide-react"
import { formatSwedishCurrency, formatSwedishDate } from "@/lib/utils/swedish"
import { useState } from "react"

// Mock analytics data
const revenueData = [
  { date: "2024-01-01", revenue: 12500, orders: 45 },
  { date: "2024-01-02", revenue: 15200, orders: 52 },
  { date: "2024-01-03", revenue: 18900, orders: 67 },
  { date: "2024-01-04", revenue: 14300, orders: 48 },
  { date: "2024-01-05", revenue: 21100, orders: 73 },
  { date: "2024-01-06", revenue: 25600, orders: 89 },
  { date: "2024-01-07", revenue: 23400, orders: 81 },
]

const popularDishes = [
  { name: "Caesar Sallad", orders: 156, revenue: 23400, percentage: 28 },
  { name: "Grillad Lax", orders: 134, revenue: 40200, percentage: 24 },
  { name: "Chokladfondant", orders: 98, revenue: 14700, percentage: 18 },
  { name: "Pasta Carbonara", orders: 87, revenue: 17400, percentage: 16 },
  { name: "Vegetarisk Pizza", orders: 76, revenue: 15200, percentage: 14 },
]

const ordersByHour = [
  { hour: "11:00", orders: 12 },
  { hour: "12:00", orders: 28 },
  { hour: "13:00", orders: 45 },
  { hour: "14:00", orders: 32 },
  { hour: "15:00", orders: 18 },
  { hour: "16:00", orders: 15 },
  { hour: "17:00", orders: 22 },
  { hour: "18:00", orders: 38 },
  { hour: "19:00", orders: 52 },
  { hour: "20:00", orders: 41 },
  { hour: "21:00", orders: 29 },
  { hour: "22:00", orders: 16 },
]

const customerSegments = [
  { name: "Nya kunder", value: 35, color: "#0ea5e9" },
  { name: "Återkommande", value: 45, color: "#10b981" },
  { name: "VIP kunder", value: 20, color: "#f59e0b" },
]

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("7d")

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Analys</h1>
            <p className="text-muted-foreground">Översikt över restaurangens prestanda</p>
          </div>
          <div className="flex items-center gap-4">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7 dagar</SelectItem>
                <SelectItem value="30d">30 dagar</SelectItem>
                <SelectItem value="90d">90 dagar</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Calendar className="w-4 h-4 mr-2" />
              Exportera
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Omsättning</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatSwedishCurrency(131000)}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+12.5%</span> från förra veckan
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Antal Beställningar</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">455</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+8.2%</span> från förra veckan
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Genomsnittlig Ordervärde</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatSwedishCurrency(288)}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+3.8%</span> från förra veckan
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Genomsnittlig Tillagningstid</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">18 min</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-red-600">+2 min</span> från förra veckan
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="revenue" className="space-y-6">
          <TabsList>
            <TabsTrigger value="revenue">Omsättning</TabsTrigger>
            <TabsTrigger value="orders">Beställningar</TabsTrigger>
            <TabsTrigger value="dishes">Populära Rätter</TabsTrigger>
            <TabsTrigger value="customers">Kunder</TabsTrigger>
          </TabsList>

          <TabsContent value="revenue" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Omsättningstrend</CardTitle>
                <CardDescription>Daglig omsättning de senaste 7 dagarna</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    revenue: {
                      label: "Omsättning",
                      color: "hsl(var(--chart-1))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value) =>
                          formatSwedishDate(new Date(value), { month: "short", day: "numeric" })
                        }
                      />
                      <YAxis tickFormatter={(value) => formatSwedishCurrency(value)} />
                      <ChartTooltip
                        content={<ChartTooltipContent />}
                        labelFormatter={(value) => formatSwedishDate(new Date(value))}
                        formatter={(value) => [formatSwedishCurrency(value as number), "Omsättning"]}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="var(--color-revenue)"
                        strokeWidth={2}
                        dot={{ fill: "var(--color-revenue)" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Beställningar per Timme</CardTitle>
                <CardDescription>Fördelning av beställningar under dagen</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    orders: {
                      label: "Beställningar",
                      color: "hsl(var(--chart-2))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ordersByHour}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} formatter={(value) => [value, "Beställningar"]} />
                      <Bar dataKey="orders" fill="var(--color-orders)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dishes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Populära Rätter</CardTitle>
                <CardDescription>Mest beställda rätter denna vecka</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {popularDishes.map((dish, index) => (
                    <div key={dish.name} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-full">
                          <span className="text-sm font-medium">#{index + 1}</span>
                        </div>
                        <div>
                          <h4 className="font-medium">{dish.name}</h4>
                          <p className="text-sm text-muted-foreground">{dish.orders} beställningar</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatSwedishCurrency(dish.revenue)}</p>
                        <Badge variant="secondary">{dish.percentage}%</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="customers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Kundsegment</CardTitle>
                <CardDescription>Fördelning av kundtyper</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    customers: {
                      label: "Kunder",
                      color: "hsl(var(--chart-3))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={customerSegments}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}%`}
                      >
                        {customerSegments.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} formatter={(value) => [`${value}%`, "Andel"]} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  )
}
