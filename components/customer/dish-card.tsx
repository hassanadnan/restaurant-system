"use client"
import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Dish } from "@/lib/types"
import { formatSEK } from "@/lib/utils/swedish"
import { Plus } from "lucide-react"

interface DishCardProps {
  dish: Dish
  onAddToCart?: (dish: Dish) => void
}

export function DishCard({ dish, onAddToCart }: DishCardProps) {
  const finalPrice = dish.price - (dish.discount || 0)
  const isOutOfStock = dish.stock_status === "out"

  return (
    <Card className={`group hover:shadow-lg transition-all duration-200 ${isOutOfStock ? "opacity-60" : ""}`}>
      <CardContent className="p-0">
        <div className="relative">
          <Link href={`/meny/${dish.id}`}>
            <div className="aspect-[4/3] relative overflow-hidden rounded-t-lg">
              {dish.imageIds[0] ? (
                <Image
                  src={dish.imageIds[0] || "/placeholder.svg"}
                  alt={dish.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <span className="text-muted-foreground">Ingen bild</span>
                </div>
              )}
            </div>
          </Link>

          {/* Stock Status Badge */}
          {dish.stock_status === "low" && (
            <Badge variant="secondary" className="absolute top-2 right-2">
              Få kvar
            </Badge>
          )}
          {dish.stock_status === "out" && (
            <Badge variant="destructive" className="absolute top-2 right-2">
              Slut
            </Badge>
          )}

          {/* Discount Badge */}
          {dish.discount && dish.discount > 0 && (
            <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600">-{formatSEK(dish.discount)}</Badge>
          )}
        </div>

        <div className="p-4">
          <div className="space-y-2">
            <Link href={`/meny/${dish.id}`}>
              <h3 className="font-semibold text-lg group-hover:text-primary transition-colors line-clamp-1">
                {dish.name}
              </h3>
            </Link>

            <p className="text-sm text-muted-foreground line-clamp-2">{dish.description}</p>

            {/* Dietary Restrictions */}
            {dish.restrictions.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {dish.restrictions.slice(0, 3).map((restriction) => (
                  <Badge key={restriction} variant="outline" className="text-xs">
                    {restriction}
                  </Badge>
                ))}
                {dish.restrictions.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{dish.restrictions.length - 3}
                  </Badge>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                {dish.discount && dish.discount > 0 ? (
                  <>
                    <span className="text-lg font-bold">{formatSEK(finalPrice)}</span>
                    <span className="text-sm text-muted-foreground line-through">{formatSEK(dish.price)}</span>
                  </>
                ) : (
                  <span className="text-lg font-bold">{formatSEK(dish.price)}</span>
                )}
              </div>

              <Button size="sm" onClick={() => onAddToCart?.(dish)} disabled={isOutOfStock} className="shrink-0">
                <Plus className="w-4 h-4 mr-1" />
                Lägg till
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
