"use client"

import { useMemo } from "react"
import { useRouter } from "next/navigation"
import { Edit, Eye, RefreshCw, Trash2 } from "lucide-react"

import { AdminLayout } from "@/components/admin/admin-layout"
import { DataTable } from "@/components/admin/data-table"
import { MenuProvider, useMenuContext, useMenuData } from "@/contexts/menu-context"
import { useAuth } from "@/contexts/auth-context"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { formatSEK, formatDateTime } from "@/lib/utils/swedish"
import type { Dish } from "@/lib/types"

function MenuPageContent({ restaurantId }: { restaurantId?: string }) {
  const router = useRouter()
  const { dishes, categories } = useMenuData()
  const { isLoading, hasError, refreshMenuData } = useMenuContext()

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>()
    categories.forEach((category) => {
      map.set(category.id, category.name)
    })
    return map
  }, [categories])

  const resolvePrice = (dish: Dish): number => {
    const draft = dish as Record<string, any>
    return draft.base_price ?? draft.basePrice ?? dish.price ?? 0
  }

  const resolveStockStatus = (dish: Dish, value: string): string => {
    if (value) return value
    const draft = dish as Record<string, any>
    return draft.stock_status ?? draft.stockStatus ?? ""
  }

  const getStockStatusBadge = (status: string) => {
    const normalized = status.toLowerCase()
    switch (normalized) {
      case "in_stock":
      case "available":
        return <Badge variant="default">I lager</Badge>
      case "low":
        return <Badge variant="secondary">Lågt lager</Badge>
      case "out":
      case "unavailable":
        return <Badge variant="destructive">Slut</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const columns = useMemo(() => ([
    {
      key: "number" as keyof Dish,
      label: "Nummer",
    },
    {
      key: "name" as keyof Dish,
      label: "Namn",
      render: (value: string, dish: Dish) => (
        <div>
          <div className="font-medium">{value}</div>
          <div className="text-sm text-muted-foreground">
            {categoryNameMap.get(dish.categoryId) || "Okänd kategori"}
          </div>
        </div>
      ),
    },
    {
      key: "price" as keyof Dish,
      label: "Pris",
      render: (value: number, dish: Dish) => (
        <div>
          <div className="font-medium">{formatSEK(value ?? resolvePrice(dish))}</div>
          {dish.discount && dish.discount > 0 && (
            <div className="text-sm text-muted-foreground">Rabatt: -{formatSEK(dish.discount)}</div>
          )}
        </div>
      ),
    },
    {
      key: "stock_status" as keyof Dish,
      label: "Lager",
      render: (value: string, dish: Dish) => getStockStatusBadge(resolveStockStatus(dish, value)),
    },
    {
      key: "restrictions" as keyof Dish,
      label: "Restriktioner",
      render: (value: string[] = []) => (
        <div className="flex flex-wrap gap-1">
          {value.slice(0, 2).map((restriction) => (
            <Badge key={restriction} variant="outline" className="text-xs">
              {restriction}
            </Badge>
          ))}
          {value.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{value.length - 2}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: "updatedAt" as keyof Dish,
      label: "Uppdaterad",
      render: (value: Date) => (
        <div className="text-sm text-muted-foreground">
          {value ? formatDateTime(value) : "-"}
        </div>
      ),
    },
    {
      key: "id" as keyof Dish,
      label: "Åtgärder",
      render: (_: string, dish: Dish) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.push(`/admin/menu/dishes/${dish.id}`)}>
            <Eye className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => router.push(`/admin/menu/dishes/${dish.id}/edit`)}>
            <Edit className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ]), [categoryNameMap, router])

  const filters = useMemo(() => ([
    {
      key: "stock_status" as keyof Dish,
      label: "Lagerstatus",
      options: [
        { value: "in_stock", label: "I lager" },
        { value: "low", label: "Lågt lager" },
        { value: "out", label: "Slut i lager" },
        { value: "available", label: "Tillgänglig" },
        { value: "unavailable", label: "Ej tillgänglig" },
      ],
    },
    {
      key: "categoryId" as keyof Dish,
      label: "Kategori",
      options: categories.map((cat) => ({
        value: cat.id,
        label: cat.name,
      })),
    },
  ]), [categories])

  if (!restaurantId) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Ingen restaurang kopplad</AlertTitle>
        <AlertDescription>
          Din användare saknar koppling till en restaurang. Kontakta administratör för att lägga till ett verksamhets-ID innan menydata kan hämtas.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Meny</h1>
          <p className="text-muted-foreground">Hantera rätter och kategorier</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push("/admin/menu/categories")}>
            Hantera kategorier
          </Button>
          <Button variant="outline" onClick={refreshMenuData} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            Uppdatera
          </Button>
          <Button onClick={() => router.push("/admin/menu/dishes/new")}>
            Lägg till rätt
          </Button>
        </div>
      </div>

      {hasError && (
        <Alert variant="destructive">
          <AlertTitle>Kunde inte ladda menydata</AlertTitle>
          <AlertDescription>
            Försök igen eller kontakta support om problemet kvarstår.
          </AlertDescription>
        </Alert>
      )}

      <DataTable
        data={dishes as Dish[]}
        columns={columns}
        searchKey="name"
        searchPlaceholder="Sök rätter..."
        filters={filters}
        onAdd={() => router.push("/admin/menu/dishes/new")}
        addLabel="Lägg till rätt"
      />
    </div>
  )
}

export default function AdminMenu() {
  const { user } = useAuth()
  const restaurantId = user?.restaurantId || process.env.NEXT_PUBLIC_DEFAULT_RESTAURANT_ID

  return (
    <MenuProvider branchId={restaurantId}>
      <AdminLayout>
        <MenuPageContent restaurantId={restaurantId} />
      </AdminLayout>
    </MenuProvider>
  )
}
