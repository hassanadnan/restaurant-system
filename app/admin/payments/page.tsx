"use client"

import { AdminLayout } from "@/components/admin/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DataTable } from "@/components/admin/data-table"
import { formatSwedishCurrency, formatSwedishDate } from "@/lib/utils/swedish"
import { CreditCard, TrendingUp, AlertCircle, CheckCircle, Clock, Search, Download } from "lucide-react"
import { useState } from "react"

// Mock payment data
const mockPayments = [
  {
    id: "PAY-001",
    orderId: "ORD-001",
    amount: 450,
    method: "Kort",
    status: "completed",
    customer: "Anna Andersson",
    createdAt: new Date("2024-01-15T12:30:00"),
    transactionId: "TXN-12345",
  },
  {
    id: "PAY-002",
    orderId: "ORD-002",
    amount: 320,
    method: "Swish",
    status: "completed",
    customer: "Erik Johansson",
    createdAt: new Date("2024-01-15T13:15:00"),
    transactionId: "TXN-12346",
  },
  {
    id: "PAY-003",
    orderId: "ORD-003",
    amount: 680,
    method: "Kontant",
    status: "pending",
    customer: "Maria Svensson",
    createdAt: new Date("2024-01-15T14:00:00"),
    transactionId: "TXN-12347",
  },
  {
    id: "PAY-004",
    orderId: "ORD-004",
    amount: 290,
    method: "Kort",
    status: "failed",
    customer: "Lars Nilsson",
    createdAt: new Date("2024-01-15T14:30:00"),
    transactionId: "TXN-12348",
  },
]

const paymentColumns = [
  {
    accessorKey: "id",
    header: "Betalnings-ID",
  },
  {
    accessorKey: "orderId",
    header: "Order-ID",
  },
  {
    accessorKey: "customer",
    header: "Kund",
  },
  {
    accessorKey: "amount",
    header: "Belopp",
    cell: ({ row }: any) => formatSwedishCurrency(row.getValue("amount")),
  },
  {
    accessorKey: "method",
    header: "Metod",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }: any) => {
      const status = row.getValue("status")
      const statusConfig = {
        completed: { label: "Slutförd", variant: "default" as const, icon: CheckCircle },
        pending: { label: "Väntar", variant: "secondary" as const, icon: Clock },
        failed: { label: "Misslyckad", variant: "destructive" as const, icon: AlertCircle },
      }
      const config = statusConfig[status as keyof typeof statusConfig]
      const Icon = config.icon

      return (
        <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
          <Icon className="w-3 h-3" />
          {config.label}
        </Badge>
      )
    },
  },
  {
    accessorKey: "createdAt",
    header: "Datum",
    cell: ({ row }: any) => formatSwedishDate(row.getValue("createdAt")),
  },
]

export default function PaymentsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const filteredPayments = mockPayments.filter((payment) => {
    const matchesSearch =
      payment.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.orderId.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalRevenue = mockPayments.filter((p) => p.status === "completed").reduce((sum, p) => sum + p.amount, 0)

  const pendingAmount = mockPayments.filter((p) => p.status === "pending").reduce((sum, p) => sum + p.amount, 0)

  const failedCount = mockPayments.filter((p) => p.status === "failed").length

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Betalningar</h1>
            <p className="text-muted-foreground">Hantera och övervaka alla betalningar</p>
          </div>
          <Button>
            <Download className="w-4 h-4 mr-2" />
            Exportera
          </Button>
        </div>

        {/* Payment Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Omsättning</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatSwedishCurrency(totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">+12.5%</span> från förra månaden
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Väntande Betalningar</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatSwedishCurrency(pendingAmount)}</div>
              <p className="text-xs text-muted-foreground">
                {mockPayments.filter((p) => p.status === "pending").length} transaktioner
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Misslyckade Betalningar</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{failedCount}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-red-600">-2.1%</span> från förra månaden
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="transactions" className="space-y-6">
          <TabsList>
            <TabsTrigger value="transactions">Transaktioner</TabsTrigger>
            <TabsTrigger value="methods">Betalningsmetoder</TabsTrigger>
            <TabsTrigger value="reports">Rapporter</TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Alla Transaktioner</CardTitle>
                <CardDescription>Översikt över alla betalningar och transaktioner</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Filters */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Sök betalningar..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Alla Status</SelectItem>
                      <SelectItem value="completed">Slutförd</SelectItem>
                      <SelectItem value="pending">Väntar</SelectItem>
                      <SelectItem value="failed">Misslyckad</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <DataTable columns={paymentColumns} data={filteredPayments} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="methods" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Betalningsmetoder</CardTitle>
                <CardDescription>Statistik över använda betalningsmetoder</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { method: "Kort", count: 156, percentage: 52, revenue: 45600 },
                    { method: "Swish", count: 89, percentage: 30, revenue: 28900 },
                    { method: "Kontant", count: 54, percentage: 18, revenue: 16200 },
                  ].map((item) => (
                    <div key={item.method} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <CreditCard className="w-8 h-8 text-muted-foreground" />
                        <div>
                          <h4 className="font-medium">{item.method}</h4>
                          <p className="text-sm text-muted-foreground">{item.count} transaktioner</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatSwedishCurrency(item.revenue)}</p>
                        <Badge variant="secondary">{item.percentage}%</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Betalningsrapporter</CardTitle>
                <CardDescription>Generera och ladda ner detaljerade rapporter</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button variant="outline" className="h-20 flex-col bg-transparent">
                      <Download className="w-6 h-6 mb-2" />
                      Daglig Rapport
                    </Button>
                    <Button variant="outline" className="h-20 flex-col bg-transparent">
                      <Download className="w-6 h-6 mb-2" />
                      Veckorapport
                    </Button>
                    <Button variant="outline" className="h-20 flex-col bg-transparent">
                      <Download className="w-6 h-6 mb-2" />
                      Månadsrapport
                    </Button>
                    <Button variant="outline" className="h-20 flex-col bg-transparent">
                      <Download className="w-6 h-6 mb-2" />
                      Årsrapport
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  )
}
